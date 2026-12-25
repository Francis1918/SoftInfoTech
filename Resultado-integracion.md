# Resultado de integración de SoftInfoTech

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

- [Portada local](http://127.0.0.1:8766/SoftInfoTech/index.html)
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
