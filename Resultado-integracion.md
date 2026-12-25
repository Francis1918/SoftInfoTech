# Resultado de integración de SoftInfoTech

## Qué enlace abrir para revisar tus productos

**Empieza por el catálogo completo de revisión.** Muestra tus **21 productos y servicios con sus 30 variantes y precios de referencia**. La categoría **Revisión de documentos** agrupa Similitud e IA. [Abrir catálogo completo](http://127.0.0.1:8766/SoftInfoTech/pruebas-revision/catalogo/index.html)

| Vista | Qué aparece |
| --- | --- |
| [Catálogo completo de revisión](http://127.0.0.1:8766/SoftInfoTech/pruebas-revision/catalogo/index.html) | Windows, Office, Project y Visio, Seguridad y VPN, y Revisión de documentos. |
| [Similitud e IA](http://127.0.0.1:8766/SoftInfoTech/pruebas-revision/catalogo/similitud-ia/index.html) | Turnitin · Similitud + IA · **4,50 USD**. DrillBit · Similitud + IA · **3,75 USD**. iThenticate · Similitud · **2,00 USD**. |
| [Catálogo de prueba de software](http://127.0.0.1:8766/SoftInfoTech/pruebas/catalogo/index.html) | Los 18 productos de software. Esta vista permite comprobar el modo B, que excluye la revisión de documentos según la especificación. |
| [Portada predeterminada](http://127.0.0.1:8766/SoftInfoTech/index.html) | La presentación de SoftInfoTech y el acceso a tres ejemplos ficticios. Esta es la página que se abre al iniciar la vista previa y explica por qué viste una demo. |

La vista previa anterior enlazaba primero a la portada predeterminada. Por eso, al abrir ese enlace, no aparecía el catálogo con tus productos. Si el servidor está detenido, ejecuta `python _local/preview.py --fixtures` en la terminal de WebStorm y abre el catálogo completo de la tabla.

## Qué significa la validación

La **validación funcional** fue comprobar en el navegador que el enlace, la opción marcada, el precio y el borrador coincidieran. Para verlo, abre Retail y confirma que muestra **15,00 USD**. Recarga y verifica que permanece en Retail. Luego elige OEM y comprueba que baja a **5,00 USD** y que se borra el borrador anterior. [Probar Windows 11 Pro](http://127.0.0.1:8766/SoftInfoTech/pruebas-revision/catalogo/windows/windows-11-pro/index.html?variante=retail)

La **revisión visual** comprobó legibilidad, foco y distribución de tarjetas a distintos anchos, en temas claro y oscuro. La marca, la tipografía, las imágenes y los precios se conservaron. Los cambios más visibles están en el encuadre de portada, la separación de los precios por modalidad y el resumen de selección en la ficha. [Ver capturas de escritorio y móvil](#vista-previa-y-evidencias)

Los importes de estas vistas son referencias. La confirmación de disponibilidad, autorización, condiciones y canal comercial queda pendiente.

## Rama y alcance

Los cambios están en la copia local de WebStorm, en la rama `feature/rediseno-softinfotech`. La rama parte de `c51fedb2151a200f7b65b07518e6d2e1cb3e3bbc`. Frente a `38900995d95d2fec39be88f2e377410d36c571f9`, la base aporta las ilustraciones diurna y nocturna de portada y archivos de configuración de WebStorm. Las dos copias de `Chat-Implementacion (2).md` coinciden por SHA-256. Se usó la de la raíz.

La portada predeterminada presenta los tres ejemplos ficticios. Las 21 rutas de fichas y las páginas de familia siguen disponibles con un estado informativo y un regreso a la demostración. Los 30 precios de referencia y sus productos se conservan en `_local/referencias.json`. El servidor entrega los escenarios de prueba únicamente por loopback, mediante `--fixtures`. La consulta en esos escenarios produce un borrador editable en memoria.

## Cambios

- **Portada.** Se mantiene la marca, la fuente Plus Jakarta Sans, la paleta y las imágenes locales. El encuadre de las imágenes de portada conserva la ilustración y excluye el texto y los botones del boceto. El escenario B reproduce el orden de portada, categorías, destacados, soporte y pie.
- **Catálogo.** Las tarjetas vinculan modalidad, precio y unidad. Cada modo filtra el catálogo, el índice de búsqueda y los accesos directos al generar el HTML. Las páginas de familia funcionan sin JavaScript. La búsqueda de prueba usa `q` y `categoria` y restaura consulta, categoría y foco al volver desde una ficha.
- **Fichas.** Las plantillas de licencia o plan y de revisión usan claves de variante estables, radios nativos y cálculo en centavos. La selección explícita actualiza la URL mediante `replaceState`. Un cambio de selección o cantidad borra el borrador y la confirmación anterior. Los totales y los borradores derivan del mismo registro.
- **Adaptación.** Una columna en móvil, tres columnas de tarjetas en escritorio, áreas de interacción de 44 px, foco visible y temas claro y oscuro persistentes. Las imágenes de producto se ajustan dentro de la tarjeta manteniendo la edición visible.

## Pruebas ejecutadas

| Prueba | Resultado |
| --- | --- |
| Windows 11 Pro Retail | Enlace directo y recarga seleccionaron Retail. Radio, total y borrador coincidieron en **15,00 USD**. OEM mostró **5,00 USD**. Atrás devolvió al listado. Los parámetros vacíos, ajenos o duplicados no seleccionaron otra variante. |
| CCleaner Professional | Un plan individual dio **9,00 USD**. Un plan para tres dispositivos durante un año dio **12,00 USD** y dos planes dieron **24,00 USD**. El borrador conservó la cobertura por plan. |
| Cálculo y bloqueo | Se probaron cantidades vacías, cero, negativas, fraccionarias, fuera de límite y desbordamiento. También precio nulo o vencido, revisión distinta, falta de existencias, incompatibilidad, retirada, falta de evidencia y descuento sin autorización. Los casos bloqueados dejaron el total o el borrador inhabilitado según el estado. |
| Inventario de regresión | Se recorrieron las **30 variantes de 21 rutas** en Chromium. Se repitió con el orden de las variantes invertido y se verificaron clave, importe y borrador. |
| Búsqueda y navegación | Filtros conservando `q`, consultas cortas, vacío, coincidencias genéricas, sugerencia Retail exacta y regreso con foco en la tarjeta. Se probó navegación por familia sin JavaScript. |
| Modos y privacidad | En B las revisiones quedaron fuera del listado y de la búsqueda. El acceso directo mostró «Servicio no disponible». En A simulado, Turnitin mostró **4,50 USD** y mantuvo el signo `+` en el borrador. La variante quedó bloqueada al simular indexación sin verificar. |
| Revisión visual | Chromium a **320, 360, 375, 390 y 1440 px** en claro y oscuro. Se ejecutaron 46 comprobaciones de geometría, cabecera, columnas, imágenes y fuente. Se probó emulación táctil a 360 px, selección por teclado, persistencia del tema y preferencia de movimiento reducido. |
| Integridad local | El recorrido funcional terminó sin errores de JavaScript, errores HTTP de página ni solicitudes externas. El servidor devolvió 404 al intentar abrir el inventario privado por HTTP. |

El guion [verificar-navegador.js](_local/verificar-navegador.js) se ejecutó con Playwright sobre la vista local.

## Vista previa y evidencias

- [Catálogo completo con los productos de referencia](http://127.0.0.1:8766/SoftInfoTech/pruebas-revision/catalogo/index.html)
- [Similitud e IA en la vista local](http://127.0.0.1:8766/SoftInfoTech/pruebas-revision/catalogo/similitud-ia/index.html)
- [Portada predeterminada](http://127.0.0.1:8766/SoftInfoTech/index.html)
- [Demostración local](http://127.0.0.1:8766/SoftInfoTech/demostracion/index.html)
- [Windows 11 Pro Retail](http://127.0.0.1:8766/SoftInfoTech/pruebas/catalogo/windows/windows-11-pro/index.html?variante=retail)
- [CCleaner para tres dispositivos](http://127.0.0.1:8766/SoftInfoTech/pruebas/catalogo/seguridad-vpn/ccleaner-pro/index.html?variante=3d-1a)
- [Captura de portada a 1440 px](_local/capturas/portada-1440-light.png)
- [Captura de catálogo ficticio a 1440 px](_local/capturas/catalogo-1440-light.png)
- [Captura de la ficha Retail a 360 px](_local/capturas/licencia-360-dark.png)
- [Captura de revisión a 360 px](_local/capturas/revision-360-dark.png)
- [ZIP de la copia integrada](_local/SoftInfoTech-integracion.zip)

Para iniciar la vista previa con los escenarios de prueba, ejecuta `python _local/preview.py --fixtures` desde la raíz. El [README](README.md) incluye las opciones de ejecución.

## Pendientes

- La habilitación comercial requiere acreditar vendedor, canal, compatibilidad, derechos de licencia, disponibilidad, precio final, entrega y soporte por variante. Para revisiones también quedan por verificar autorización, privacidad e indexación. Los escenarios A y B son simulaciones locales y el borrador permanece en la página.
- Quedan por validar el comportamiento en dispositivos físicos, otros motores de navegador, lectores de pantalla y la entrega real. La ruta del proyecto se comprobó en el servidor local bajo `/SoftInfoTech/`.
