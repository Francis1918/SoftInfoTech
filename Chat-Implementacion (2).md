# SoftInfoTech · Primera implementación integrada

Chat nuevo · GPT-6.2 Sol · esfuerzo alto. Encargo para ejecutar al retomar. Francis revisará una copia local antes de cualquier publicación.

## Objetivo

Implementa en una copia aislada del [proyecto](https://github.com/Francis1918/SoftInfoTech) una primera versión navegable de portada, catálogo y fichas. Conserva la identidad, la tipografía local, las imágenes disponibles y la estructura estática. No hagas push, no publiques, no envíes mensajes, no tramites pedidos. Usa la versión actual de main registrando el commit y contrastando diferencias pertinentes con 38900995d95d2fec39be88f2e377410d36c571f9. Si no recuperas el proyecto completo, entrega un parche aplicable a la versión identificada y especifica los recursos faltantes. No sustituyas el sitio por una reconstrucción sin avisar.

## Primero, corrige y prueba esta regresión

En Windows 11 Pro, abrir ?variante=retail puede iniciar OEM por 5 USD. En la prueba local con datos de ejemplo, la opción Retail debe mostrar 15 USD en selección, total y borrador local. Prueba recarga, cambio a OEM, Atrás, parámetro desconocido y duplicado. No cambies silenciosamente a una opción más barata. Comprueba también el plan CCleaner de 3 equipos por 12 USD en total. Usa valores en centavos y un registro único por variante.

## Integración

- Coordina la portada de R06 con la tarjeta y las dos plantillas de R07. Conserva las 21 rutas y 30 variantes de referencia en datos de prueba privados. No inventes disponibilidad, autorización, restricciones ni datos del vendedor.
- El modo predeterminado es demostración sin captación si no hay habilitaciones acreditadas. Para comprobar la experiencia completa prepara datos de prueba aislados, claramente ficticios, sin envío real. Ningún enlace comercial real ni recepción de archivos en la demostración. El modo B solo incluye ofertas habilitadas. Comprueba accesos directos y búsqueda.
- En móvil, una columna para variantes. Conserva los temas claro y oscuro. Prueba a 360 y 1440 px y registra qué se ejecutó. Una prueba sin navegador no certifica la apariencia.
- Entrega un ZIP local de la copia integrada o un parche si faltó acceso, instrucciones de ejecución y Resultado-integracion.md con cambios, pruebas, fallos pendientes y capturas si son posibles. No abras E12, E13 ni E14. No repitas los informes previos.

## R06 · Portada
## 1. Primera pantalla propuesta: modo B

**Condición:** al menos una oferta de software habilitada y canal de atención operativo. Cualquier categoría nombrada se muestra solo si tiene ofertas habilitadas; no extrapolar la habilitación. «Primer pantallazo» significa el orden inicial del contenido, no una garantía de que todo sea visible sin desplazarse: depende de la altura real, la fuente y el zoom.

### A 360 px de ancho

Contenedor de 328 px con 16 px por lado. Cabecera de al menos 64 px: marca «SoftInfoTech», botones «Menú», «Buscar productos» y «Cambiar tema», cada uno con área de al menos 44 × 44 px. El menú contiene «Inicio», «Catálogo» y «Soporte»; añadir «Para técnicos» solo si está habilitado. El buscador se abre bajo la cabecera sin cubrir los botones.

Orden vertical exacto:

1. **H1:** «Software para tu equipo, con ayuda para activarlo».
2. **Texto:** «Encuentra opciones de software. Consulta precios en USD y recibe ayuda por WhatsApp para elegir e instalar.»
3. **Botón principal:** «Ver catálogo» → `/SoftInfoTech/catalogo/index.html`, ruta existente en el HTML de referencia, su contenido filtrado es propuesto.
4. **Botón secundario:** «Consultar por WhatsApp» → enlace de consulta general configurado en la cabecera o portada del sitio de referencia, sujeto a confirmación de canal y condiciones. Abre un mensaje editable, no envía automáticamente. Texto propuesto: «Hola, necesito ayuda de SoftInfoTech. Mi consulta es sobre:».
5. **Nota:** «En tu primer mensaje, evita enviar contraseñas, claves o documentos.»
6. Imagen decorativa opcional después de la nota; no debe desplazar artificialmente los CTA ni transmitir certificaciones.

H1 32 px, interlínea 1,1–1,2; párrafo 16 px, interlínea 1,5–1,6. Botones apilados a ancho disponible, altura mínima 48 px y separación 12 px. En una pantalla de poca altura puede ser necesario desplazar para ver el segundo botón o la nota; E12 debe comprobarlo sin ocultar contenido ni reducir tamaños de forma ilegible.

### A 1440 px de ancho

Contenedor máximo 1240 px, aproximadamente 100 px de margen a cada lado. Cabecera de al menos 76 px: marca, «Inicio», «Catálogo», «Soporte», buscador de 300–335 px y selector de tema. «Para técnicos» únicamente si está habilitado.

A la izquierda, el mismo H1, texto, botones y nota exactos del diseño de 360 px, en el mismo orden; botones alineados en una fila si caben sin truncarse. A la derecha, imagen decorativa con proporciones preservadas, sin contener texto necesario para entender la oferta. H1 de 48–52 px, párrafo de 16 px como mínimo, controles de 48–50 px. En zoom o anchos intermedios se reorganiza antes de que haya solapamiento.

**Semántica de las dos rutas:** «Ver catálogo» permite explorar opciones y condiciones; «Consultar por WhatsApp» abre un borrador editable para pedir orientación, sin equivaler a pedido, pago o confirmación. El destino real del canal está en el HTML de referencia; su propiedad y disponibilidad no se verificaron. No reproducir datos de contacto personales en esta especificación.

### Si no hay ofertas habilitadas

Cabecera: marca «SoftInfoTech» y selector de tema; omitir búsqueda y enlaces comerciales sin destino válido. Texto de portada:

- H1: «Conoce la propuesta de SoftInfoTech».
- Texto: «Esta es una demostración visual. Las ofertas todavía no están disponibles.»
- Botón: «Ver demostración» → `/SoftInfoTech/demostracion/index.html` **propuesta, no verificada ni existente comprobada**. En la demostración: «Contenido ilustrativo con datos ficticios». «Volver al inicio» → `/SoftInfoTech/index.html`.

Sin formularios, datos reales, WhatsApp, pago, captación ni enlaces a fichas comerciales. Si la demostración aún no existe, no mostrar el botón. No ofrecer «Ver catálogo» a un catálogo vacío que sugiera disponibilidad. La atención posventa preexistente, si debe mantenerse, requiere decisión operativa separada y no debe convertirse en captación.

### Modo A condicionado

Solo después de documentar y autorizar cada servicio y sus condiciones, añadir una vía de «Revisión de documentos» y aplicar las condiciones de R04/R09/R11. Etiqueta propuesta: «Consultar alcance y privacidad»; destino y canal sujetos a definición y comprobación. La primera consulta no pide archivos ni contraseñas. No se activan secciones ni CTA documentales por defecto.

## 2. Orden de secciones y comparación con referencia

| Orden propuesto | Sección | Código del commit y cambio propuesto |
|---|---|---|
| 1 | Cabecera y buscador | Ya incluye inicio, catálogo, soporte, búsqueda y tema. Mantener; filtrar búsqueda por estado habilitado y omitir técnicos si no corresponde. |
| 2 | Portada con dos rutas | El H1 actual es «Licencias digitales para tu equipo» y el texto menciona Windows, Office y antivirus; ambos CTA existen. Sustituir por los textos anteriores y acercar la advertencia de privacidad a la consulta. |
| 3 | Categorías habilitadas | El código muestra Windows, Office, Project y Visio, Seguridad y VPN y Similitud e IA después de destacados. Subir categorías útiles antes de destacados; eliminar la categoría documental en B y recalcular o suprimir conteos. |
| 4 | Productos destacados | El código incluye Windows 11 Pro, Office Professional Plus 2021, Avast Ultimate y Turnitin. Mostrar solo fichas y variantes habilitadas; retirar Turnitin en B. Poner cada importe junto a su modalidad, no solo «5 USD / 15 USD»; los importes son anunciados, no cobros verificados. |
| 5 | Cómo consultar y soporte | El código incorpora soporte y la advertencia de no enviar claves o documentos; también menciona elegir un informe. Mantener la advertencia y adaptar el texto a software habilitado. Explicar que el mensaje es editable. |
| 6 | Pie | El código tiene enlaces por categoría, incluida Similitud e IA, y moneda USD. Mantener solo enlaces habilitados y añadir información del vendedor, privacidad, soporte y condiciones cuando se definan y revisen; no inventar destinos. |

El HTML también contiene «Activación verificada» y «Precios sin recargos». **Propuesta:** no presentarlos como afirmaciones generales hasta contar con evidencia y condiciones verificadas. La comprobación de activación es distinta del derecho de uso; los 30 importes que R08 cotejó no verifican el cobro final. Tampoco afirmar que todo el catálogo tiene soporte idéntico sin verificarlo. En B retirar la referencia documental de la meta descripción, pie y soporte, además de catálogo, buscador, metadatos y enlaces relacionados; revisar sitemap si existe y rutas directas. Una URL documental heredada debe mostrar «Servicio no disponible» y un regreso seguro al catálogo habilitado, sin recepción de archivos ni solicitud comercial.

## 3. Especificación implementable para index.html y estilos propios

- Mantener `lang="es"`, enlace «Saltar al contenido», `header`, `nav`, un `main` con un único `h1`, secciones con `h2` y `footer`. Usar enlaces para navegar y botones para cambiar estados; controles con nombre accesible, foco visible y estados expandidos comunicados.
- Conservar `media/site-theme.css` y los estilos compartidos; aplicar ajustes específicos de portada en `media/home.css`, sin modificar el diseño de ficha. El HTML de referencia carga también `header-search.css` y `catalog.css`; conservarlos según dependencia real. Los nombres y reglas exactas deben verificarse al implementar.
- Definir un contenedor de `max-width: 1240px`, margen automático y 16 px de relleno lateral en móvil, sin anchuras fijas que provoquen desbordamiento. Columna única en móvil; dos columnas de texto e imagen cuando el ancho disponible lo permita. Preferir contenido y CTA antes de decoración en DOM y orden visual.
- Conservar Plus Jakarta Sans local con `system-ui` de respaldo; texto 16 px, secundario mínimo 14 px. Títulos de sección 24 px móvil, 32–36 px escritorio. Espaciado basado en 4, 8, 12, 16, 24, 32, 48 y 64 px. Las tarjetas con variantes parten de una columna a 360 px; dos para tarjetas simples solo si nombres, precio y acción caben completos.
- Tema claro: fondo `#fff`, texto `#101c38`, superficie `#f4f7fc`, CTA `#1259e5` con blanco; oscuro: fondo `#091224`, tarjeta `#111f36`, texto `#f4f7ff`, acento `#80bbff`. Contorno de foco propuesto de 3 px y separación 3–4 px, comprobar contraste en cada superficie. No comunicar estados solo por color. Respetar reducción de movimiento y no depender de animación para presentar información.
- Mantener rutas bajo `/SoftInfoTech/`; comprobar rutas relativas en acceso directo, recarga y GitHub Pages. El navegador debe poder acceder a catálogo y categorías sin JS. Si no puede sincronizar una variante y consulta sin JS, no mostrar una acción de consulta potencialmente incorrecta. Búsqueda con parámetros y recuperación de estado según R04; detalles de selector son responsabilidad de E07.
- Estado único por oferta y variante: habilitada, agotada, pendiente o retirada. El listado de portada se deriva del mismo origen que catálogo y búsqueda, tanto en HTML generado como en comportamiento; ocultar solo con CSS no satisface B. El contenido estático, rutas heredadas, metadatos y el funcionamiento sin JS también deben respetar el estado. «Agotada» puede ser informativa sin CTA de adquisición; pendiente y retirada no se promocionan. No inventar conteos.
- WhatsApp: construir desde una configuración verificada, mensaje general editable, sin datos personales ni documentos precargados; `rel="noopener noreferrer"` si abre pestaña nueva. No emitir mensajes ni crear pedidos automáticamente. La existencia del enlace no acredita titularidad, atención, precio final o condiciones.


## R07 · Catálogo, fichas y pruebas
## 2. Tarjeta común y dos plantillas

### Tarjeta de catálogo

Generar una tarjeta por producto con las variantes habilitadas para el modo activo. Orden de lectura y de foco coherente con la presentación.

1. Imagen con alternativa significativa, o alternativa vacía si repite el nombre. Nombre completo y tipo de oferta.
2. Una fila por opción con modalidad, alcance, vigencia aplicable y precio por unidad. Mantener juntos etiqueta y precio incluso al saltar de línea.
3. Estado en texto y una acción interna. **Ver opciones** abre la ficha sin elegir por la persona. **Ver detalle** lleva a la variante única. Una sugerencia de búsqueda específica puede abrir la opción exacta. No colocar un enlace directo a WhatsApp en la tarjeta.

**Ejemplo de tarjeta para prueba interna con importes de referencia**

> **Windows 11 Pro** · Licencia  
> OEM · 5,00 USD por licencia  
> Retail · 15,00 USD por licencia  
> **Ver opciones**

Si solo se habilita Retail, quitar OEM, su precio y sus términos de búsqueda. Una oferta bloqueada no puede aportar el precio mínimo de una tarjeta. En demostración pública usar nombres ficticios y **Ver ejemplo ficticio**.

### Plantilla L · Licencia o plan

| Orden | Contenido obligatorio | Ejemplo interno V23 → V24 |
|---|---|---|
| 1 | Volver al origen, nombre, tipo, estado y plataforma verificada | CCleaner Professional · Plan anual · En revisión documental. Plataforma por confirmar. |
| 2 | Grupo «Elige tu plan» con opciones excluyentes y precio por plan | 1 dispositivo · 1 año · 9,00 USD. Otra opción, 3 dispositivos · 1 año · 12,00 USD. |
| 3 | Cantidad, unidad, precio unitario, descuento autorizado si existe y total con su estado | Al elegir V24, 1 plan para 3 dispositivos durante 1 año. Total de referencia de **12,00 USD**. |
| 4 | Compatibilidad y activación | Sistemas y versiones admitidos, requisitos previos, método de activación y ayuda disponible. Si faltan datos críticos, detener la consulta comercial. |
| 5 | Condiciones de licencia | Derecho de uso respaldado, cupo, inicio y duración, renovaciones, restricciones y cambios de equipo cuando procedan. Verificar cada variante por separado. |
| 6 | Entrega y respaldo | Qué se entrega, por qué canal, cuándo empieza el plazo, cómo verificar la recepción, qué cubre el soporte y cómo reclamar. |
| 7 | Vendedor, condiciones, aviso breve de datos y enlace a política antes del contacto | Mientras falten respaldos, «Oferta en revisión documental. No disponible para pedidos». Solo tras habilitación, **Consultar por WhatsApp**. |

Para V08/V09 conservar la edición Windows 11 Pro y mostrar OEM y Retail con sus precios. El número de equipos figura como desconocido en R03. No asignar uno por defecto ni deducir derechos de traslado por la etiqueta. Separar la comprobación técnica de activación, el derecho de uso documentado y la asistencia posterior. Si se ofrece soporte remoto, prever instrucciones por escrito, permiso por sesión y desconexión antes de introducir credenciales.

### Plantilla R · Revisión por documento

**Ejemplo interno V28.** Turnitin · Similitud + IA · 1 documento · **4,50 USD de referencia**. Los dos informes anunciados forman una unidad de precio. En modo B se excluye la oferta comercial. La ficha directa informa «Servicio no disponible» y permite volver al catálogo.

| Orden | Campo o bloque exigido antes de habilitar el servicio en modo A |
|---|---|
| 1. Alcance | Herramienta, informes incluidos y excluidos, unidad, formatos, idioma, límites de extensión, tratamiento de nuevas versiones y elegibilidad para cada informe. Si falta un informe incluido, detener la oferta y explicar la limitación. |
| 2. Precio y entrega | Cantidad de documentos, total, formato de cada resultado, canal, plazo respaldado y hecho que inicia el cómputo. Indicar cómo pedir asistencia si falta un resultado. |
| 3. Interpretación | Explicar límites y configuración. Evitar promesas sobre porcentajes, autoría o aceptación institucional. |
| 4. Privacidad previa | Identificar al responsable y detallar finalidad, plataforma, destinatarios, países, indexación y su posible efecto futuro, conservación por sistema y copias, eliminación, contacto y política completa. |
| 5. Consulta | Mostrar «No adjuntes tu archivo ni compartas contraseñas». Solo con todos los controles resueltos, **Consultar alcance y privacidad**. Sin cargador, campo de texto del trabajo ni solicitud de archivos. |

**Demostración ficticia sin captación.** «Revisión de ejemplo · La frase “El huerto recibe luz por la mañana” coincide con una fuente de muestra. Revisa la cita y su contexto antes de interpretar la coincidencia». Sin documento real, porcentajes, datos de estudiantes, enlace comercial ni pago.

**Antes de cualquier recepción posterior**, el operador debe haber validado la autorización del servicio, las condiciones de tratamiento y el canal permitido. La persona debe conocerlas y confirmar que puede compartir la obra. Si hay dudas sobre la indexación, datos sensibles, entrevistas o menores, detener el proceso sin recibir contenido. Abrir una consulta no autoriza el tratamiento del archivo.

### Presentación compartida con E06

- **360 px.** Márgenes de 16 px y 328 px útiles. Una columna para variantes, con opciones apiladas. Dos tarjetas simples de 158 px con separación de 12 px solo si caben nombre, precio, unidad y acción completos. Si se recortan, volver a una columna.
- **1440 px.** Contenedor máximo de 1240 px, tres columnas de unos 397 px y separación de 24 px. En ficha, selector de 460–560 px junto a la imagen. Mantener restricciones decisivas antes de la acción, también en móvil.
- **Estilo.** Plus Jakarta Sans local con respaldo del sistema. Azul de acento claro `#1255d9` y oscuro `#80bbff`. Cuerpo de 16 px, texto secundario de al menos 14 px, precio de 16–18 px en tarjeta y 22–26 px en ficha. Respetar reducción de movimiento.
- **Interacción.** Usar grupo con leyenda y radios nativos, etiquetas completas, controles de al menos 44 × 44 px y foco exterior de 3 px. Diferenciar selección, foco y error por texto y forma. Anunciar el resumen actualizado sin mover el foco. Son objetivos pendientes de E12/E13.

## 3. Identidad, precio y entrega

### Registro común obligatorio

| Datos | Regla de implementación propuesta |
|---|---|
| `audit_ref`, `product_id`, `variant_id`, `variant_slug` | Conservar V01–V30 internamente. Registrar una clave estable de producto y una por variante, únicas e inmutables. El parámetro público identifica una variante dentro de su producto. No usar el orden, precio ni el código de auditoría como SKU. |
| `product_name`, `variant_label`, `category`, `path`, `offer_type` | Textos públicos y ruta autorizada. `license` elige L y `review` elige R. `volume` y `general` son intenciones de consulta en E10, sin crear fichas adicionales. |
| `unit_label`, `devices_per_unit`, `term_label`, `public_requirements` | Separar unidad facturada, cobertura, vigencia y requisitos. Distinguir desconocido de no aplicable. Para R, «1 documento» es unidad, sin vigencia ni equipos. |
| `catalog_revision`, `offer_status`, `availability`, `compatibility` | Versión de datos comprobable, habilitación, existencias o capacidad del servicio y compatibilidad. Distinguir la revisión de datos del commit de código. |
| `currency`, `unit_price_minor`, `quantity`, `max_quantity`, `discount_minor` | USD, centavos enteros, cantidad positiva por unidad y límite aprobado. Modelar importes desconocidos como `null`. |
| `total_reference_minor`, `total_status` | Valores derivados. `reference` para estimación, `unavailable` si no se puede calcular, `confirmed` reservado a confirmación comercial posterior. |
| `deliverables`, `delivery_method`, `delivery_terms`, `support_terms` | Por variante, registrar contenido, canal, condiciones de entrega y posventa. Completar los bloques específicos de L o R. |
| `seller`, `terms_url`, `privacy_notice`, `privacy_url`, `contact_channel` | Referencias verificadas de vendedor, condiciones, tratamiento de datos y canal autorizado. Mantener el número fuera de la plantilla. |
| `inquiry_message` | Derivar del estado vigente. Si la consulta está bloqueada, borrar tanto el mensaje como el destino. |

**Cómo cubrir las 30 variantes.** El inventario tiene 18 rutas de licencia o plan y 3 de revisión. De las 21 rutas, 9 tienen dos variantes y 12 tienen una. Registrar inicialmente el último segmento de producto anterior a `index.html` como `product_id` y fijarlo aunque cambie la ruta. Formar `variant_id` como `product_id.variant_slug` y mantener una tabla de equivalencias con R03. Si cambia el alcance de la oferta, crear una clave nueva y retirar la anterior. Un cambio de precio solo requiere una nueva revisión de datos.

| Referencias R03 | Clave pública propuesta, en el orden de R03 | Plantilla y unidad propuestas |
|---|---|---|
| V01, V02 | `enterprise`, `ltsc-2021` | L · licencia |
| V03/V04, V05, V06/V07, V08/V09 | `oem` y `retail` por producto. V05 solo `oem` | L · licencia |
| V10–V13 | `digital` en cada producto | L · licencia |
| V14/V15, V16/V17, V18/V19, V20/V21, V22 | `telefonica` y `retail` por producto. V22 solo `retail` | L · licencia. Confirmar por separado activación y derecho de uso. |
| V23/V24 | `1d-1a`, `3d-1a` | L · plan anual |
| V25, V26/V27 | `antivirus-vpn`, `anual` y `bienal` respectivamente | L · plan |
| V28, V29, V30 | `similitud-ia`, `similitud-ia`, `similitud` en sus respectivas rutas | R · documento |

La tarjeta, el índice de búsqueda y ambas plantillas leen los mismos registros filtrados. Validar al generar el catálogo que cada ID de auditoría tenga una sola correspondencia y que cada par ruta y clave sea único. Rechazar duplicados, rutas fuera de la base o campos críticos incompletos para ofertas activas.

### De la dirección a la consulta

1. **Resolver la ruta.** Construir destinos bajo `/SoftInfoTech/catalogo/{categoria}/{producto}/index.html?variante={variant_slug}`. Admitir solo un valor exacto registrado para esa ruta. Ignorar y descartar parámetros de precio, descuento, cantidad, canal o mensaje.
2. **Distinguir ausencia y error.** Sin parámetro y con varias variantes registradas, pedir «Elige una opción» y dejar el total vacío. Si la ruta solo tiene una variante y está habilitada, seleccionarla y normalizar su dirección. Si quedan varias registradas y solo una habilitada, «Ver detalle» enlaza explícitamente a esa clave. Un valor vacío, repetido, retirado o ajeno nunca activa otra variante.
3. **Actualizar en conjunto.** Al cambiar de opción, invalidar el enlace anterior, restablecer cantidad a 1 y volver a evaluar requisitos. Usar `replaceState` para que Atrás regrese al listado. Generar radio, resumen, condiciones, entrega y borrador desde la misma revisión. Si falla la sincronización, retirar el enlace.
4. **Restaurar.** Repetir la resolución al entrar, recargar, volver mediante `pageshow` o navegar con `popstate`. Una URL compartida conserva solo la variante y abre una unidad. Guardar localmente el origen del listado con `q` y `categoria` saneados, foco y posición. «Volver a resultados» los recupera. Sin origen, volver a la categoría habilitada o al catálogo.
5. **Revalidar antes del contacto.** Comprobar la revisión, el precio, la disponibilidad y las autorizaciones. Si cambian, anular el borrador y mostrar «Cambió la oferta. Revisa los datos antes de continuar». Exigir una nueva confirmación de lectura. Nunca confiar en el texto visible como fuente del cálculo.
6. **Preparar el mensaje editable.** Incluir nombre, variante, cobertura y duración verificadas, cantidad con unidad, precio unitario, descuento si procede y total rotulado. Codificar una sola vez y comprobar que «Similitud + IA» conserva el signo. Omitir datos personales, búsquedas, archivos, claves, números de pedido y detalles privados. Solo abrir el canal por acción explícita.

**Cálculo E08.** Para una tarifa unitaria válida, calcular `bruto = unit_price_minor × quantity` y `total_reference_minor = bruto − descuento_aprobado`. Sin promoción aplicable, descontar cero y no mostrar ahorro. Con una tarifa especial pendiente, mostrar la referencia ordinaria claramente rotulada o «Por confirmar». No aplicar un 5 % automático. Rechazar cantidades vacías, fraccionarias, no finitas, menores que 1 o superiores al máximo y operaciones fuera del rango entero seguro. Exigir descuento entero entre cero y bruto, con autorización vigente. Sin máximo aprobado, no ofrecer selector de volumen. Sin precio válido, dejar el total en `null`, nunca en cero. Mostrar dos decimales y USD. No añadir cargos ni anunciar su ausencia sin confirmación de E08.

**Ejemplos de texto propuestos para pruebas internas, sin enlaces activos**

> Hola, quisiera confirmar compatibilidad y entrega de Windows 11 Pro Retail. Sería 1 licencia a 15,00 USD. El total de referencia es 15,00 USD. ¿Me confirman las condiciones y el importe final?

> Hola, quisiera consultar el alcance y la privacidad de la revisión con Turnitin, Similitud + IA. Sería 1 documento a 4,50 USD, con un total de referencia de 4,50 USD. ¿Cómo se trataría el archivo? No adjunto contenido.

**De la consulta a la entrega.** El operador reconstruye la selección desde el catálogo vigente, porque el mensaje se puede editar. Solo en una cotización real registra `quote_id`, `quote_total_minor`, `quote_expiry` y una copia de la revisión, producto, variante, cantidad, unidad, entregables y condiciones acordadas. Confirmar importe final, cargos, disponibilidad y condiciones antes de continuar. Si vence la cotización o cambia la oferta, volver a confirmar. Antes de entregar, cotejar la referencia acordada y los requisitos de pago y privacidad. Una diferencia detiene la entrega. Por ejemplo, no sustituir Retail por OEM, un plan de tres dispositivos por tres planes individuales ni dos informes por uno. Dejar constancia de entrega y soporte sin incluir contenido privado en la URL.

## 4. Estados y bloqueos

Aplicar primero el modo global, después la habilitación de la variante y por último las condiciones de la selección. Prevalece siempre el bloqueo. Retirar el destino del enlace y cualquier manejador de contacto, también en portada, buscador, pie y accesos directos. Un cambio de color no basta.

| Situación | Qué se muestra | Acción permitida |
|---|---|---|
| Modo B, base | Solo licencias y planes habilitados. Excluir revisiones, sugerencias y filtro `similitud-ia`. | Ver productos y consultar únicamente las variantes válidas. |
| Modo A, condicionado | Añadir solo revisiones con autorización individual, alcance y privacidad verificados. | Consultar alcance y privacidad sin adjuntos. |
| Cero ofertas habilitadas o canal global bloqueado | Demostración ficticia señalizada, sin precios comerciales utilizables. | Navegación interna sin WhatsApp, formularios, captación indirecta, carga ni pago. |
| `enabled`, disponible y compatible | Opción, requisitos, total de referencia y entrega coherentes. | Consulta editable si el canal está validado. |
| `inquiry_only` o pendiente | Página informativa directa, fuera del catálogo y de la búsqueda comercial. | Leer condiciones o volver. En esta propuesta el estado por sí solo no autoriza contacto. |
| `blocked` o retirada | «Oferta no disponible» o página de retirada con vuelta al catálogo. | Sin contacto, redirección automática ni sustitución. |
| Agotada temporalmente | «Temporalmente agotado». Conservar la referencia en acceso directo sin total operativo. | Ver alternativas habilitadas. Elegir otra expresamente. |
| Variante desconocida o duplicada | «Selección no disponible». Desmarcar, borrar total, entrega específica y mensaje. | Elegir una opción admitida o regresar. |
| Disponibilidad, requisito o precio desconocido | «Por confirmar» junto al dato afectado. | Consultar información interna de la ficha, sin enlace comercial hasta resolver el dato crítico. |
| Incompatible o no elegible | Explicar el requisito incumplido y retirar total y contacto. | Revisar requisitos o elegir alternativa compatible. |
| Privacidad o autorización incompleta | «Servicio no disponible. No envíes archivos». | Solo información y navegación interna. |
| Datos inaccesibles, desactualizados o sin JavaScript | «No pudimos validar esta opción». Mantener información legible y enlaces internos. | Reintentar o volver. Sin enlace comercial precargado ni falso «Sin resultados». |

## 5. Pruebas y criterios de aceptación

### Comprobación local ejecutada

Se procesaron las 30 filas del inventario adjunto en un modelo aislado, sin conexión a WhatsApp. Se verificaron 30 claves únicas, 21 rutas, recuperación de cada variante a partir de su URL y bloqueo de las 30 en demostración. Para probar el cálculo se simularon habilitación, disponibilidad, compatibilidad y privacidad resueltas, un máximo de dos unidades y ausencia de descuento. Son condiciones de ensayo.

| R03 | `variant_id` propuesto | Parámetro de ficha | Resultado del modelo para una unidad | Contenido que debe conservar la entrega si se autoriza |
|---|---|---|---|---|
| V08 | `windows-11-pro.oem` | `?variante=oem` | 500 → 5,00 USD | Windows 11 Pro OEM con su alcance confirmado. |
| V09 | `windows-11-pro.retail` | `?variante=retail` | 1500 → 15,00 USD | Windows 11 Pro Retail con sus propias condiciones. |
| V23 | `ccleaner-pro.1d-1a` | `?variante=1d-1a` | 900 → 9,00 USD | Un plan de un año para un dispositivo. |
| V24 | `ccleaner-pro.3d-1a` | `?variante=3d-1a` | 1200 → 12,00 USD | Un plan de un año para tres dispositivos. |
| V28 | `turnitin.similitud-ia` | `?variante=similitud-ia` | A simulado, 450 → 4,50 USD. B, bloqueada. | Similitud e IA para un documento, solo con alcance validado. |

Para repetir la prueba de correspondencia, tomar cada ruta del inventario, añadir el parámetro de la tabla y comparar la clave recuperada, el importe en centavos y el texto decodificado del borrador con la fila original. Repetir con las opciones en orden inverso. La comprobación local cubrió la identidad y los campos esenciales del borrador. La redacción final y la entrega quedan para validación posterior.

**Controles adicionales ejecutados.** Dos planes V24 dieron 2400 centavos. Invertir el orden de los registros conservó V09. Agregar `precio=1&cantidad=9` al enlace Retail mantuvo una unidad a 15,00 USD. Un precio nulo bloqueó V24. También se bloquearon 18 casos de prueba que cubren errores de selección, cantidades inválidas, desbordamiento, modo B para V28, privacidad incompleta, falta de stock, incompatibilidad, revisión inválida, falta de habilitación y descuento sin autorizar.

Estos ensayos verifican reglas de la propuesta en memoria. La navegación, el marcado accesible, la entrega y las condiciones comerciales de una futura implementación requieren pruebas aparte.

### Matriz para validar la implementación

**P0** bloquea la oferta afectada. **P1** se exige para el lanzamiento. **P2** es una mejora posterior. Las evidencias W y C se localizan en la sección 1. Las referencias R remiten a los apartados del adjunto.

| ID | Observación | Evidencia localizable | Prioridad | Acción | Prueba de aceptación |
|---|---|---|---|---|---|
| E07-01 | Un enlace Retail puede preparar OEM. | W1, C2 y C3 | P0 | Resolver por ruta y clave antes de habilitar el enlace. | Abrir Retail en sesión nueva con V09 habilitada. Radio, URL, borrador y total coinciden en Retail y 15,00 USD. Con V09 bloqueada no se ofrece OEM automáticamente. |
| E07-02 | Un plan puede cubrir varios equipos. | W2, R03 V23/V24 y R10 «Total» | P0 | Separar cantidad y cobertura. | Pasar de V23 a V24 cambia 9,00 a 12,00 USD. Dos planes dan 24,00 USD si se permiten. El borrador indica dos planes de tres dispositivos cada uno. |
| E07-03 | Un precio anunciado no acredita el importe final. | Acuerdos E06/E07 sobre R08 y R10 «Total» | P0 | Validar revisión y calcular en centavos. | Probar cero, fracción, exceso, precio nulo y desbordamiento. Ninguno genera consulta. Una tarifa vencida invalida el borrador anterior. |
| E07-04 | La revisión publicada ofrece contacto. | W3, C4 y R11, aviso «Para preparar [informes]» | P0 | Filtrar por modo y autorización antes de renderizar. | En B, V28 no aparece en búsqueda, pie comercial ni sugerencias. En A sin indexación definida tampoco hay contacto. En A autorizado, un documento da 4,50 USD de referencia y el signo + se conserva. |
| E07-05 | Una selección previa puede dejar un enlace utilizable. | C2, C3 y R04 «Estado de navegación y búsqueda» | P0 | Invalidar destino, resumen y eventos al bloquear. | Tras elegir V09, simular agotado, clave ajena, incompatibilidad y retirada por separado. Ningún caso conserva enlace activo o selecciona V08. |
| E07-06 | La activación no demuestra el resto de condiciones. | R09 «Piloto V23» y R03 V08/V09 | P0 | Exigir respaldo de uso, entrega y soporte por variante. | Con evidencia solo para V23, V24 sigue bloqueada. Una cotización Retail con entrega OEM se detiene antes del envío. |
| E07-07 | La ficha estática contiene un destino inicial. | C2 y C4, acuerdos R11 | P0 | Generar HTML sin destino comercial inicial y aplicar el bloqueo global. | Desactivar JavaScript y simular cero ofertas. Revisar portada, catálogo, accesos directos y pie también con teclado. Solo funciona la navegación interna. |
| E07-08 | Dos precios consecutivos dificultan identificar su unidad. | C1 y R05 «Especificación de componentes» | P1 | Unir precio, unidad y modalidad en cada fila. | En 360 px y ambos temas, leer ambas opciones completas. Deshabilitar OEM elimina su fila y mantiene el precio Retail. |
| E07-09 | Selección, historial y origen deben sobrevivir a la navegación. | W1, W2 y R04 «Estado de navegación y búsqueda» | P1 | Actualizar URL, separar contexto local y restaurar foco. | Buscar CCleaner, abrir V24, recargar y volver. Se recuperan filtro, búsqueda y tarjeta. Compartir abre V24 sin el contexto privado. |
| E07-10 | La presentación requiere validación en equipos reales. | R05 «Selector», «Botones» y acuerdos E12/E13 | P1 | Probar 320, 360, 375, 390 y 1440 px, ambos temas y teclado. | Sin recortes ni desplazamiento horizontal. El foco se distingue del radio marcado y el cambio de total se anuncia una vez. |
| E07-11 | Compartir se puede simplificar. | R04 «Para compartir» | P2 | Añadir «Copiar enlace» solo con selección válida. | Copiar y abrir en otra sesión conserva la variante, reinicia cantidad a uno y excluye búsquedas, mensajes e identificadores personales. |


## R04 · Navegación
### Estado de navegación y búsqueda

- En catalogo/index.html, representar búsqueda y categoría con parámetros q y categoria; categorías admitidas: windows, office, seguridad-vpn y similitud-ia si está habilitada; sin categoria = Todo. Las páginas de familia sin búsqueda se conservan. Los enlaces de filtros mantienen q al cambiar categoría, con «Limpiar búsqueda» y «Todas las categorías». No combinar un filtro incompatible con el modo B.
- Mostrar «Buscar productos» (B) o «Buscar productos y servicios» (A), sugerencias globales con título y categoría, Enter a resultados completos; pulsar una sugerencia lleva a la ficha. Incluir aliases de categoría y de modalidades únicamente habilitadas (por ejemplo OEM, Retail). Las búsquedas por términos genéricos deben mostrar los resultados pertinentes, no seleccionar automáticamente uno.
- 0–1 caracteres: orientación, no tratarlo como error. Consulta sin coincidencias: título «No encontramos resultados», conservar texto, ofrecer editar, quitar filtro o ver catálogo. Sin consulta, mostrar catálogo completo habilitado. Si los datos no cargan, distinguir error técnico de «sin resultados».
- Desde resultados, botón explícito «Volver a resultados» debe reconstruir la URL del listado con q y categoria sanitizados; restaurar, si está disponible, desplazamiento y foco de tarjeta en la sesión. El botón Atrás del navegador también debe restituir el historial. Desde categoría, «Volver a Windows» (o equivalente); desde URL compartida sin contexto, regresar a su categoría habilitada o catálogo, sin asumir historial.
- Para compartir, usar URL canónica de ficha con parámetro variante estable (no índice dependiente del orden), ej. /catalogo/windows/windows-11-pro/index.html?variante=retail. Excluir contexto local, número, claves, identificadores personales y textos de consultas privadas. Botón «Copiar enlace» opcional P2; URL funcional es P1. Una variante desconocida muestra «Selección no disponible» y permite elegir otra, sin sustituirla por una modalidad distinta con CTA activo. La selección y enlace de consulta deben coincidir. URLs con q no deben contener documentos, claves o datos personales; advertirlo junto al buscador si se estima necesario.
- Estado central por ficha y variante: habilitada (autorización y operación verificadas), agotada temporalmente, pendiente de habilitación, retirada. Agotada: puede seguir visible con etiqueta y alternativas habilitadas, sin CTA de adquisición. Pendiente: página informativa directa sin promoción, no indexar en el buscador interno ni incluir en catálogo. Retirada: página informativa o 404 explícita con vuelta al catálogo, según política de conservación.

### Rótulos y jerarquía

| Ubicación | Rótulo recomendado | Observación |
|---|---|---|
| Encabezado escritorio/móvil | Inicio · Catálogo · Para técnicos · Soporte | Técnicos solo si habilitado; búsqueda por icono con nombre accesible en móvil. |
| Categorías | Todo el catálogo · Windows · Office, Project y Visio · Seguridad y VPN · Revisión de documentos (solo A) | Mantener los slugs actuales. |
| Ficha | Volver a resultados / Volver a [categoría] | Según contexto real. |
| Precios de licencia | OEM: 5 USD · Retail: 15 USD (ej. Windows 11 Pro) | Importes anunciados, no cobros verificados; no inferir descuentos. |
| Ejemplo de licencia | CCleaner Professional · 1 equipo · 1 año · 9 USD | Ejemplo R09; no prometer disponibilidad. |
| Consulta | Consultar por WhatsApp | Mensaje editable; no «Comprar ahora» ni «Pedido confirmado». |
| Volumen | Solicitar cotización por cantidad | No anunciar descuentos ni reventa confirmada. |
| Revisión habilitada | Consultar alcance y privacidad | No adjuntar inicialmente. |
| Oferta pendiente | Servicio no disponible / Producto no disponible · Ver catálogo | Sin contacto comercial de la oferta. |
| Demostración | Ver ejemplo ficticio · Volver al catálogo | Sin formulario, cobro, recepción ni envío. |
| Agotada | Temporalmente agotado · Ver alternativas | Opción de consultar otra variante habilitada tras selección explícita. |

## R05 · Estilos
Valores CSS en píxeles con raíz de 16 px, salvo que se indique otra cosa. La columna «actual» refleja reglas estáticas, no tamaños medidos en pantalla.

| Variable | Actual en código | Propuesta de diseño |
|---|---|---|
| Familia | Plus Jakarta Sans local, `system-ui` de respaldo | Conservar; comprobar carga y texto alternativo con fuente de respaldo. |
| Cuerpo | 16 px / 1,55; peso 500 | 16 px / 1,5–1,6; peso 400–500. |
| Título de página | `clamp(32px, 3.6vw, 52px)`; portada tiene otra regla | 32 px en 360; 48–52 px en 1440; interlínea 1,1–1,2. |
| Título de sección | `clamp(24.8px, 2.45vw, 36px)` con excepciones | 24 px en 360, 32–36 px en 1440; interlínea 1,2. |
| Título de tarjeta | A 360: `clamp(14.8px, 3.8vw, 16.8px)` | 16 px / 1,3 en móvil; 18–20 px en escritorio. |
| Texto secundario y errores | Tarjeta móvil 12,64 px | 14 px mínimo / 1,4–1,5; información esencial preferentemente 16 px. |
| Precio | A 360: 13,44 px; escritorio 17,6 px | 16–18 px en tarjeta; 22–26 px en ficha. Mostrar moneda y unidad. |
| Espaciado | Gap fluido y relleno por componente | Escala 4, 8, 12, 16, 24, 32, 48, 64 px; 16 px exterior móvil; 24 px entre secciones pequeñas y 48–64 px entre bloques. |
| Contenedor | Máximo 1240 px; padding fluido | Conservar máximo 1240 px; en 360 dejar 16 px por lado = 328 px útiles; en 1440 el máximo da 100 px por lado. |
| Radio y controles | Tarjeta 16 px, móvil 12 px; CTA 50 px, móvil 46 px | Tarjetas 12–16 px; botones 10 px; área interactiva mínima 44 × 44 px; foco exterior sin recorte. |
| Claro | Fondo `#fff`, texto `#101c38`, secundario `#52617a`, superficie `#f4f7fc`, acento `#1255d9`, foco `#1972ff` | Conservar; CTA sólido existente `#1259e5` con texto blanco. Bordes `#dde4ef` son decorativos, no único indicador de control. |
| Oscuro | Fondo `#091224`, tarjeta `#111f36`, texto `#f4f7ff`, secundario `#b4c2dc`, acento `#80bbff`, foco `#7dbdff` | Conservar; texto y foco visibles también en superficies de tarjeta. No depender solo del azul para estado seleccionado. |
| Error, propuesta | No se verificó un token general de error en archivos consultados | Claro: texto/ícono `#b42318` sobre `#fff`; oscuro: `#ffb4ab` sobre `#091224`. Añadir mensaje textual y asociación al campo, no solo color. |

## R10 · Casos de consulta
| Caso | Entrada | Unidad y cálculo provisional | Salida esperada |
|---|---|---|---|
| T01 | V08 Windows 11 Pro, OEM, cantidad 1 | 1 licencia × 500 = 500 centavos | OEM, 1 licencia, 5,00 USD |
| T02 | Cambiar a V09 Retail, cantidad 1 | 1 × 1500 = 1500 | Retail, 1 licencia, 15,00 USD, sin texto OEM |
| T03 | Volver a OEM | 1 × 500 = 500 | Restituye OEM, 5,00 USD, no conserva 15,00 |
| T04 | V23 CCleaner individual, 1 plan | 1 × 900 = 900 | 1 dispositivo, 1 año, 9,00 USD |
| T05 | Cambiar a V24 CCleaner 3 dispositivos, 1 plan | 1 × 1200 = 1200 | 3 dispositivos, 1 año, 12,00 USD (no 36,00) |
| T06 | V28 Turnitin, 1 documento | 1 × 450 = 450 | Consulta informativa, 4,50 USD, similitud + IA, sin adjuntar ni cobrar |
| T07 | Volumen V23, 5 planes | 5 × 900 = 4500, sin descuento confirmado | 45,00 USD como referencia, no oferta definitiva |
| T08 | Cantidad cero, decimal, negativa, inválida; precio ausente | Rechazo o total no disponible | No generar CTA comercial con cálculo incorrecto; consulta general cuando proceda |
| T09 | V09 → regresar al sitio → V08 | Revalidación de estado y versión | Nueva consulta OEM; borrador anterior Retail puede seguir abierto, no se reutiliza ni envía |
| T10 | Sin JavaScript / recurso no cargado | CTA inicial potencialmente desfasado en código actual | Propuesta: bloquear selector/CTA comercial hasta sincronización; permitir texto informativo seguro |
| T11 | WhatsApp sin instalar, sesión web cerrada, sin conexión | No intentar envío ni asumir éxito | Mostrar alternativa independiente y copia; el estado continúa como no confirmado |

