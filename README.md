# SoftInfoTech

Prototipo dirigido y revisado por Francis Bravo, desarrollado con ayuda de ChatGPT. La portada presenta una demostración ficticia mientras las ofertas están en revisión.

## Vista local

Ejecuta este comando en la terminal de WebStorm con Python 3.10 o posterior.

```powershell
python _local/preview.py
```

Abre [la portada](http://127.0.0.1:8766/SoftInfoTech/index.html). También puedes abrir `index.html` directamente para recorrer la demostración.

Para revisar los escenarios con las referencias del inventario, inicia el servidor con `python _local/preview.py --fixtures`:

- [Portada y catálogo de prueba B](http://127.0.0.1:8766/SoftInfoTech/pruebas/index.html)
- [Windows 11 Pro Retail](http://127.0.0.1:8766/SoftInfoTech/pruebas/catalogo/windows/windows-11-pro/index.html?variante=retail)
- [CCleaner para tres dispositivos](http://127.0.0.1:8766/SoftInfoTech/pruebas/catalogo/seguridad-vpn/ccleaner-pro/index.html?variante=3d-1a)
- [Revisión documental simulada](http://127.0.0.1:8766/SoftInfoTech/pruebas-revision/catalogo/similitud-ia/turnitin/index.html?variante=similitud-ia)

El servidor se enlaza a `127.0.0.1`. Los escenarios con referencias se generan en una carpeta temporal al iniciar. Pulsa Ctrl+C para detenerlo y reinícialo si cambias el generador. Ejecuta `python _local/site_builder.py` para actualizar el HTML estático de la demostración. La copia integrada es para revisión local.

**GitHub Pages:** rama `main`, carpeta raíz.


## Cómo se hizo

- **Francis Bravo** dirigió el proyecto: definió el catálogo y los precios, tomó las decisiones de diseño, revisó las versiones y publicó el sitio en GitHub Pages.
- **Elías (ChatGPT)** implementó el prototipo en ChatGPT Sites a partir de esa dirección, ajustó la interfaz con la retroalimentación de Francis y preparó la copia estática para GitHub Pages.
