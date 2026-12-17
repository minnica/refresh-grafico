# Lecciones verificadas de refresh-grafico

Memoria procedural persistente de la skill. Las reglas para leer y mantener
este archivo están en `../SKILL.md`.

## RG-20260808-01

- Alcance: `global`
- Síntoma: El brief omite contenido legítimo que `check.js` reporta después como texto perdido, aunque el HTML sí lo contiene antes del footer.
- Causa: `extract.js` segmenta por atributos `bgcolor`; si el footer declara su fondo sólo en CSS, puede quedar unido al bloque de contenido anterior y `isBoilerplate` descarta el segmento completo al encontrar un texto ignorado del footer.
- Solución: Cuando `check.js` señale texto perdido que no figura en el brief, inspeccionar únicamente el fragmento del HTML alrededor de ese texto, separar el contenido real del footer y trasladarlo literalmente al bloque DSL correspondiente.
- Verificación: Las piezas corregidas pasaron la regla de texto de `check.js --only`; la recurrencia se confirmó en siete emails adicionales de retención de masters, incluidos tres casos donde el brief conservó el merge tag en su tabla pero omitió el callout de fecha situado antes del footer y otro donde descartó una nota legítima. Los lotes verificados pasaron builds de Eleventy de 98, 104, 107, 110 y 113 archivos. Una corrección manual descartó otro bloque detectado porque pertenecía al área de contacto del footer, por lo que ese caso no cuenta como confirmación. En otra confirmación, los avisos de texto perdido desaparecieron aunque la pieza siguió bloqueada por una migración de assets independiente. Seis piezas adicionales de retención de masters requirieron recuperar avisos, notas o bloques de fecha y acción omitidos junto al footer; todas pasaron `check.js --only` y el build de Eleventy de 120 archivos. En un lote de ventas de masters se recuperaron cuatro bloques legítimos omitidos —acciones, notas y cierres comerciales—; las 49 piezas pasaron `check.js --only` y el build de Eleventy de 195 archivos.
- No aplicar cuando: El texto reportado pertenece realmente al header o footer; en ese caso debe omitirse y registrarse como candidato para `textCheck.ignore`.
- Confirmaciones: 18

## RG-20260808-02

- Alcance: `global`
- Síntoma: Al colocar varios párrafos dentro de un mismo item `text` y una sola lista de clases al final, el HTML compilado deja los primeros párrafos sin las clases esperadas.
- Causa: `markdown-it-attrs` aplica la lista de atributos únicamente al bloque Markdown adyacente, no a todos los párrafos anteriores contenidos en el mismo item DSL.
- Solución: Cuando varios párrafos deban compartir estilos, convertir cada párrafo en un item `text` independiente, aplicar sus clases explícitamente y conservar el ritmo con un spacer interno.
- Verificación: Dos correcciones manuales separaron párrafos que requerían ritmo propio; pasaron `check.js --only` y los builds de Eleventy mostraron elementos independientes con sus clases esperadas.
- No aplicar cuando: Los párrafos deban formar deliberadamente un único bloque o cada párrafo requiera un tratamiento visual distinto definido por la pieza.
- Confirmaciones: 2

## RG-20260808-03

- Alcance: `universidad:ulatina`
- Síntoma: Una pieza de `masters` queda maquetada con botones, listas o viñetas de la familia cromática de otra línea académica, usa puntos genéricos cuando cada elemento tiene un concepto visual distinto, o muestra números como texto cuando existe el preset numerado.
- Causa: Se aplicaron controles genéricos sin seleccionar las variantes de grado ni distinguir listas homogéneas de listas con iconografía semántica disponible en el UI-kit.
- Solución: En piezas ubicadas bajo `src/masters/`, usar la familia wine cuando corresponda: `buttonWine`; `listBullWine` con `icon_point_wine.png` para listas homogéneas; `listIcons` con iconos wine cuyo significado coincida claramente con cada elemento para listas heterogéneas; y `listBullNumberWine` con los iconos numerados wine para secuencias de pasos.
- Verificación: Los presets existen en `ulatina_general_config.njk`; las correcciones manuales abarcan un CTA, una lista numerada y tres listas semánticas en piezas distintas, todas aprobadas por `check.js --only` y por builds de Eleventy de 89 y 98 archivos. Tres piezas adicionales de ventas sustituyeron viñetas genéricas por cinco iconos wine con significado específico dentro de `listIcons`; pasaron `check.js --only` y el build de Eleventy de 194 archivos.
- No aplicar cuando: La pieza pertenece a otro grado, una referencia válida define otro tratamiento o el usuario proporciona colores o instrucciones explícitas distintas.
- Confirmaciones: 9

## RG-20260808-04

- Alcance: `universidad:ulatina`
- Síntoma: Las aperturas de emails de `masters` quedan sobredimensionadas, centradas o con un color de acento que no corresponde a la jerarquía visual de la línea.
- Causa: Se interpretó el texto inicial como hero promocional en lugar de seguir la jerarquía editorial usada en las referencias de `masters`.
- Solución: Como base para aperturas de `src/masters/`, usar saludo o titular principal en `.fs-22 .ulatina-base-color .d-left`, subtítulo en `.fs-18 .ulatina-base-color .d-left` y cuerpo en `.fs-16 .ulatina-base-color .d-left`; separar saludo y cuerpo cuando requieran jerarquías distintas.
- Verificación: Correcciones manuales en dos piezas de retención ajustaron esta jerarquía; ambas pasaron `check.js --only`, el build de 89 archivos y coinciden con referencias existentes de `masters`.
- No aplicar cuando: El HTML, una referencia de mayor precedencia o una instrucción explícita define deliberadamente un hero centrado u otra escala.
- Confirmaciones: 2

## RG-20260808-05

- Alcance: `universidad:ulatina`
- Síntoma: `img_banner_study.jpg` queda omitida como asset pendiente durante la conversión.
- Causa: El extractor sólo encontraba la versión alojada en el proveedor antiguo y no tenía una coincidencia canónica verificada.
- Solución: Usar `https://ap-university-storage.s3.us-east-1.amazonaws.com/ulatina/img_banner_study.jpg` para ese nombre de asset.
- Verificación: La URL fue incorporada mediante corrección manual, pasó `check.js --only` y compiló correctamente en el build de Eleventy de 89 archivos.
- No aplicar cuando: El archivo de origen tenga otro nombre o una referencia/instrucción explícita indique otra imagen.
- Confirmaciones: 1

## RG-20260808-06

- Alcance: `universidad:ulatina`
- Síntoma: Una llamada positiva, una fecha prioritaria o un aviso operativo de `masters` se presenta con fondo wine y texto blanco; o, en el extremo opuesto, un cierre genérico de apoyo recibe fondo verde sin requerir énfasis.
- Causa: Se trasladó el color oscuro del HTML antiguo o se generalizó el verde a cualquier cierre, sin distinguir el propósito del bloque.
- Solución: En `src/masters/`, usar fondo `#A8D42E` con `.ulatina-base-color` para llamadas positivas y datos prioritarios tratados como callouts autónomos; mantener blanco o el fondo editorial correspondiente en cierres genéricos y cuando la fecha forme parte de un bloque operativo con su CTA, sin constituir por sí sola un callout. En retención, cuando haya dos fechas o hitos consecutivos, no agruparlos bajo un único fondo: crear un bloque por dato y conservar la jerarquía corregida entre `#A8D42E` con texto base y `#4F4F51` con texto blanco.
- Verificación: Seis correcciones manuales delimitaron el patrón: un cierre positivo y cuatro callouts de fecha o trámite usan verde, mientras un cierre genérico y un bloque operativo con fecha y CTA permanecen blancos; todas pasaron `check.js --only` y builds de Eleventy de 89, 98, 104 o 107 archivos. Tres piezas adicionales separaron pares de fechas en callouts verde y gris oscuro, en lugar de fusionarlos; pasaron `check.js --only` y el build de Eleventy de 120 archivos. Cinco piezas de ventas confirmaron el mismo fondo verde con texto base para beneficios, vigencias y acciones prioritarias; pasaron `check.js --only` y el build de Eleventy de 194 archivos.
- No aplicar cuando: El bloque no sea un callout autónomo, la fecha esté integrada en prosa operativa con su acción, o una instrucción explícita/referencia de mayor precedencia defina otro color.
- Confirmaciones: 14

## RG-20260809-07

- Alcance: `universidad:ulatina`
- Síntoma: El saludo de una pieza de `masters/rt` muestra el token de nombre con el mismo peso que el resto de la frase y pierde jerarquía visual.
- Causa: Se aplicó negrita al saludo completo o no se destacó el valor personalizado dentro del saludo.
- Solución: En saludos de `src/masters/rt`, envolver únicamente el token de nombre en negrita, conservando la puntuación literal del brief y la jerarquía `.fs-22 .ulatina-base-color .d-left`.
- Verificación: La corrección se repitió en seis piezas del lote; todas pasaron `check.js --only` y el build de Eleventy de 98 archivos.
- No aplicar cuando: El saludo completo deba ir en negrita por una referencia de mayor precedencia, el token aparezca fuera de un saludo o el brief no contenga personalización.
- Confirmaciones: 6

## RG-20260809-08

- Alcance: `universidad:ulatina`
- Síntoma: Una sección extensa de preguntas frecuentes en `masters/rt` queda como un bloque oscuro uniforme y dificulta distinguir preguntas de respuestas.
- Causa: Se conservó el fondo oscuro del HTML antiguo y se asignó el mismo color a toda la sección.
- Solución: En secciones de preguntas frecuentes de `src/masters/rt`, usar fondo claro; presentar las preguntas en `.fs-18 .ulatina-primary-color .d-left` y las respuestas en `.fs-16 .ulatina-base-color .d-left`, manteniendo spacers de 30 entre entradas.
- Verificación: El patrón fue aplicado manualmente en dos piezas con preguntas frecuentes; ambas pasaron `check.js --only` y el build de Eleventy de 98 archivos.
- No aplicar cuando: Una instrucción explícita o referencia de mayor precedencia requiera fondo oscuro, o la sección no tenga estructura de pregunta y respuesta.
- Confirmaciones: 2

## RG-20260809-09

- Alcance: `universidad:ulatina`
- Síntoma: Un CTA directamente relacionado con el texto precedente queda aislado en una franja de color adicional y fragmenta innecesariamente la lectura.
- Causa: Se creó un bloque independiente por cada cambio de fondo observado en el HTML viejo, aunque el botón pertenece semánticamente a la sección anterior.
- Solución: En `src/masters/rt`, integrar el CTA en el mismo bloque que su explicación cuando ambos forman una sola acción, separándolo con un spacer de 30; reservar un bloque independiente para CTAs que funcionen como sección autónoma.
- Verificación: Tres correcciones manuales integraron CTAs relacionados dentro del bloque editorial correspondiente, incluida una sección con dos acciones complementarias; todas pasaron `check.js --only` y builds de Eleventy de 98 o 107 archivos.
- No aplicar cuando: El CTA constituya un hero, cierre o sección autónoma, o una referencia de mayor precedencia conserve deliberadamente la franja separada.
- Confirmaciones: 3

## RG-20260809-10

- Alcance: `universidad:ulatina`
- Síntoma: Una sección que cuenta con imágenes editoriales significativas queda convertida sólo como texto, pierde la composición en columnas o conserva como pendiente una imagen de `online.ulatina.cr/file/img/` que ya fue migrada.
- Causa: Un asset marcado para verificación se interpretó como permiso para aplanar toda la estructura y no se aplicó la migración canónica confirmada por el usuario, aunque el HTML mostraba inequívocamente una relación imagen-texto.
- Solución: En ULATINA, cuando una imagen editorial use `https://online.ulatina.cr/file/img/<archivo>`, construir su URL canónica como `https://ap-university-storage.s3.us-east-1.amazonaws.com/ulatina/<archivo>`, conservando exactamente el mismo nombre. Si está asociada a texto, usar `modules/ulatina/table_cells.njk` con `cellConfig: imageProgram` y estilo horizontal; conservar el orden visual colocando `imagen | texto` o `texto | imagen` según el HTML.
- Verificación: Cuatro correcciones previas incorporaron imágenes editoriales mediante `table_cells`. Tres piezas adicionales restauraron celdas imagen-texto con el mismo basename bajo S3; una URL manual que reutilizaba el asset de otra pieza se corrigió contra el HTML original. Las siete confirmaciones pasaron `check.js --only`, y los builds de Eleventy de 98, 104, 107 o 120 archivos confirmaron las imágenes en la salida. Siete piezas de ventas adicionales conservaron aperturas o secciones editoriales como celdas horizontales de texto e imagen con `imageProgram`, en vez de aplanarlas a texto; pasaron `check.js --only` y el build de Eleventy de 194 archivos.
- No aplicar cuando: La imagen sea de header, footer o preset; la URL de origen no pertenezca al prefijo confirmado de ULATINA; el nombre del archivo no pueda conservarse de forma inequívoca; la imagen sea un banner independiente; o una referencia de mayor precedencia defina otra composición.
- Confirmaciones: 14

## RG-20260809-11

- Alcance: `universidad:ulatina`
- Síntoma: Las encuestas NPS de `src/masters/rt` pierden el separador visual entre el saludo y el cuerpo aunque el brief incluya `ulatina_bibliotecas.png` como asset por verificar.
- Causa: El asset se omitió al no tener una coincidencia local, pese a que las correcciones manuales confirmaron tanto su URL canónica como su función editorial en dos piezas equivalentes.
- Solución: En piezas NPS de `src/masters/rt` cuyo brief incluya `ulatina_bibliotecas.png`, insertar la URL canónica en un bloque de imagen independiente, con fondo blanco, gutters en 0 y ancho 100%, entre el saludo y el contenido de la encuesta.
- Verificación: Dos correcciones manuales aplicaron el mismo bloque; ambas pasaron `check.js --only` después del formateador oficial y compilaron en un build de Eleventy de 101 archivos.
- No aplicar cuando: La pieza no sea una encuesta NPS, el brief no incluya ese asset, una referencia de mayor precedencia defina otra composición o la imagen corresponda al header/footer.
- Confirmaciones: 2

## RG-20260809-12

- Alcance: `global`
- Síntoma: Una migración conserva las palabras pero pierde negritas u otros énfasis editoriales visibles en el HTML, porque el brief presenta el contenido como texto plano.
- Causa: Se trató la literalidad como conservación exclusiva del texto y no se revisó el marcado inline del HTML cuando la jerarquía visual del brief resultaba insuficiente.
- Solución: Cuando una sección del brief reúna varias frases sin indicar énfasis y el HTML muestre una jerarquía inline relevante, inspeccionar sólo ese fragmento y conservar las negritas en Markdown sin alterar las palabras. Tratar ese vacío de formato como una razón válida para consultar el HTML.
- Verificación: Una corrección manual restauró el énfasis inline de dos mensajes; pasó `check.js --only` y el build de Eleventy de 104 archivos. En un DOCX IBERO, seis piezas requirieron consultar los runs del Word para recuperar negritas que no aparecían en los briefs; las seis pasaron `check.js --only` y compilaron dentro de un build de 34 archivos.
- No aplicar cuando: El énfasis pertenezca al header/footer, sea decorativo sin función editorial, o una referencia/instrucción de mayor precedencia defina otra jerarquía.
- Confirmaciones: 2

## RG-20260809-13

- Alcance: `universidad:ulatina`
- Síntoma: Una pieza festiva pierde su banner y sus imágenes editoriales porque los nombres antiguos quedan marcados como `verificar`, aun cuando existen reemplazos canónicos confirmados.
- Causa: El catálogo no relacionó `Captura_2.JPG`, `uft-arbol-navidad-2022.png` y `uft-esferas-navidad-2022.png` con los assets vigentes, y se omitieron en lugar de conservar su función visual.
- Solución: En este patrón de ULATINA, reemplazar `Captura_2.JPG` por `https://ap-university-storage.s3.us-east-1.amazonaws.com/ulatina/felices_fiestas.jpg` y renderizarla con un item `image` a ancho completo. Reemplazar las dos imágenes decorativas laterales por `https://ap-university-storage.s3.us-east-1.amazonaws.com/ulatina/img_attention.png` dentro de las celdas que preservan el orden imagen-texto del HTML.
- Verificación: La corrección manual pasó `check.js --only`; el build de Eleventy de 104 archivos produjo el banner al 100% y dos filas con las imágenes canónicas dentro de columnas alternadas.
- No aplicar cuando: Los nombres de origen no coincidan, la pieza no pertenezca a ULATINA, una referencia indique assets distintos o la imagen corresponda al header/footer.
- Confirmaciones: 1

## RG-20260809-14

- Alcance: `universidad:ulatina`
- Síntoma: En un cierre operativo de `masters/rt`, la frase que introduce un CTA de apoyo queda tratada como cuerpo regular alineado a la izquierda y no establece la jerarquía visual de la acción.
- Causa: Se clasificó la entrada del CTA como prosa informativa por su marcado en el HTML antiguo, sin atender a su función de callout dentro del bloque de soporte ni al patrón de las referencias del grado.
- Solución: Cuando una frase o párrafo breve introduzca inmediatamente un CTA de apoyo en `src/masters/rt`, conservar su texto literal y presentarlo en negrita, centrado y separado del botón por un spacer de 30. Usar `.fs-18 .ulatina-base-color .d-center` como base y `.fs-22` cuando el cierre de soporte sea la acción principal de la sección.
- Verificación: Una corrección previa aplicó el tratamiento a un bloque de soporte con `buttonWA`. Tres entradas adicionales de CTA —dos operativas en una pieza y un cierre principal en otra— se centraron y jerarquizaron en `.fs-18` o `.fs-22`; todas pasaron `check.js --only` y builds de Eleventy de 113 o 120 archivos.
- No aplicar cuando: El texto no introduzca inmediatamente el CTA, contenga una secuencia de pasos o advertencias que requiera lectura alineada a la izquierda, el CTA sea autónomo, o una instrucción de mayor precedencia defina otra jerarquía.
- Confirmaciones: 4

## RG-20260809-15

- Alcance: `global`
- Síntoma: La validación final con `check.js --root` reporta errores de archivos históricos ajenos al manifest, aunque todas las piezas del lote actual ya pasaron su revisión individual.
- Causa: Sin `--only`, `check.js` recorre todos los `.md` de `src/`; el manifest vigente limita el formateador, pero no limita esa enumeración global.
- Solución: Para validar el lote completo sin mezclar deuda histórica, obtener las rutas del manifest vigente y ejecutar secuencialmente `check.js --only` sobre cada `pair.md`; reportar por separado cualquier resultado de la revisión global del repositorio.
- Verificación: El recorrido del manifest aprobó 7 de 7 piezas sin hallazgos después del formato final y el build de Eleventy produjo 120 archivos; la invocación global había reportado 204 errores y 11 avisos en archivos fuera del lote.
- No aplicar cuando: El repositorio completo ya está limpio, se desea auditar deliberadamente todo `src/` o una versión futura de `check.js` limita por sí misma la validación al manifest.
- Confirmaciones: 1

## RG-20260809-16

- Alcance: `universidad:ulatina`
- Síntoma: Un brief conserva tokens históricos con identificador como `&#36;{1#nombre}` y `&#36;{32#Programa}` sin traducir, aunque sus sufijos corresponden a variables canónicas conocidas.
- Causa: Algunos HTML antiguos omiten el prefijo `BF`; el extractor reconoce las familias BF, pero no esta variante numérica abreviada.
- Solución: Cuando el patrón completo sea inequívocamente un merge tag de ULATINA, eliminar el identificador anterior al último `#`, resolver el sufijo con el alias configurado o el diccionario y reemplazarlo por el token canónico completo en negrita, conservando el byte SOH cuando corresponda.
- Verificación: Los dos tokens abreviados de una pieza se resolvieron mediante el alias de nombre y la coincidencia exacta de programa; `check.js --only` quedó sin hallazgos y el build de Eleventy de 120 archivos compiló la salida. Otra pieza histórica resolvió `${1#nombre}` como `{$firstName}`; pasó `check.js --only` y el build de Eleventy de 195 archivos.
- No aplicar cuando: La expresión sea texto literal, código, no tenga un sufijo reconocible o existan varias variables canónicas igualmente plausibles.
- Confirmaciones: 2

## RG-20260809-17

- Alcance: `universidad:ulatina`
- Síntoma: Una nota informativa de `masters/rt` conserva el fondo oscuro y texto blanco del HTML antiguo, por lo que se percibe como alerta, o usa viñetas gráficas innecesarias para contenido neutral.
- Causa: Se trasladó literalmente el tratamiento oscuro y se aplicó la variante genérica de viñeta wine sin distinguir una nota editorial de una alerta prioritaria.
- Solución: Para notas informativas neutrales de `src/masters/rt`, usar fondo `#f2f2f2`, título `.fs-18 .ulatina-primary-color .d-left`, cuerpo `.fs-16 .ulatina-base-color .d-left` y, cuando haya una lista textual simple, `listBullWine` con `bullet: &bull;` en lugar de una imagen.
- Verificación: Una corrección manual convirtió una nota oscura en bloque neutro, ajustó título, cuerpo y viñetas; pasó `check.js --only` y el build de Eleventy de 120 archivos.
- No aplicar cuando: El contenido sea una alerta, tenga urgencia real, requiera iconografía semántica o una instrucción explícita defina otro tratamiento.
- Confirmaciones: 1

## RG-20260809-18

- Alcance: `global`
- Síntoma: Una sección visualmente continua queda con un salto vertical excesivo porque se divide en varios `setBlock` y cada bloque conserva sus spacers externos de 48.
- Causa: Se aplicó mecánicamente el ritmo de apertura y cierre a límites internos que existen por razones técnicas de módulo, no porque comience una nueva sección visual.
- Solución: Cuando dos `setBlock` adyacentes formen una sola sección visual, evitar duplicar los spacers externos y mantener un ritmo interno total de 30 entre ellos; conservar 48 en los límites exteriores de la sección completa.
- Verificación: Correcciones manuales en dos piezas eliminaron o redujeron spacers duplicados entre bloques continuos; ambas pasaron `check.js --only` y el build de Eleventy de 120 archivos.
- No aplicar cuando: Los bloques sean secciones independientes, cambien deliberadamente de ritmo o una referencia de mayor precedencia requiera separación amplia.
- Confirmaciones: 2

## RG-20260810-19

- Alcance: `repositorio:emails-ap`
- Síntoma: `check.js` reporta como inexistentes todas las clases CSS válidas del UI-kit, aunque las piezas usan clases presentes en `styles.scss` y el build termina correctamente.
- Causa: `public/css/styles.css` queda en 0 bytes después del build asíncrono de esta configuración de Eleventy; como el archivo existe, el validador lo toma como fuente disponible pero no puede extraer ninguna clase generada.
- Solución: Después del build y antes de la validación final, compilar con Sass la entrada correspondiente al perfil mediante una escritura síncrona a `public/css/styles.css`: `src/_includes/css/unibe.scss` para UNIBE y `src/_includes/css/styles.scss` para los perfiles que usan la entrada general; no desactivar la regla CSS ni eliminar las clases de las piezas.
- Verificación: La compilación síncrona generó 44,954 bytes de CSS; las mismas piezas que antes acumulaban errores de clases pasaron después `check.js --only`, y el recorrido final aprobó 26 de 26 archivos tras un build de Eleventy de 146 archivos. En otro lote, la recompilación síncrona dejó 44,955 bytes y permitió validar 49 de 49 piezas tras un build de Eleventy de 195 archivos. En la revisión manual posterior, el CSS volvió a vaciarse durante el recorrido; recompilar Sass de forma síncrona antes de cada validación estabilizó 39 de 39 piezas corregidas después de un build de 194 archivos. En un lote UNPHU, el CSS volvió a quedar temporalmente sin clases durante la sexta validación posterior a un build de 74 archivos; recompilar Sass de forma síncrona antes de cada `check.js --only` estabilizó 16 de 16 piezas. En un segundo lote UNPHU de retención, el CSS volvió a quedar en 0 bytes y produjo 63 falsos errores de clases; recompilar Sass antes de cada validación estabilizó 19 de 19 piezas y el build final generó correctamente sus 19 salidas. En UNIBE, compilar por error la entrada general dejó fuera `.unibe-base-color`; usar `unibe.scss` hizo que la pieza del kit de nuevos ingresos pasara `check.js --only` sin hallazgos.
- No aplicar cuando: `public/css/styles.css` ya tenga contenido válido, el repositorio use otra fuente de estilos o una versión futura del build espere correctamente la escritura antes de finalizar.
- Confirmaciones: 6

## RG-20260810-20

- Alcance: `repositorio:emails-ap`
- Síntoma: Los CTAs y enlaces de contacto de `src/masters/vt` conservan el número caduco `50640017234`, omiten el mensaje precargado o toman otro dato del HTML histórico.
- Causa: El valor compartido `canonicalWhatsapp` de `prepare.config.json` quedó desactualizado para la línea de ventas de masters de este repositorio, y algunas piezas no recibieron ningún enlace canónico durante la conversión.
- Solución: En `src/masters/vt`, usar `https://api.whatsapp.com/send?phone=50640006958&text=Hola%20quiero%20m%C3%A1s%20informaci%C3%B3n.` para los CTAs genéricos de contacto; conservar otro mensaje sólo cuando la pieza o una instrucción de mayor precedencia defina uno específico.
- Verificación: Treinta piezas corregidas incorporaron el número vigente y el mensaje precargado; todas quedaron dentro de las 39 piezas que pasaron `check.js --only` después del formateador oficial y compilaron en el build de Eleventy de 194 archivos.
- No aplicar cuando: La pieza no esté bajo `src/masters/vt`, el CTA tenga un destino distinto, o el brief, el UI-kit o una instrucción explícita proporcionen otro número o mensaje vigente.
- Confirmaciones: 30

## RG-20260810-21

- Alcance: `universidad:ulatina`
- Síntoma: Las piezas usan aliases históricos o rutas equivocadas para el sello QS Stars y la imagen de medios de pago, aunque el concepto visual es inequívoco.
- Causa: El catálogo y los HTML antiguos mezclan `icons/logo_qs_stars.png`, `qs_stars.png` y `medios_pago.png` con ubicaciones que ya no corresponden a los assets canónicos vigentes.
- Solución: Para ULATINA, normalizar el sello QS Stars a `https://ap-university-storage.s3.us-east-1.amazonaws.com/ulatina/qs_star.png`; normalizar la imagen de medios de pago a `https://ap-university-storage.s3.us-east-1.amazonaws.com/ulatina/icons/medios_pago.png`.
- Verificación: Cuatro piezas corrigieron el sello QS Stars y tres corrigieron medios de pago; las siete pasaron `check.js --only` y el build de Eleventy de 194 archivos generó sus salidas.
- No aplicar cuando: El asset de origen represente otro concepto, una referencia o instrucción explícita indique una variante distinta, o la pieza no pertenezca a ULATINA.
- Confirmaciones: 7

## RG-20260810-22

- Alcance: `universidad:ulatina`
- Síntoma: Las secciones de apoyo de `src/masters/vt` quedan sobredimensionadas, centradas o teñidas con el color primario como si cada subtítulo fuera un hero; las etiquetas de políticas compiten visualmente con el contenido principal.
- Causa: Se trasladó una jerarquía promocional uniforme sin distinguir títulos principales, subtítulos editoriales, etiquetas funcionales, cuerpo y cierres de acción.
- Solución: Como base en `src/masters/vt`, reservar `.fs-22` para títulos principales o entradas autónomas de CTA; usar `.fs-18` para subtítulos editoriales y `.fs-16` para cuerpo y etiquetas funcionales como políticas. Alinear a la izquierda el contenido informativo; usar `.ulatina-primary-color` sólo para encabezados editoriales reales y `.ulatina-base-color` para explicaciones o entradas de acción. Mantener centrado cuando el bloque sea deliberadamente promocional o un cierre autónomo.
- Verificación: Trece piezas redujeron títulos secundarios de `.fs-22` a `.fs-18` o `.fs-16`, corrigieron alineación y separaron el uso de color primario frente a base; todas pasaron `check.js --only` y el build de Eleventy de 194 archivos.
- No aplicar cuando: Una referencia o instrucción de mayor precedencia defina otra jerarquía, el bloque sea un hero o callout autónomo, o el cambio de escala no corresponda al rol semántico del contenido.
- Confirmaciones: 13

## RG-20260917-23

- Alcance: `repositorio:emails-ap`
- Síntoma: Al preparar un DOCX, una pieza intenta sobrescribir un `.md` de un lote anterior porque su etiqueta interna `Copy` pertenece por error a otra población.
- Causa: `prepare-docx.js` deriva el nombre de destino de la etiqueta interna del documento, aunque el nombre del DOCX y las piezas contiguas indiquen otra población.
- Solución: Detenerse ante la colisión, confirmar con el usuario el nombre correcto, preservar el archivo existente y corregir de forma consistente la ruta del `.md`, su permalink y el par correspondiente del manifest antes de formatear, validar y crear el snapshot.
- Verificación: En maestrías, la pieza anterior se comparó byte a byte con su baseline y quedó intacta; las tres piezas del lote corregido pasaron `check.js --only`, y el build de Eleventy generó 232 archivos. El mismo conflicto se confirmó después en diplomados: se preservó la pieza activa, se corrigió el destino pasivo, las tres piezas pasaron `check.js --only` y el build generó 233 archivos.
- No aplicar cuando: La sobrescritura sea intencional y esté autorizada, el nombre interno corresponda realmente a la población de destino o no exista una colisión con contenido previo.
- Confirmaciones: 2

## RG-20260917-24

- Alcance: `universidad:udla`
- Síntoma: El build de Eleventy falla al leer el frontmatter con `YAMLException` cuando un asunto de Infobip contiene un token canónico cuyo namespace usa el byte SOH.
- Causa: YAML no admite el carácter de control SOH dentro de un scalar entre comillas, mientras que el documento de UDLA define explícitamente los campos personalizables de asunto con la sintaxis de Infobip `{{…}}`.
- Solución: En asuntos de piezas UDLA destinadas a Infobip, conservar literalmente los placeholders `{{…}}` del DOCX y no envolverlos en Markdown; seguir usando los tokens canónicos completos, con SOH real y negrita, en el cuerpo del email.
- Verificación: Dos piezas conservaron los placeholders de Infobip en `subject1`–`subject4`, pasaron `check.js --only` sin hallazgos y compilaron correctamente en un build de Eleventy de 204 archivos. Cuatro piezas adicionales de Licenciaturas conservaron la misma sintaxis en sus asuntos y quedaron dentro de un lote de seis emails que pasó `check.js --only` y compiló en un build de 42 archivos.
- No aplicar cuando: El asunto no vaya a Infobip, el origen use otra sintaxis de personalización o la plataforma acepte de forma comprobada el token canónico sin introducir caracteres de control inválidos en YAML.
- Confirmaciones: 5

## RG-20260917-25

- Alcance: `universidad:udla`
- Síntoma: `prepare-docx.js` no separa correctamente las piezas o incorpora instrucciones del brief dentro del cuerpo cuando un DOCX de Nautilus usa encabezados como `Copy Email N`, `Subject:` en una línea independiente, `Subject line:` o varios asuntos unidos por ` o `.
- Causa: El documento no sigue el contrato estructural `Subject:` + `Copy:` que espera el preparador; además, algunas instrucciones de la pieza siguiente aparecen antes de su asunto y no sirven como límite confiable del cuerpo anterior.
- Solución: Antes de ejecutar el preparador, normalizar cada bloque lógico a un primer `Subject:`, alternativas `Subject 2:`, un `Copy:` estable, el contenido delimitado entre `Cuerpo del Email:` y el primer CTA, las etiquetas de botones sin sus marcadores editoriales y un cierre `FOOTER`. Cuando el lote provenga de varios DOCX, combinar después sus pares y briefs en un único manifest sin alterar los `.md` ya procesados.
- Verificación: Dos DOCX con cuatro piezas de permanencia y dos de recuperación se normalizaron y combinaron; las seis piezas conservaron sus asuntos, cuerpos y CTA, pasaron el formateador oficial y `check.js --only`, y compilaron en un build de Eleventy de 42 archivos.
- No aplicar cuando: El DOCX ya use la estructura estándar de la skill, las líneas editoriales formen parte explícita del contenido o los límites de cuerpo y CTA no puedan determinarse sin una decisión humana.
- Confirmaciones: 1

## RG-20261009-26

- Alcance: `universidad:unphu`
- Síntoma: Las piezas nuevas usan fondos visualmente cercanos al gris claro del sistema, como `#F7F9FB` o `#EAF4EF`, pero no coinciden con los colores de la hoja de estilos UNPHU.
- Causa: Se conservaron variantes cromáticas del HTML de origen en lugar de normalizar los fondos neutrales al patrón visual existente del repositorio.
- Solución: En piezas UNPHU, usar `#F8FAFC` para fondos neutrales claros y reservar `#001F3E`, `#DBE64C`, `#00804D`, blanco y los colores de presets como `buttonWA` para sus funciones definidas; no introducir variantes HEX cercanas cuando la hoja de estilos ya cubra el rol visual.
- Verificación: Se reemplazaron cinco fondos fuera del sistema en tres archivos de un lote de doce piezas; los HEX explícitos finales quedaron limitados a `#001F3E`, `#DBE64C`, `#F8FAFC` y `#FFFFFF`, las doce piezas pasaron `check.js --only` después del formato oficial y el build de Eleventy generó correctamente las doce salidas.
- No aplicar cuando: El usuario proporcione un HEX explícito diferente, una referencia de mayor precedencia requiera otro color o el preset obligatorio del componente defina su propio fondo, como el verde de WhatsApp.
- Confirmaciones: 1

## RG-20261009-27

- Alcance: `universidad:unphu`
- Síntoma: Las listas funcionales se perciben genéricas o no reproducen las variantes de tabla definidas en la hoja de estilos de UNPHU.
- Causa: Se reutilizó una sola presentación de checklist o numeración para listas con jerarquías visuales distintas.
- Solución: Mantener presets semánticos distintos: filas blancas con icono circular y divisores grises para listas compactas, filas sobre fondo `#F8FAFC` para datos breves, tabla agrupada con borde y divisores `#001F3E`, y tarjetas blancas independientes con borde gris, radio de 16 px y separación de 15 px para secuencias cuyo elemento combina título y explicación. Cuando los elementos pertenezcan a una misma ruta o proceso, mantenerlos en un solo bloque neutral y con el mismo tratamiento visual aunque cambie su estado; expresar el estado mediante icono o numeración, no mediante un cambio completo de fondo.
- Verificación: Veinticuatro elementos de lista distribuidos en ocho piezas se convirtieron en tarjetas independientes; después, una ruta de cinco pasos se consolidó desde dos bloques de fondos distintos a un único bloque neutral con cinco tarjetas, conservando checks y numeración. Las piezas pasaron el formateador y `check.js --only`, el detector visual no reportó hallazgos, el HTML compilado conservó contenido, bordes y radios, y Eleventy generó correctamente las salidas.
- No aplicar cuando: La referencia especifique otra composición, la lista sea compacta y de una sola línea, el elemento aislado no necesite agrupación visual o un componente existente de mayor precedencia ya defina su presentación.
- Confirmaciones: 3

## RG-20261015-28

- Alcance: `universidad:aol`
- Síntoma: `check.js` reporta `.base-color` como clase inexistente aunque algunas piezas históricas de AOL todavía la usan.
- Causa: Se reutilizó un alias antiguo sin prefijo de universidad que ya no forma parte de las clases generadas por la hoja de estilos vigente.
- Solución: En piezas AOL, usar `.aol-base-color` para el texto base y validar siempre las clases contra el CSS compilado; no copiar `.base-color` desde piezas históricas.
- Verificación: La primera pieza dejó de reportar tres clases inexistentes al sustituir el alias; las tres piezas del lote pasaron posteriormente el formateador oficial, la compilación síncrona de Sass, `check.js --only` y el build completo de Eleventy.
- No aplicar cuando: La universidad tenga otro namespace, el UI-kit defina explícitamente `.base-color` o una referencia de mayor precedencia requiera otra clase existente.
- Confirmaciones: 1

## RG-20261020-29

- Alcance: `universidad:usmp`
- Síntoma: Las piezas de recuperación de carreras quedan con cuerpo sobredimensionado, viñetas genéricas poco diferenciadas y llamadas a la acción sin el tratamiento funcional esperado.
- Causa: Se aplicó una jerarquía promocional uniforme y listas de texto simples sin distinguir alternativas ordenadas, beneficios con significado propio y acciones de inscripción o asesoría.
- Solución: En recuperación de carreras USMP, usar `.fs-22` para la apertura o cierre principal, `.fs-18` para subtítulos y `.fs-16` para cuerpo y listas; conservar listas numeradas cuando presentan alternativas secuenciales o excluyentes; para beneficios heterogéneos, usar `listAdmision` con `bullet: image` y seleccionar únicamente íconos USMP ya existentes cuya semántica corresponda claramente a cada elemento. Mantener el CTA principal con el preset rojo y el CTA de asesoría con el preset verde e ícono `WALeft`, conservando sólo enlaces explícitamente proporcionados o ya verificados para esa población.
- Verificación: Dos piezas corregidas conservaron su jerarquía manual, incorporaron ocho íconos semánticos existentes, pasaron el formateador oficial y `check.js --only` sin hallazgos, y compilaron en un build de Eleventy de 223 archivos.
- No aplicar cuando: La lista sea homogénea y una viñeta simple comunique mejor, el significado del ícono sea ambiguo, la pieza pertenezca a otra universidad o una instrucción o referencia de mayor precedencia defina otra jerarquía o CTA.
- Confirmaciones: 1

## RG-20261021-30

- Alcance: `universidad:aol`
- Síntoma: Un DOCX de Anáhuac con cinco piezas no produce emails al pasar por `prepare-docx.js`, y conserva marcadores como `{{1}}`, `{1}}` y `{{2}}` en asuntos y cuerpo.
- Causa: El documento usa encabezados `PZA`, `Asunto` y `Cuerpo` en lugar del contrato histórico `Subject` y `Copy`; además, sus variables posicionales no pertenecen a las familias BF que reconoce el extractor.
- Solución: Para este formato AOL, separar las piezas por encabezados `PZA`, tomar como asuntos las líneas entre `Asunto:` y `Cuerpo:`, conservar el cuerpo literal y normalizar `{{1}}` o `{1}}` a `{$firstName}` y `{{2}}` a `{$data<SOH>Programa}`, siempre con la variable canónica completa en negrita. Omitir únicamente los rótulos estructurales `CTA WA:` y conservar cada texto de CTA.
- Verificación: Las cinco piezas se prepararon con asuntos y contenido completos, pasaron el formateador VT Email DSL 0.6.23 y `check.js --only` sin hallazgos; el build de Eleventy generó 279 archivos, incluidos los cinco HTML nuevos, sin errores ni marcadores posicionales residuales.
- No aplicar cuando: El DOCX ya use `Subject` y `Copy`, los números entre llaves sean contenido literal, o el brief defina otra correspondencia explícita para las variables posicionales.
- Confirmaciones: 1

## RG-20261021-31

- Alcance: `universidad:aol`
- Síntoma: Una sección con tres acciones consecutivas hacia WhatsApp se percibe pesada como botones verdes grandes, queda comprimida al colocarse en una sola fila o continúa visualmente saturada cuando repite el icono de WhatsApp en cada opción.
- Causa: Las tres alternativas se trataron como CTA principales independientes; después se usó `groupIn: 1`, que en `modules/aol/table_cells.njk` agrupa todos los elementos en una sola fila horizontal. El preset genérico, los subrayados y la repetición del mismo icono acentúan la saturación.
- Solución: Cuando una pieza AOL ofrezca tres alternativas equivalentes hacia WhatsApp, presentarlas como tres filas de ancho completo con `modules/aol/table_cells.njk`, `groupIn: 3`, `style: "horizontal"` y un preset específico como `configWaOption`: fondo gris claro `#f2f2f2`, pleca izquierda naranja recta de 5 px, sin radio de borde, y enlace `.fs-16 .aol-primary-color .d-left` sin subrayado ni icono. Separar las filas 15 px y no usar el item `cta` ni el preset verde.
- Verificación: La corrección se aplicó a cinco piezas; cada HTML compilado contiene tres tarjetas de ancho completo con `bgcolor="#f2f2f2"`, clase `b-left-aol-primary-5`, cero aplicaciones de `round-10`, cero referencias a `icon_wa_orange.png` y tres destinos de WhatsApp dentro del bloque. Las cinco piezas pasaron VT Email DSL 0.6.23, `check.js --only` y el build de Eleventy de 279 archivos.
- No aplicar cuando: Exista una sola acción principal, las opciones tengan jerarquías diferentes, una referencia de mayor precedencia exija botones o alguna alternativa no dirija a WhatsApp.
- Confirmaciones: 4

## RG-20261022-32

- Alcance: `universidad:aol`
- Síntoma: Un DOCX de Anáhuac con una o varias piezas no produce emails porque sus bloques comienzan con `MAIL n`, el asunto usa `Subject n:` y el contenido inicia con `Cuerpo del mail`.
- Causa: `prepare-docx.js` sólo reconocía los contratos `Subject:/Copy:` y `PZA/Asunto:/Cuerpo:`, por lo que no encontraba ningún inicio de bloque en este tercer formato editorial.
- Solución: Para documentos AOL con este contrato, separar por `MAIL n`, extraer `Subject n:`, tomar como cuerpo todo lo posterior a `Cuerpo del mail`, tratar `CIERRE:` como rótulo estructural y convertir `texto (LINK: URL)` en enlace Markdown con el mismo texto visible. Derivar el nombre de archivo del nombre del documento y el número de mail.
- Verificación: Una pieza se preparó desde su DOCX conservando asunto, cuerpo, listas y enlace; pasó VT Email DSL 0.6.23, `check.js --only` sin hallazgos y el build de Eleventy de 280 archivos.
- No aplicar cuando: El documento ya use `Subject:/Copy:`, `PZA/Asunto:/Cuerpo:`, `MAIL` sea contenido literal o el vínculo no siga la sintaxis explícita `(LINK: URL)`.
- Confirmaciones: 1

## RG-20261022-33

- Alcance: `repositorio:emails-ap`
- Síntoma: Una pieza nueva bajo `src/diplomados/retencion` pasa el validador pero el build falla porque intenta usar `base_diplomados_rt.njk`, un layout inexistente en el repositorio.
- Causa: El perfil aislado de AOL heredó nombres de layout y configuraciones de otro repositorio en lugar de las convenciones efectivas de diplomados de retención en `emails-ap`.
- Solución: Para `src/diplomados/retencion` en este repositorio, generar el frontmatter con `layout: base_dip_rt.njk`, `headerConfig: "diplomados"`, `footerConfig: "diplomadosrt"`, `isResponsive: true` y permalink base `posgrados/retencion`.
- Verificación: Tras regenerar el frontmatter desde el perfil corregido, la pieza pasó el formateador, `check.js --only` y el build de Eleventy escribió 280 archivos, incluido su HTML en `public/posgrados/retencion`.
- No aplicar cuando: La pieza pertenezca a otra ruta o repositorio, exista un layout específico vigente para la campaña o una instrucción de mayor precedencia defina otro header, footer o permalink.
- Confirmaciones: 1

## RG-20261104-34

- Alcance: `universidad:unphu`
- Síntoma: Las piezas de retención muestran marcadores editoriales como símbolos de pendiente, líneas de iconos o contacto que corresponden al layout, y una jerarquía visual plana aunque el contenido sea correcto.
- Causa: La conversión trató todas las líneas del brief como contenido visible y concentró la pieza en bloques genéricos, en lugar de distinguir instrucciones estructurales y reutilizar la jerarquía y los presets existentes de UNPHU.
- Solución: Omitir del cuerpo los marcadores editoriales y datos de contacto que ya resuelven header o footer; conservar literalmente el contenido útil y organizarlo con `modules/unphu/text_list_cta.njk`, títulos de 28 y 22 px, cuerpo de 16 px y presets existentes como `listCards`, `buttonPrimary` y `buttonBorder`. No usar glifos Unicode como sustitutos de iconos.
- Verificación: Diecinueve piezas de permanencia y rematriculación quedaron libres de símbolos editoriales, variables BF y tamaños tipográficos fuera de 16, 22 y 28 px; las 19 pasaron el formateador oficial y `check.js --only`, el build de Eleventy generó sus 19 HTML y el detector de diseño no reportó hallazgos.
- No aplicar cuando: El símbolo forme parte literal y significativa del mensaje, el brief proporcione un asset de icono válido, una referencia de mayor precedencia defina otra jerarquía o la pieza pertenezca a otra universidad con presets distintos.
- Confirmaciones: 1

## RG-20261104-35

- Alcance: `universidad:unphu`
- Síntoma: Las piezas nuevas bajo las rutas de permanencia y rematriculación compilan con el header de retención aunque el flujo debe conservar el header y footer usados por ventas.
- Causa: El perfil de contenido se derivó mecánicamente del nombre de la carpeta `retencion` y asignó `base_diplomados_rt.njk` con `diplomadosrt`, sin respetar la envolvente comercial definida para este lote UNPHU.
- Solución: Para `src/diplomados/retencion/permanencia` y `src/diplomados/retencion/rematriculacion` de UNPHU en este repositorio, usar `layout: base_diplomados.njk`, `headerConfig: "diplomadosvt"` y `footerConfig: "diplomados"`; conservar sus permalinks de retención y no modificar el cuerpo.
- Verificación: Las 19 piezas pasaron el formateador oficial y `check.js --only`; el build generó los 19 HTML con el teléfono de ventas `(829) 946-7527`, WhatsApp `18299467527` y `logo_unphu_footer.png`, sin referencias al contacto RT `946-2272`.
- No aplicar cuando: Una instrucción explícita, un perfil vigente o una campaña distinta requiera realmente el wrapper de retención, o la pieza pertenezca a otra universidad o repositorio.
- Confirmaciones: 1

## RG-20261105-36

- Alcance: `repositorio:emails-ap`
- Síntoma: Un CTA cuyo destino es una variable canónica con byte SOH compila como un botón vacío o muestra únicamente su icono; al intentar corregirlo con `link:` puede duplicarse el botón o desaparecer nuevamente el texto.
- Causa: `markdown-it` rechaza el carácter SOH dentro de la URL de la sintaxis `[texto](destino)` y deja el enlace como texto literal. Además, `components/base/cta.njk` confunde las clases del `<strong>` interno con las del enlace cuando `link:` envuelve contenido que tiene dos bloques de atributos Markdown.
- Solución: Para un CTA con destino dinámico, eliminar cualquier CTA anterior, pasar el token canónico exacto mediante el argumento `link:` y dejar el contenido como `**Texto** {.fs-16 .white-color .d-center}`, con un único bloque de atributos separado por espacio para que las clases se apliquen al contenedor y el macro las transfiera al `<a>`.
- Verificación: El build de Eleventy generó un único `<a>` con el token SOH intacto en `href`, las clases `fs-16 white-color d-center` y el texto en `<strong>`; el HTML contiene una sola aparición del destino dinámico. `check.js` conserva un falso positivo de variable sin negrita porque su regla actual no distingue argumentos `link:`.
- No aplicar cuando: El CTA use una URL estática compatible con Markdown, el módulo no admita el argumento `link:`, o el token dinámico deba procesarse con una sintaxis distinta definida por el ESP.
- Confirmaciones: 1


## RG-20261106-37

- Alcance: `universidad:udla`
- Síntoma: Una pieza UDLA conserva emojis del DOCX en asuntos, encabezados y listas, aunque la dirección visual requiere iconografía institucional existente.
- Causa: Se trasladaron los emojis como parte literal del contenido sin separar su función decorativa del texto verbal que sí debe conservarse.
- Solución: Cuando la instrucción visual pida eliminar emojis, retirar los caracteres pictográficos también de los asuntos y sustituir su función en el cuerpo con iconos semánticamente equivalentes ya usados por UDLA, mediante items `list` o `image`, sin cambiar las palabras ni inventar assets.
- Verificación: Dos piezas quedaron sin caracteres `Extended_Pictographic` en sus `.md`, incorporaron nueve referencias a iconos UDLA ya presentes en el repositorio, pasaron el formateador oficial y `check.js --only`, y compilaron en un build de Eleventy de 44 archivos.
- No aplicar cuando: El usuario pida conservar emojis, el símbolo tenga significado textual imprescindible o no exista un icono institucional cuyo concepto corresponda claramente.
- Confirmaciones: 1

## RG-20261110-38

- Alcance: `universidad:ibero`
- Síntoma: `prepare-docx.js` no detecta ninguna pieza en un DOCX IBERO aunque el documento contenga siete correos claramente delimitados.
- Causa: El documento identifica cada pieza con una línea `IBERO_...` seguida por la nota editorial de color y el separador `***`; cinco piezas usan `Subject 1:` y `Subject 2:`, y ninguna usa la línea `Copy:` que exigía el extractor.
- Solución: Para este contrato IBERO, separar las piezas por la etiqueta inmediatamente anterior a la nota editorial, tomar el cuerpo posterior a `***`, aceptar `Subject 1:` y `Subject 2:` como metadatos y derivar el nombre de archivo de la etiqueta IBERO. Conservar el soporte anterior de `Subject:/Copy:` como fallback.
- Verificación: El extractor preparó exactamente 7 briefs y 7 esqueletos desde un solo DOCX; las siete piezas pasaron VT Email DSL 0.6.23 y `check.js --only` sin hallazgos, y Eleventy generó sus siete HTML dentro de un build de 29 archivos.
- No aplicar cuando: El DOCX ya use `Subject:/Copy:`, la línea anterior a la nota editorial sea contenido del correo o no exista un separador `***` inequívoco.
- Confirmaciones: 1

## RG-20261110-39

- Alcance: `universidad:ibero`
- Síntoma: Las piezas de diplomados IBERO se perciben sobredimensionadas y fragmentadas cuando heredan títulos de 24 px, saludos de 20 px y un hero rojo independiente para cualquier frase inicial.
- Causa: Se aplicó una jerarquía genérica de otras universidades sin respetar la escala y el ritmo que usan las piezas IBERO corregidas.
- Solución: En diplomados IBERO, usar 22 px para encabezados principales y saludos, 18 px para subtítulos de sección y 16 px para cuerpo. Reservar el hero rojo independiente para un encabezado explícito; si la pieza no trae encabezado, integrar la frase principal en el primer bloque claro y usar negritas inline para sostener la jerarquía sin crear una sección adicional.
- Verificación: La escala corregida aparece de forma consistente en las siete piezas del lote; tres piezas pasaron `check.js --only` sin hallazgos y el build de Eleventy compiló las siete dentro de 28 HTML, sin DSL residual. Un segundo lote de seis piezas aplicó la misma escala 22/18/16 y la integración del encabezado HSM en un bloque claro; las seis pasaron `check.js --only` y el build de 34 archivos.
- No aplicar cuando: Una referencia o instrucción explícita defina otros tamaños, la pieza use una campaña IBERO con jerarquía distinta o el texto inicial funcione deliberadamente como banner.
- Confirmaciones: 2

## RG-20261110-40

- Alcance: `universidad:ibero`
- Síntoma: El CTA `Contactar a un asesor` pierde su significado de canal cuando se presenta como un botón blanco genérico, especialmente sobre un cierre rojo.
- Causa: Se priorizó el contraste del bloque sobre el preset semántico disponible para WhatsApp.
- Solución: Cuando `Contactar a un asesor` dirija al WhatsApp canónico de IBERO, usar `buttonWA`, `gutters: buttonRed`, `spacer: buttons`, `image: WALeft` y texto blanco; no sustituirlo por `buttonWhite` sólo por estar sobre fondo rojo.
- Verificación: Cinco piezas compilaron con un único `icon_wa_white.png` junto al CTA y el enlace canónico; el build de Eleventy generó los siete HTML del lote sin botones vacíos ni DSL residual. Tres piezas adicionales reutilizaron el mismo tratamiento para los CTAs de orientación y contacto; las tres quedaron dentro de un lote de seis validado sin hallazgos y compilado en un build de 34 archivos.
- No aplicar cuando: El CTA no dirija a WhatsApp, exista otro canal principal, el brief defina un tratamiento distinto o el preset no esté disponible en la configuración IBERO.
- Confirmaciones: 2

## RG-20261110-41

- Alcance: `universidad:ibero`
- Síntoma: Las alternativas `Subject 1` y `Subject 2` del DOCX aparecen como campos `subject1` y `subject2` en el frontmatter de piezas de permanencia, aunque el flujo editorial las administra fuera del template.
- Causa: `prepare-docx.js` trasladó automáticamente todos los asuntos detectados sin distinguir el contrato editorial usado por este lote IBERO en `emails-ap`.
- Solución: Para las piezas IBERO bajo `src/diplomados/retencion/permanencia` de este repositorio, omitir `subject1` y `subject2` del frontmatter salvo que una instrucción explícita pida conservarlos; mantener intactos layout, header, footer y permalink.
- Verificación: Las cinco piezas que traían asuntos quedaron sin esos campos, dos pasaron `check.js --only` sin hallazgos y las cinco compilaron correctamente dentro del build de Eleventy de 28 archivos. En un segundo DOCX IBERO, otras cinco piezas omitieron `subject1` y `subject2`; todas pasaron `check.js --only` y compilaron dentro de un build de 34 archivos.
- No aplicar cuando: El sistema de envío consuma los asuntos desde el frontmatter, el usuario pida conservarlos o la pieza pertenezca a otra ruta, repositorio o campaña.
- Confirmaciones: 2

## RG-20261117-42

- Alcance: `universidad:udem`
- Síntoma: `prepare-docx.js` no detecta piezas UDEM y la resolución de universidad falla aunque el repositorio tenga `udem_general_config.njk` y módulos UDEM funcionales.
- Causa: El registro activo no incluye el perfil UDEM y el documento delimita correos con `Email n – …`, `Asunto n:` y `Preheader:` o `Preheader;`, sin las líneas `Subject:` y `Copy:` esperadas por el parser base.
- Solución: Para UDEM en este repositorio, usar `src/_content/udem_general_config.njk`, namespace `udem`, `layout: base.njk`, `headerConfig: maestriasvt`, `footerConfig: dark` y permalink base `maestrias_attemped`; bajo `src/maestrias vt`, separar este contrato por `Email n`, conservar los asuntos y preheader como metadatos, tomar el cuerpo posterior al preheader hasta `Footer + legales`, normalizar `{$Nombre}` al token canónico `{$firstName}` en negrita y tratar rótulos de CTA, destino y bloque visual como instrucciones estructurales.
- Verificación: El parser preparó exactamente cinco briefs y cinco esqueletos; las cinco piezas pasaron VT Email DSL 0.6.23 y `check.js --only` sin hallazgos, y Eleventy generó sus cinco HTML dentro de un build de 77 archivos.
- No aplicar cuando: El DOCX UDEM use el contrato `Subject:/Copy:`, la campaña requiera otro wrapper o ruta, o los rótulos editoriales formen parte literal del contenido visible.
- Confirmaciones: 1

## RG-20261126-43

- Alcance: `global`
- Síntoma: `check.js` señala contenido agregado en un preencabezado oculto aunque su texto coincida con el origen.
- Causa: La comparación de texto cuenta los atributos del HTML inline de Markdown como palabras del correo.
- Solución: Verificar que el texto y el marcado del preencabezado coincidan en el HTML compilado. Para repetir la validación del lote, acotar la exclusión temporal al prefijo del marcado de preencabezado oculto verificado.
- Verificación: La comparación byte por byte dio nueve salidas HTML idénticas a las anteriores y el chequeo con la exclusión acotada pasó para los nueve archivos.
- No aplicar cuando: El preencabezado compilado difiera del original o el presunto agregado sea texto visible.
- Confirmaciones: 1

## RG-20261208-44

- Alcance: `repositorio:emails-ap`
- Síntoma: Un botón con destino estático muestra al lector una expresión de clases Markdown después del enlace, aunque el validador reconoce las clases.
- Causa: Se separaron los atributos con un espacio y se añadió un segundo bloque de atributos para el contenedor. Markdown aplicó las clases del contenedor y dejó visibles las del enlace.
- Solución: Para los CTA con destino estático, adjuntar un solo bloque de atributos directamente al enlace, con la forma `[**Texto**](URL){.fs-16 .white-color .d-center}`. Usar la alineación del preset para el contenedor.
- Verificación: El formato oficial y el build aislado de Eleventy completaron las 11 piezas. La comprobación del HTML de cada pieza confirmó que los enlaces estaban presentes y no quedaban expresiones de clases DSL visibles.
- No aplicar cuando: El destino sea un token dinámico que requiera `link:` o la pieza no use el módulo CTA de este repositorio.
- Confirmaciones: 1

## RG-20261208-45

- Alcance: `repositorio:emails-ap`
- Síntoma: Los CTA de la campaña AOL Contacto 0–60 mezclan botones oscuros con botones verdes y tienen márgenes internos distintos.
- Causa: La elección del preset se basó en el destino técnico del enlace y se reutilizó el nombre del preset de la tabla para el espaciado.
- Solución: Para la campaña AOL Contacto 0–60, usar `buttonOrange` para la acción principal de consulta y `buttonGreen` con `WALeft` para asesoría o contacto. Aplicar `buttonConfig` en `gutters` y `spacer`, con el enlace en `.fs-18 .white-color .d-center`. Un destino de WhatsApp puede corresponder a la acción principal sin icono si el propósito del CTA es consultar contenido.
- Verificación: El build del lote compiló 11 piezas. La inspección del HTML confirmó 12 CTA con sus enlaces, 18 px y la combinación de color e icono definida por su función.
- No aplicar cuando: La pieza pertenezca a otra campaña, el CTA carezca de destino o se defina otro estilo explícito.
- Confirmaciones: 1

## RG-20261214-46

- Alcance: `global`
- Síntoma: La preparación de un DOCX falla por falta de una línea Copy aunque el documento tenga asuntos y cuerpo.
- Causa: Los rótulos requeridos pueden faltar o quedar unidos a otros metadatos en un solo párrafo de Word mediante saltos de línea internos.
- Solución: Preparar copias temporales con un párrafo por rótulo y con los metadatos en el formato que espera el parser. Separar las instrucciones de maquetación del contenido visible y conservar los documentos originales.
- Verificación: El preparador generó dos piezas, ambas pasaron el validador y Eleventy compiló 235 archivos. Se comprobó que todos los párrafos de ambos briefs aparecían en los HTML.
- No aplicar cuando: El parser ya separa correctamente los metadatos y el cuerpo.
- Confirmaciones: 1

## RG-20261214-47

- Alcance: `repositorio:emails-ap`
- Síntoma: El texto alternativo de un banner conserva comillas adicionales en el HTML.
- Causa: El parser de argumentos de los items trata las comillas como caracteres literales para el argumento alt.
- Solución: Escribir el valor de alt directamente en el item image cuando el texto no contiene separadores del DSL.
- Verificación: Los dos banners compilaron con su texto alternativo y sin entidades de comillas en el valor.
- No aplicar cuando: El texto alternativo incluya separadores del DSL y requiera otra representación compatible.
- Confirmaciones: 1
