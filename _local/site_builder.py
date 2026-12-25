"""Generate the static demonstration and isolated, loopback-only fixtures."""
import json
import re
from collections import Counter
from html import escape
from itertools import groupby
from pathlib import Path
from posixpath import dirname, relpath
from urllib.parse import urlencode

ROOT = Path(__file__).resolve().parent.parent
REFERENCE = Path(__file__).with_name("referencias.json")
CATEGORIES = {
    "windows": "Windows",
    "office": "Office, Project y Visio",
    "seguridad-vpn": "Seguridad y VPN",
    "similitud-ia": "Revisión de documentos",
}
REVISION = "referencia-1"
PRODUCT_ACCENTS = {
    "windows-11-enterprise": "#69A8FF", "windows-10-ltsc": "#7CAADE",
    "windows-11-home": "#67C5FF", "windows-10-home": "#31BDE0",
    "windows-10-pro": "#9B73EB", "windows-11-pro": "#3086FF",
    "project-2019": "#3BB579", "project-2021": "#2AC688",
    "visio-2019": "#526DCA", "visio-2021": "#438EF0",
    "office-2024": "#C050CE", "office-2021": "#F46732",
    "office-2019": "#E77B60", "office-2016": "#E7A030", "office-2013": "#D77939",
    "ccleaner-pro": "#FA6554", "avast-ultimate": "#FF842B", "avast-secureline": "#16C483",
    "turnitin": "#18B7CA", "drillbit": "#2EBDFF", "ithenticate": "#478CCD",
}
ART_SIZE = {
    "turnitin": (920, 480),
    "office-2013": (657, 920), "office-2021": (657, 920),
    **dict.fromkeys((
        "avast-secureline", "avast-ultimate", "office-2016", "office-2019",
        "windows-10-home", "windows-10-ltsc", "windows-10-pro", "windows-11-home", "windows-11-pro",
    ), (841, 920)),
}
# 202-555-0110 pertenece al rango de números ficticios. Solo se utiliza para comprobar la URL.
PREVIEW_CHANNEL = {"mode": "preview", "destination": "https://wa.me/12025550110"}
MENU = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 5h18M3 12h18M3 19h18"/></svg>'
SEARCH = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>'
HEART = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 8.5c0 3.7-3.3 6.7-8.8 11.3C6.5 15.2 3.2 12.2 3.2 8.5a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/></svg>'
FEATURED = {
    "windows-11-pro": "Compara las modalidades OEM y Retail para tu equipo.",
    "office-2024": "Compara las modalidades de esta edición de Office.",
    "avast-ultimate": "Antivirus y VPN en un mismo plan.",
    "turnitin": "Revisa la similitud y las señales de IA en un documento.",
}
WHATSAPP = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.9l1-3.5a8.6 8.6 0 1 1 3 2.8L4 19.9Z"/><path d="M9 8.9c-.7.8.1 2.5 1.5 3.9 1.3 1.3 3 2 3.8 1.3l.8-.8-2.1-1.2-.7.7c-1.2-.6-1.9-1.3-2.4-2.4l.7-.7-1-1.9-.6 1.1Z"/></svg>'
THEME = '''<details class="theme-picker">
      <summary aria-label="Cambiar tema" title="Cambiar tema">
        <svg class="sun" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2 1.4 1.4M5 19l1.4-1.4M17.6 6.4 19 5"/></svg>
        <svg class="moon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/></svg>
      </summary>
      <div class="theme-choices" role="group" aria-label="Tema de la página">
        <button type="button" data-theme-choice="system" aria-pressed="true">Según el sistema</button>
        <button type="button" data-theme-choice="light" aria-pressed="false">Claro</button>
        <button type="button" data-theme-choice="dark" aria-pressed="false">Oscuro</button>
      </div>
    </details>'''

DEMO = "demostracion/index.html"
CATALOG = "catalogo/index.html"


def demo_variant(product, name, key, label, amount, category, unit, **fields):
    return {
        "product_id": product, "product_name": name, "variant_id": f"{product}.{key}",
        "variant_slug": key, "variant_label": label, "unit_price_minor": amount,
        "offer_type": "review" if unit == "documento" else "license", "unit_label": unit,
        "category": category, "path": f"demostracion/{product}/index.html",
        "devices_per_unit": None, "term_label": None, "currency": "USD", **fields,
    }


DEMO_ROWS = [
    demo_variant("licencia", "Sistema Aurora", "equipo", "Equipo", 700, "windows", "licencia"),
    demo_variant("licencia", "Sistema Aurora", "flexible", "Flexible", 1400, "windows", "licencia"),
    demo_variant("plan", "Mantenimiento Brisa", "individual", "Individual", 800, "seguridad-vpn", "plan"),
    demo_variant("plan", "Mantenimiento Brisa", "grupo", "Grupo", 1100, "seguridad-vpn", "plan"),
    demo_variant("revision", "Revisión de ejemplo", "coincidencia", "Coincidencia", 300, "similitud-ia", "documento"),
]
for row, devices in zip(DEMO_ROWS[2:4], (1, 3), strict=True):
    row.update(devices_per_unit=devices, term_label="1 año")


def load_reference():
    rows = json.loads(REFERENCE.read_text(encoding="utf-8"))
    assert len(rows) == 30 and len({row["path"] for row in rows}) == 21
    assert {row["audit_ref"] for row in rows} == {f"V{i:02d}" for i in range(1, 31)}
    assert len({row["variant_id"] for row in rows}) == 30
    assert set(PRODUCT_ACCENTS) == {row["product_id"] for row in rows}
    for row in rows:
        product, slug, category = (row[key] for key in ("product_id", "variant_slug", "category"))
        assert all(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", item) for item in (product, slug))
        assert category in CATEGORIES and row["path"] == f"catalogo/{category}/{product}/index.html"
        assert row["variant_id"] == f"{product}.{slug}"
        assert row["currency"] == "USD" and type(row["unit_price_minor"]) is int
        assert 0 < row["unit_price_minor"] <= 2**53 - 1
        assert (ROOT / "media" / f"{product}.webp").is_file()
    return rows


def simulate(row):
    return {
        **row, "catalog_revision": REVISION, "offer_status": "enabled", "availability": "available",
        "compatibility": "compatible", "max_quantity": 2, "discount_minor": 0,
        "evidence": {"rights": True, "delivery": True, "support": True,
                     "authorization": True, "privacy": True, "indexing": True},
    }


def visible(row, mode):
    return (
        (mode in ("A", "demo") or row["offer_type"] == "license")
        and row["offer_status"] == "enabled"
        and row["availability"] == "available"
        and row["compatibility"] == "compatible"
        and all(row["evidence"].get(key) is True for key in ("rights", "delivery", "support", "authorization"))
        and (row["offer_type"] != "review" or
             all(row["evidence"].get(key) is True for key in ("privacy", "indexing")))
    )


def groups(rows):
    return [list(group) for _, group in groupby(rows, key=lambda row: row["path"])]


def relative(path, target):
    return relpath(target, dirname(path) or ".")


def money(amount):
    return f"{amount // 100},{amount % 100:02} USD"


def image(path, product, lazy=False, deferred=False):
    src = relative(path, f"media/{product}.webp")
    width, height = ART_SIZE.get(product, (920, 920))
    loading = ' loading="lazy"' if lazy else ""
    attributes = f'alt="" width="{width}" height="{height}" decoding="async"{loading}'
    markup = f'<img src="{src}" {attributes}>'
    if not deferred:
        return markup
    compact = f' data-compact-src="media/destacados/{product}.webp"' if product in FEATURED else ""
    return (f'<img data-catalog-src="{src}"{compact} fetchpriority="low" {attributes}>'
            f'<noscript>{markup}</noscript>')


def showcase_image(product):
    compact = (f'<source media="(max-width: 820px)" srcset="media/destacados/{product}.webp">'
               if product in FEATURED else "")
    return f'<picture>{compact}{image("index.html", product)}</picture>'


def product_theme(row):
    accent = PRODUCT_ACCENTS.get(row["product_id"], "var(--product-default)")
    return f'data-family="{row["category"]}" style="--product-accent: {accent}"'


def brand(path):
    return (
        f'<a class="word" href="{relative(path, "index.html")}" aria-label="SoftInfoTech, inicio">'
        f'<img src="{relative(path, "media/mark.svg")}" width="38" height="38" alt="">'
        'SoftInfo<span>Tech</span></a>'
    )


def nav(path, integrated=False):
    if integrated:
        return ('<a href="#inicio" data-home-top>Inicio</a>'
                '<a href="#catalogo" data-catalog-nav>Catálogo</a>'
                '<a href="#soporte">Soporte</a>')
    links = [("index.html", "Inicio"), (CATALOG, "Catálogo")]
    return "".join(
        f'<a href="{relative(path, target)}"'
        + (' aria-current="page"' if target == path else "")
        + f'>{label}</a>' for target, label in links
    ) + f'<a href="{relative(path, "index.html")}#soporte">Soporte</a>'


def finder(path, mode):
    name = "Buscar productos y servicios" if mode == "A" else "Buscar productos"
    return f'''<button type="button" class="mobile-trigger search-toggle" aria-label="{name}" aria-expanded="false" aria-controls="buscador">{SEARCH}</button>
    <form id="buscador" class="header-finder" role="search" aria-label="{name}" action="{relative(path, CATALOG)}" data-search>
      <div class="header-find-line">
        <button type="submit" aria-label="Buscar">{SEARCH}</button>
        <input type="search" name="q" aria-label="{name}" placeholder="{name}" maxlength="80" autocomplete="off" aria-describedby="ayuda-busqueda">
      </div>
      <span id="ayuda-busqueda" class="sr-only">Usa nombres de productos. Evita claves, documentos y datos personales.</span>
      <div class="searchResults" hidden>
        <p class="searchSummary" role="status"></p>
        <ul aria-label="Sugerencias"></ul>
      </div>
    </form>'''


def page(path, title, content, mode, index=None, config=None, home=False):
    asset = lambda name: relative(path, f"media/{name}")
    simulated = mode in ("A", "B")
    integrated = home and simulated
    navigation = ""
    if simulated:
        favorites = (f'<button type="button" class="header-favorites" aria-label="Favoritos" '
                     f'aria-pressed="false" hidden>{HEART}</button>') if integrated else ""
        navigation = f'''<button type="button" class="mobile-trigger menu-toggle" aria-label="Menú" aria-expanded="false" aria-controls="principal">{MENU}</button>
    <nav id="principal" aria-label="Principal">{nav(path, integrated)}</nav>
    {finder(path, mode)}
    {favorites}'''
    label = '<p class="fixture-notice" id="aviso-simulacion"><span aria-hidden="true">ⓘ</span> Vista de prueba · Borradores locales y precios de referencia</p>' if simulated else ""
    css = '<link rel="stylesheet" href="' + asset("home.css") + '">' if home else ""
    index_data = (
        json_tag("search-data", {"catalog": relative(path, CATALOG),
                                "home": relative(path, "index.html"), "items": index})
        + f'<script defer src="{asset("catalog-search.js")}"></script>'
        if index is not None else ""
    )
    options = (
        json_tag("variant-data", config) + f'<script defer src="{asset("variants.js")}"></script>'
        if config else ""
    )
    return f'''<!doctype html>
<html lang="es" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex, nofollow">
  <meta name="description" content="Vista de demostración de SoftInfoTech.">
  <title>{escape(title)} · SoftInfoTech</title>
  <link rel="icon" href="{asset("mark.svg")}" type="image/svg+xml">
  <link rel="preload" href="{asset("dm-sans-400.ttf")}" as="font" type="font/ttf" crossorigin>
  <link rel="preload" href="{asset("manrope-700.ttf")}" as="font" type="font/ttf" crossorigin>
  <script src="{asset("site-theme.js")}"></script>
  <link rel="stylesheet" href="{asset("site-theme.css")}">
  <link rel="stylesheet" href="{asset("header-search.css")}">
  <link rel="stylesheet" href="{asset("catalog.css")}">
  {css}
  <noscript><style>.mobile-trigger,.theme-picker{{display:none}} #principal{{display:flex}}</style></noscript>
</head>
<body{' class="storefront-home" id="inicio"' if integrated else ''}>
<a href="#contenido" class="skip">Saltar al contenido</a>
<header class="global-header">
  <div class="wrap header-inner">
    {brand(path)}
    {navigation}
    {THEME}
  </div>
</header>
{label}
<main id="contenido" tabindex="-1">
{content}
</main>
<footer class="end"><div class="wrap footer-row">
  {brand(path)}
  <a class="footer-link" href="{ '#catalogo' if integrated else relative(path, CATALOG if simulated else DEMO)}"{' data-catalog-nav' if integrated else ''}>{"Catálogo" if simulated else "Demostración"}</a>
</div></footer>
{index_data}
{options}
<script defer src="{asset("storefront-motion.js")}"></script>
</body>
</html>
'''


def json_tag(element_id, data):
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    return f'<script type="application/json" id="{element_id}">{payload}</script>\n'


def featured_products(products):
    by_id = {product[0]["product_id"]: product for product in products}
    picks = [by_id[key] for key in FEATURED if key in by_id]
    picks.extend(product for product in products if product[0]["product_id"] not in FEATURED)
    return picks[:len(FEATURED)]


def home_page(rows, mode):
    if mode == "demo":
        title = "Conoce la propuesta de SoftInfoTech"
        content = f'''<section class="hero">
  <div class="wrap hero-inner">
    <div class="hero-copy">
      <h1>{title}</h1>
      <p>Esta es una demostración visual. Las ofertas todavía no están disponibles.</p>
      <div class="hero-actions"><a class="cta" href="{DEMO}">Ver demostración</a></div>
    </div>
    <div class="hero-visual" aria-hidden="true"><div class="hero-art"></div></div>
  </div>
</section>'''
        return page("index.html", title, content, mode, home=True)

    highlights = [featured_item(product) for product in featured_products(groups(rows))]
    showcase = ""
    if highlights:
        first = highlights[0]
        controls = ""
        script = ""
        if len(highlights) > 1:
            controls = f'''<div class="showcase-controls" role="group" aria-label="Cambiar destacado" hidden>
          <button type="button" data-spot-step="-1" aria-label="Destacado anterior">←</button>
          <button type="button" data-spot-step="1" aria-label="Destacado siguiente">→</button>
          <span data-spot-position aria-hidden="true">1 / {len(highlights)}</span>
          <span class="sr-only" data-spot-announcement role="status">Destacado 1 de {len(highlights)}. {escape(first["title"])}</span>
        </div>'''
            script = json_tag("showcase-data", highlights) + '<script defer src="media/showcase.js"></script>'
        reserve = "".join(
            f'<div class="showcase-copy-size" aria-hidden="true"><p class="showcase-mode">{escape(slide["mode"])}</p>'
            f'<p class="showcase-title">{escape(slide["title"])}</p>'
            f'<p class="showcase-description">{escape(slide["description"])}</p></div>'
            for slide in highlights
        )
        showcase = f'''<section class="hero showcase" aria-label="Productos destacados" style="--spot-accent: {first["accent"]}">
  <div class="showcase-background" aria-hidden="true"><div class="showcase-backdrop"></div></div>
  <div class="wrap showcase-inner">
    <div class="showcase-image" data-intro>
      <div class="showcase-frames"><div class="showcase-frame">
        <div class="showcase-glow" aria-hidden="true"></div>
        {showcase_image(first["id"])}
      </div></div>
    </div>
    <div class="showcase-content">
      <div class="showcase-copy">
        <div class="showcase-copy-current">
          <p class="showcase-mode">{escape(first["mode"])}</p>
          <h1 class="showcase-title">{escape(first["title"])}</h1>
          <p class="showcase-description">{escape(first["description"])}</p>
        </div>
        {reserve}
      </div>
      <div class="showcase-actions">
        <p class="showcase-price"{' hidden' if not first["price"] else ''}><span data-spot-prefix{' hidden' if not first["starting"] else ''}>Desde</span> <strong data-spot-price>{first["price"]}</strong></p>
        <a class="cta showcase-link" href="{escape(first["href"])}">Ver detalle <span aria-hidden="true">→</span></a>
      </div>
      {controls}
    </div>
  </div>
</section>
{script}'''
    catalog = listing_content("index.html", rows, mode, integrated=True, has_showcase=bool(highlights))
    content = f'''{showcase}
{catalog}
<section class="home-support" id="soporte" aria-labelledby="como-comprar"><div class="wrap home-support-inner">
  <div>
    <h2 id="como-comprar">Cómo comprar</h2>
    <p>Abre la ficha, elige una opción e indica la cantidad. Con «Comprar ahora» o «Consultar» puedes preparar un borrador local.</p>
    <h3>Entrega y soporte</h3>
    <p>Revisa las condiciones de la ficha y confirma el canal, los plazos y la asistencia. Evita compartir archivos, claves o contraseñas en el primer mensaje.</p>
  </div>
  <div class="details-info">
    <h2>Preguntas frecuentes</h2>
    <details><summary>¿Las licencias incluyen un CD?</summary><p>Se muestran licencias digitales. No incluyen CD. Las cajas son ilustrativas.</p></details>
    <details><summary>¿Qué pasa al preparar un borrador?</summary><p>Puedes revisar y editar el mensaje en la ficha. El borrador se queda en la página.</p></details>
    <details><summary>¿En qué moneda están los precios?</summary><p>Los precios de referencia se muestran en dólares estadounidenses (USD).</p></details>
  </div>
</div></section>'''
    return page("index.html", "Inicio", content, mode, search_index("index.html", rows, mode), home=True)


def caption(row, review_unit=True):
    label = row["variant_label"]
    devices = row.get("devices_per_unit")
    term = row.get("term_label")
    if devices and "dispositivo" not in label:
        label += f" · {devices} " + ("dispositivo" if devices == 1 else "dispositivos")
    if term and term not in label:
        label += f" · {term}"
    if review_unit and row["unit_label"] == "documento":
        label += " · 1 documento"
    return label


def offer_type(row):
    if row["product_id"] in ("plan", "ccleaner-pro"):
        return "Plan anual"
    return {"plan": "Plan", "licencia": "Licencia digital", "documento": "Revisión por documento"}[row["unit_label"]]


def detail_link(path, variants):
    target = relative(path, variants[0]["path"])
    return target + ("?" + urlencode({"variante": variants[0]["variant_slug"]}) if len(variants) == 1 else "")


def starting_price(product):
    amounts = [row["unit_price_minor"] for row in product
               if type(row["unit_price_minor"]) is int and row["unit_price_minor"] > 0]
    return min(amounts, default=None)


def product_mode(product):
    row = product[0]
    devices = [item["devices_per_unit"] for item in product]
    if len(product) > 1 and all(devices) and len({item["term_label"] for item in product}) == 1:
        duration = f' · {row["term_label"]}' if row["term_label"] else ""
        return f'{" o ".join(map(str, devices))} dispositivos{duration}'
    labels = [caption(item, review_unit=False).replace("Activación telefónica", "Telefónica") for item in product]
    return " · ".join(labels) + (" · por documento" if row["offer_type"] == "review" else "")


def featured_item(product):
    row = product[0]
    key = row["product_id"]
    width, height = ART_SIZE.get(key, (920, 920))
    amount = starting_price(product)
    return {
        "id": key, "title": row["product_name"], "mode": offer_type(row),
        "price": money(amount) if amount is not None else "", "starting": len(product) > 1,
        "description": FEATURED.get(key, product_mode(product)),
        "accent": PRODUCT_ACCENTS[key], "href": detail_link("index.html", product),
        "image": f"media/{key}.webp", "width": width, "height": height,
        "compactImage": f"media/destacados/{key}.webp" if key in FEATURED else f"media/{key}.webp",
    }


def card(path, product, mode, heading="h2", lazy=False, hidden=False, integrated=False):
    row = product[0]
    demo = mode == "demo"
    amount = starting_price(product)
    price_prefix = '<span>Desde</span>' if len(product) > 1 and amount is not None else ""
    price = f'<strong>{money(amount)}</strong>' if amount is not None else '<span>Consultar precio</span>'
    action = "Ver ejemplo ficticio" if demo else "Ver opciones" if len(product) > 1 else "Ver detalle"
    art = (
        f'<div class="card-art demo-art {row["product_id"]}" aria-hidden="true"></div>'
        if demo else f'<div class="card-art product-art">{image(path, row["product_id"], lazy, integrated)}</div>'
    )
    name = escape(row["product_name"])
    digital_note = '\n        <p class="card-mode">Licencia digital. No incluye CD.</p>' if integrated and row["unit_label"] == "licencia" else ""
    favorite = "" if demo else (
        f'<button type="button" class="favorite-button" data-favorite hidden aria-pressed="false" '
        f'aria-label="Guardar {name} en favoritos">{HEART}</button>'
    )
    return f'''<article class="product-card" data-product="{row["product_id"]}" data-price="{amount if amount is not None else ''}" {product_theme(row)}{' hidden' if hidden else ''}>
    <a class="card-link" data-detail href="{escape(detail_link(path, product))}" aria-label="{action}: {name}">
      {art}
      <div class="card-content">
        <{heading}>{name}</{heading}>
        <p class="card-mode">{escape(product_mode(product))}</p>{digital_note}
        <div class="variant-prices"><p class="card-price">{price_prefix}{price}</p><span class="more" aria-hidden="true">→</span></div>
      </div>
    </a>
    {favorite}
  </article>'''


def search_index(path, rows, mode):
    if mode == "demo":
        return None
    return [
        {
            "id": row["product_id"], "name": row["product_name"], "label": row["variant_label"],
            "caption": caption(row), "slug": row["variant_slug"],
            "category": row["category"], "family": CATEGORIES[row["category"]],
            "url": relative(path, row["path"]),
        }
        for row in rows
    ]


def listing_content(path, rows, mode, family=None, *, integrated=False, has_showcase=False):
    demo = mode == "demo"
    title = "Explora el catálogo" if integrated else "Demostración" if demo else CATEGORIES[family] if family else "Catálogo"
    description = "<p>Contenido ilustrativo con datos ficticios.</p>" if demo else ""
    products = groups(rows)
    if integrated:
        featured = featured_products(products)
        rest = [product for product in products if product not in featured]
        products = featured + sorted(rest, key=lambda product: list(CATEGORIES).index(product[0]["category"]))
    prioritized = {
        product[0]["product_id"]
        for product in [product for product in products if not family or product[0]["category"] == family][:3]
    }
    cards = "\n".join(
        card(path, product, mode, heading="h3" if integrated else "h2",
             lazy=integrated or product[0]["product_id"] not in prioritized,
             hidden=bool(family and product[0]["category"] != family), integrated=integrated)
        for product in products
    )
    filters = ""
    if demo:
        filters = f'<a class="crumb" href="{relative(path, "index.html")}">← Volver al inicio</a>'
    else:
        all_url = "#catalogo" if integrated else relative(path, CATALOG)
        selected = ' aria-current="page"' if not family else ''
        counts = Counter(product[0]["category"] for product in products)
        count_label = lambda size: f' <span data-category-count>{size}</span>' if integrated else ""
        all_label = "Todo" if integrated else "Todo el catálogo"
        links = [f'<a data-category="" href="{all_url}"{selected}>{all_label}{count_label(len(products))}</a>']
        for key, label in CATEGORIES.items():
            if counts[key]:
                href = relative(path, f"catalogo/{key}/index.html")
                selected = ' aria-current="page"' if key == family else ''
                links.append(f'<a data-category="{key}" href="{href}"{selected}>{label}{count_label(counts[key])}</a>')
        tabs = f'<nav class="filters" aria-label="Categorías">{"".join(links)}</nav>'
        order_label = "Ordenar por" if integrated else "Ordenar"
        controls = f'''<div class="catalog-controls" hidden>
      <label class="sort-control">{order_label} <select name="orden">
        <option value="">Destacados</option><option value="az">Nombre A–Z</option>
        <option value="asc">Menor precio</option><option value="desc">Mayor precio</option>
      </select></label>
      {"" if integrated else f'<button type="button" class="favorites-filter" aria-pressed="false">{HEART} Favoritos</button>'}
    </div>'''
        results = f'<p data-results role="status">{len(products)} resultados</p>' if integrated else '<p data-results role="status" hidden></p>'
        filters = f'''<div class="filter-bar">{tabs}{"" if integrated else controls}</div>
    <div class="listing-state" data-listing data-family="{family or ""}">
      {"" if integrated else results}
      <div class="listing-actions" hidden><button type="button" class="more" data-edit>Editar búsqueda</button>
        <a class="more" data-clear href="{all_url}">Limpiar búsqueda</a></div>
      {'<p><a class="more" data-reset-catalog href="#catalogo" hidden>Limpiar filtros</a></p>' if integrated else ""}
      <p class="favorites-empty" hidden><span data-favorites-empty></span> <a class="more" data-reset-favorites href="{all_url}">Volver al catálogo</a></p>
    </div>
    <noscript><p>El catálogo puede recorrerse por categorías. Activa JavaScript para aplicar una búsqueda.</p></noscript>'''
    if integrated:
        heading = "h2" if has_showcase else "h1"
        return f'''<section class="wrap listing home-catalog" id="catalogo" aria-labelledby="catalogo-titulo" tabindex="-1">
    <div class="home-catalog-title">
      <div><{heading} id="catalogo-titulo">{title}</{heading}>{results}</div>
      {controls}
    </div>
    {filters}
    <div class="product-grid">{cards}</div>
  </section>'''
    return f'''<section class="wrap listing">
    {filters if demo else ""}
    <div class="intro"><h1>{title}</h1>{description}</div>
    {filters if not demo else ""}
    <div class="product-grid">{cards}</div>
  </section>'''


def listing(path, rows, mode, family=None):
    title = "Demostración" if mode == "demo" else CATEGORIES[family] if family else "Catálogo"
    content = listing_content(path, rows, mode, family)
    return page(path, title, content, mode, search_index(path, rows, mode))


def blocked(path, review, mode, rows):
    title = "Servicio no disponible" if review else "Producto no disponible"
    text = "Las revisiones por documento no están habilitadas. No envíes archivos." if review else (
        "Las ofertas todavía no están disponibles."
    )
    back = relative(path, DEMO if mode == "demo" else CATALOG)
    action = "Ver demostración" if mode == "demo" else "Volver al catálogo"
    content = f'''<section class="wrap unavailable">
      <h1>{title}</h1><p>{text}</p><a class="cta" href="{back}">{action}</a>
    </section>'''
    return page(path, title, content, mode, search_index(path, rows, mode))


def detail(path, registered, rows, mode):
    demo = mode == "demo"
    row = registered[0]
    review = row["offer_type"] == "review"
    active = [v for v in registered if visible(v, mode)]
    if not active:
        return blocked(path, review, mode, rows)
    family = row["category"]
    back = relative(path, DEMO if demo else f"catalogo/{family}/index.html")
    back_label = "Volver a la demostración" if demo else f"Volver a {CATEGORIES[family]}"
    radios = "\n".join(f'''<label class="variant-choice">
        <input type="radio" name="variant" value="{variant["variant_slug"]}" disabled>
        <span>{escape(caption(variant))}</span><strong>{money(variant["unit_price_minor"])}</strong>
      </label>''' for variant in active)
    legend = "Elige tu plan" if row["unit_label"] == "plan" else "Elige una opción"
    art = (
        f'<div class="detail-art demo-art {row["product_id"]}" aria-hidden="true"></div>'
        if demo else f'<div class="detail-art product-art">{image(path, row["product_id"])}</div>'
    )
    subtitle = '<p class="muted">Contenido ilustrativo con datos ficticios.</p>' if demo else ""
    if not demo and row["unit_label"] == "licencia":
        subtitle = '<p class="muted">La caja de la imagen es ilustrativa.</p>'
    actions, draft = "", ""
    if not demo:
        actions = f'''<div class="purchase-slot" hidden>
        <div class="purchase-bar">
          <p class="dock-total" aria-hidden="true">Total de referencia <strong data-dock-total></strong></p>
          <div class="purchase-buttons" aria-describedby="pedido-aviso{' privacidad-aviso' if review else ''}">
            <button type="button" class="cta" data-intent="buy" disabled>Comprar ahora</button>
            <button type="button" class="cta secondary" data-intent="ask" disabled>{WHATSAPP} Consultar</button>
          </div>
          <p class="muted" id="pedido-aviso">Coordinamos el pedido por WhatsApp. No se realiza ningún cobro aquí.</p>
          {'<p class="dock-privacy muted" aria-hidden="true">Confirma la privacidad antes de compartir tu archivo.</p>' if review else ''}
        </div>
      </div>'''
        draft = '''<dialog class="draft" aria-labelledby="draft-title" aria-describedby="draft-note">
          <div class="draft-head"><h2 id="draft-title">Borrador local</h2>
            <button type="button" class="draft-close" aria-label="Cerrar borrador" data-close-draft>×</button>
          </div>
          <p class="muted" id="draft-note">Tu borrador se queda en esta página. Comparte únicamente la información necesaria.</p>
          <label for="draft-text">Mensaje editable</label>
          <textarea id="draft-text" rows="5" spellcheck="false"></textarea>
        </dialog>'''
    restriction = ""
    if review:
        restriction = '<p class="restriction" id="privacidad-aviso"><strong>Privacidad.</strong> Confirma el tratamiento de tu archivo antes de pagar. Evita adjuntar documentos o claves en el primer mensaje.</p>'
        scope = "Una unidad corresponde a un documento. Este ejemplo usa contenido ficticio." if demo else (
            f"Una unidad corresponde a un documento. El informe incluye {row['variant_label'].replace('Similitud', 'similitud', 1)}."
        )
        blocks = [
            ("Alcance del informe", scope),
            ("Entrega y formatos", "Confirma el plazo, el formato y el canal de entrega antes de continuar."),
            ("Privacidad de los documentos", "Consulta cómo se indexará, conservará y eliminará el archivo antes de compartirlo."),
        ]
        if demo:
            blocks.insert(2, ("Ejemplo de interpretación", "La frase «El huerto recibe luz por la mañana» coincide con una fuente de muestra. Revisa la cita y su contexto antes de interpretar la coincidencia."))
    else:
        conditions = "Derecho de uso, cobertura, vigencia y cambios de equipo por verificar según la opción."
        if row["category"] == "windows" and {"oem", "retail"} <= {option["variant_slug"] for option in registered}:
            conditions = "OEM y Retail identifican las modalidades mostradas. Confirma las condiciones de activación, reinstalación y transferencia para la opción elegida."
        blocks = [
            ("Compatibilidad y activación", "Plataformas, requisitos y método de activación por confirmar."),
            ("Condiciones de licencia", conditions),
            ("Entrega y respaldo", "Canal, plazos de entrega y alcance de la asistencia por confirmar."),
            ("Vendedor y condiciones", "Confirma el vendedor y las condiciones aplicables antes de pagar." if not demo else
             "La ficha ilustra cómo se presentan las condiciones y el precio de referencia."),
        ]
    info = "\n".join(f"<details><summary>{name}</summary><p>{text}</p></details>" for name, text in blocks)
    quantity = ""
    if not demo and any(variant["max_quantity"] > 1 for variant in active):
        quantity = '''<div class="quantity" hidden>
          <label for="quantity">Cantidad</label>
          <div class="stepper">
            <button type="button" data-step="-1" aria-label="Disminuir cantidad" disabled>−</button>
            <input id="quantity" type="number" inputmode="numeric" min="1" step="1" value="1" disabled aria-describedby="quantity-error">
            <button type="button" data-step="1" aria-label="Aumentar cantidad" disabled>+</button>
          </div>
        </div><p class="field-error" id="quantity-error" hidden></p>'''
    content = f'''<article class="wrap detail-page" {product_theme(row)}>
    <a class="crumb" data-back href="{back}">← {back_label}</a>
    <div class="detail">
      <div class="detail-heading"><p class="type-label">{offer_type(row)}</p>
        <h1>{escape(row["product_name"])}</h1>{subtitle}
      </div>
      {art}
      <div class="detail-options">
        <fieldset class="variant-picker"><legend>{legend}</legend>{radios}</fieldset>
        {quantity}
        <div class="total" role="status" aria-atomic="true">
          <p data-selection><span data-selection-icon aria-hidden="true"></span><span data-selection-label>No pudimos validar esta opción.</span></p>
          <p class="muted" data-breakdown hidden></p>
          <p data-total-row hidden>Total de referencia <strong data-total></strong></p>
        </div>
        {restriction}
        {actions}
      </div>
    </div>
    <section class="details-info" aria-labelledby="detalles-titulo">
      <h2 id="detalles-titulo">Detalles y condiciones</h2>
      {info}
    </section>
    {draft}
  </article>'''
    config = {"revision": REVISION, "mode": mode, "registered": len(registered), "variants": active}
    if not demo:
        config["channel"] = PREVIEW_CHANNEL
    return page(path, row["product_name"], content, mode, search_index(path, rows, mode), config)


def generate(destination, mode="demo", fixture_case=None):
    reference = load_reference()
    records = [simulate(row) for row in (DEMO_ROWS if mode == "demo" else reference)]
    if fixture_case == "retail-bloqueada":
        for row in records:
            if row.get("audit_ref") == "V09":
                row["offer_status"] = "blocked"
    if fixture_case == "privacidad-pendiente":
        for row in records:
            if row.get("audit_ref") == "V28":
                row["evidence"]["indexing"] = False
    active = [row for row in records if visible(row, mode)]
    outputs = {"index.html": home_page(active, mode)}
    if mode == "demo":
        outputs[DEMO] = listing(DEMO, active, mode)
        for family in CATEGORIES:
            path = f"catalogo/{family}/index.html"
            outputs[path] = blocked(path, family == "similitud-ia", mode, active)
        outputs[CATALOG] = blocked(CATALOG, False, mode, active)
        for product in groups(reference):
            path = product[0]["path"]
            outputs[path] = blocked(path, product[0]["offer_type"] == "review", mode, active)
    else:
        outputs[CATALOG] = listing(CATALOG, active, mode)
        for family in CATEGORIES:
            path = f"catalogo/{family}/index.html"
            outputs[path] = (
                listing(path, active, mode, family)
                if any(row["category"] == family for row in active)
                else blocked(path, family == "similitud-ia", mode, active)
            )
    for product in groups(records):
        path = product[0]["path"]
        outputs[path] = detail(path, product, active, mode)
    for path, markup in outputs.items():
        file = destination / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text("\n".join(line.rstrip() for line in markup.splitlines()) + "\n",
                        encoding="utf-8", newline="\n")


if __name__ == "__main__":
    generate(ROOT)
