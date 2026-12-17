#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { resolveContentProfile, resolveUniversity } = require('./config');
const { ensureWorkspaceState, resolveWorkspaceState, writeJsonAtomic } = require('./runtime');

function optionValue(argv, name) {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null;
}

function decodeXml(value) {
  return value.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
}

function paragraphs(docx) {
  const xml = execFileSync('unzip', ['-p', docx, 'word/document.xml'], { encoding: 'utf8', maxBuffer: 50 * 1024 * 1024 });
  return [...xml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)].map((match) => {
    const p = match[0];
    const text = [...p.matchAll(/<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>/g)]
      .map((part) => part[1] !== undefined ? decodeXml(part[1]) : part[0].startsWith('<w:tab') ? '\t' : '\n').join('')
      .replace(/[\u2028\u2029]/g, '\n').trim();
    return /<w:numPr>/.test(p) && text ? `- ${text}` : text;
  }).filter(Boolean);
}

function safeName(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^_+|_+$/g, '');
}

function quoteYaml(value) {
  return `"${String(value || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\x01/g, '\\u0001')}"`;
}

function canonicalize(text, replacements) {
  let out = text;
  for (const [source, target] of Object.entries(replacements || {})) out = out.split(source).join(target);
  return out.replace(/\{\$[^}\r\n]+\}/g, (token, offset, all) => {
    const bold = all.slice(Math.max(0, offset - 2), offset) === '**' && all.slice(offset + token.length, offset + token.length + 2) === '**';
    return bold ? token : `**${token}**`;
  });
}

function splitEmails(lines, university) {
  let starts = lines.map((line, index) => /^(?:Subject(?:\s*1)?\s*:|Subj\.\s*1\b)/i.test(line) ? index : -1).filter((index) => index >= 0);
  if (university === 'aol') {
    const aolStarts = lines.map((line, index) => /^(?:PZA|MAIL)\s+\d+\b/i.test(line) ? index : -1).filter((index) => index >= 0);
    if (aolStarts.length) starts = aolStarts;
  }
  const groups = [];
  for (let i = 0; i < starts.length; i++) groups.push(lines.slice(starts[i], starts[i + 1] || lines.length));
  return groups;
}

function subjectValue(line) {
  const sabana = line.match(/^Subj\.\s*[12]\s*:?[ \t]*(.*)$/i);
  if (sabana) return sabana[1].trim();
  const standard = line.match(/^Subject(?:\s*2)?\s*:\s*(?:1\s*:\s*)?(.*)$/i);
  return standard ? standard[1].trim() : null;
}

function parseAolEmail(lines, replacements, documentLabel) {
  const pzaStyle = /^PZA\s+\d+\b/i.test(lines[0] || '');
  const mailStyle = /^MAIL\s+\d+\b/i.test(lines[0] || '');
  if (pzaStyle) {
    const subjectIndex = lines.findIndex((line) => /^Asunto:\s*/i.test(line));
    const bodyIndex = lines.findIndex((line) => /^Cuerpo:\s*/i.test(line));
    if (subjectIndex < 0 || bodyIndex <= subjectIndex) throw new Error('Un bloque PZA no contiene Asunto: o Cuerpo:.');
    const inlineSubject = lines[subjectIndex].replace(/^Asunto:\s*/i, '').trim();
    const subjects = [inlineSubject, ...lines.slice(subjectIndex + 1, bodyIndex)]
      .filter(Boolean)
      .map((line) => canonicalize(line.replace(/^-\s+/, ''), replacements));
    const heading = lines[0].replace(/^PZA\s+(\d+)\s+Email\s*\+?\s*Imagen\s*-?\s*/i, 'PZA_$1_');
    const label = `${safeName(documentLabel)}_${safeName(heading)}`;
    const body = [];
    const firstBody = lines[bodyIndex].replace(/^Cuerpo:\s*/i, '').trim();
    if (firstBody) body.push(canonicalize(firstBody, replacements));
    for (const line of lines.slice(bodyIndex + 1)) {
      if (/^FOOTER\b/i.test(line)) break;
      if (/^CTA\s*WA:\s*$/i.test(line)) continue;
      body.push(canonicalize(line.replace(/^CTA\s*WA:\s*/i, ''), replacements));
    }
    return { label, subjects, preheader: '', body };
  }
  if (mailStyle) {
    const subjectIndex = lines.findIndex((line) => /^Subject(?:\s+\d+)?:/i.test(line));
    const bodyIndex = lines.findIndex((line) => /^Cuerpo del mail\b/i.test(line));
    if (subjectIndex < 0 || bodyIndex <= subjectIndex) throw new Error('Un bloque MAIL no contiene Subject n: o Cuerpo del mail.');
    const subjects = [canonicalize(lines[subjectIndex].replace(/^Subject(?:\s+\d+)?:\s*/i, '').trim(), replacements)];
    const body = [];
    for (const rawLine of lines.slice(bodyIndex + 1)) {
      if (/^FOOTER\b/i.test(rawLine)) break;
      let line = canonicalize(rawLine.replace(/^CIERRE:\s*/i, ''), replacements);
      line = line.replace(/^(.+?)\s*\(LINK:\s*(https?:\/\/[^)\s]+)\s*\)\s*$/i, '[$1]($2)');
      body.push(line);
    }
    const label = `${safeName(documentLabel)}_${safeName(lines[0])}`;
    return { label, subjects, preheader: '', body };
  }
}

function parseEmail(lines, replacements, fallbackLabel) {
  const subjects = lines.map(subjectValue).filter((value) => value !== null);
  const preheader = (lines.find((line) => /^Preencabezado:/i.test(line)) || '').replace(/^Preencabezado:\s*/i, '').trim();
  const copyIndex = lines.findIndex((line) => /^Copy\s*:?\s*$/i.test(line) || /^Copy\s*:\s*\S/i.test(line));
  if (copyIndex < 0) throw new Error('Un bloque Subject/Subj.1 no contiene línea Copy.');
  const copyLabel = lines[copyIndex].replace(/^Copy\s*:?\s*/i, '').trim();
  const label = copyLabel || fallbackLabel;
  if (!label) throw new Error('No se pudo resolver una etiqueta para la pieza DOCX.');
  const body = [];
  for (const line of lines.slice(copyIndex + 1)) {
    if (/^FOOTER\b/i.test(line) || /^¿Tienes dudas\?/i.test(line)) break;
    if (/^LOGO(?:\s+UNAPEC)?$/i.test(line) || /^CTA:\s*/i.test(line)) continue;
    body.push(canonicalize(line, replacements));
  }
  return { label: safeName(label), subjects, preheader, body };
}

function docxSources(source) {
  const stat = fs.statSync(source);
  if (stat.isFile()) return [source];
  if (!stat.isDirectory()) throw new Error(`La fuente no es un archivo DOCX ni una carpeta: ${source}`);
  return fs.readdirSync(source, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.docx'))
    .map((entry) => path.join(source, entry.name))
    .sort((a, b) => path.basename(a).localeCompare(path.basename(b), 'es', { numeric: true }));
}

function skeleton(profile, permalink, importLine, email) {
  const lines = ['---', `layout: ${profile.layout}`, '# Header Config', `headerConfig: "${profile.headerConfig}"`, `permalink: "${permalink}"`, '# Footer Config', `footerConfig: "${profile.footerConfig}"`, `isResponsive: ${profile.isResponsive}`];
  email.subjects.forEach((subject, index) => lines.push(`subject${index + 1}: ${quoteYaml(subject)}`));
  if (email.preheader) lines.push(`preheader: ${quoteYaml(email.preheader)}`);
  lines.push('---', importLine, '', '');
  return lines.join('\n');
}

function main() {
  const argv = process.argv.slice(2);
  const root = path.resolve(optionValue(argv, 'root') || process.cwd());
  const source = path.resolve(root, optionValue(argv, 'source') || '');
  const dest = optionValue(argv, 'dest');
  if (!source || !dest) throw new Error('Usa --source <archivo.docx> --dest <carpeta>.');
  if (!fs.existsSync(source)) throw new Error(`No existe ${source}`);
  const { id: university, config } = resolveUniversity(root, optionValue(argv, 'university'));
  const { profile } = resolveContentProfile(dest, config);
  const state = resolveWorkspaceState(root);
  const sources = docxSources(source);
  if (!sources.length) throw new Error(`No hay archivos DOCX en ${source}`);
  const emails = sources.flatMap((docx) => {
    const fallbackLabel = path.basename(docx, path.extname(docx));
    const replacements = (config.docx || {}).replacements;
    return splitEmails(paragraphs(docx), university).map((group) => {
      const parser = university === 'aol' && /^(?:PZA|MAIL)\s+\d+\b/i.test(group[0])
        ? parseAolEmail : parseEmail;
      return { ...parser(group, replacements, fallbackLabel), source: docx };
    });
  });
  if (!emails.length) throw new Error('No se detectaron bloques DOCX compatibles con el perfil seleccionado.');
  fs.mkdirSync(path.resolve(root, dest), { recursive: true });
  ensureWorkspaceState(state);
  fs.rmSync(state.briefsDir, { recursive: true, force: true });
  fs.mkdirSync(state.briefsDir, { recursive: true });
  const pairs = [];
  for (const email of emails) {
    const md = path.posix.join(dest.replace(/\\/g, '/'), `${email.label}.md`);
    const permalink = `${profile.permalinkBase.replace(/\/+$/, '')}/${email.label}.html`;
    const file = path.resolve(root, md);
    if (fs.existsSync(file) && !argv.includes('--force')) throw new Error(`Ya existe ${md}; usa --force para reemplazarlo.`);
    fs.writeFileSync(file, skeleton(profile, permalink, config.importLine, email), 'utf8');
    const brief = path.join(state.briefsDir, `${email.label}.brief.md`);
    fs.writeFileSync(brief, `# Brief · ${email.label}\n\nOrigen: \`${path.relative(root, email.source)}\`\n\n## Metadatos\n\n${email.subjects.map((s, i) => `- Subject ${i + 1}: ${s}`).join('\n')}\n- Preencabezado: ${email.preheader}\n\n## Contenido literal\n\n${email.body.join('\n\n')}\n`, 'utf8');
    pairs.push({ source: path.relative(root, email.source), brief, md, permalink, status: 'created' });
  }
  writeJsonAtomic(state.manifestPath, { schemaVersion: 3, generatedAt: new Date().toISOString(), repoRoot: state.repoRoot, branch: state.branch, university, sourceType: 'docx', source: path.relative(root, source), dest, permalinkBase: profile.permalinkBase, profile, pairs });
  console.log(`✓ ${emails.length} emails preparados desde DOCX · universidad: ${university}`);
  console.log(`  Manifest: ${state.manifestPath}`);
}

try { main(); } catch (error) { console.error(`\n✖ ${error.message}\n`); process.exit(1); }
