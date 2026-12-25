"""Recover reference data from the tracked base without carrying over links."""
import json
import re
import subprocess
from decimal import Decimal
from pathlib import Path

BASE = "c51fedb2151a200f7b65b07518e6d2e1cb3e3bbc"
FAMILIES = {
    "windows": [
        ("windows-11-enterprise", "enterprise"), ("windows-10-ltsc", "ltsc-2021"),
        ("windows-11-home", "oem retail"), ("windows-10-home", "oem"),
        ("windows-10-pro", "oem retail"), ("windows-11-pro", "oem retail"),
    ],
    "office": [
        ("project-2019", "digital"), ("project-2021", "digital"),
        ("visio-2019", "digital"), ("visio-2021", "digital"),
        ("office-2024", "telefonica retail"), ("office-2021", "telefonica retail"),
        ("office-2019", "telefonica retail"), ("office-2016", "telefonica retail"),
        ("office-2013", "retail"),
    ],
    "seguridad-vpn": [
        ("ccleaner-pro", "1d-1a 3d-1a"), ("avast-ultimate", "antivirus-vpn"),
        ("avast-secureline", "anual bienal"),
    ],
    "similitud-ia": [
        ("turnitin", "similitud-ia"), ("drillbit", "similitud-ia"),
        ("ithenticate", "similitud"),
    ],
}


def inventory():
    audit = 0
    for family, products in FAMILIES.items():
        for product, keys in products:
            path = f"catalogo/{family}/{product}/index.html"
            html = subprocess.check_output(["git", "show", f"{BASE}:{path}"], encoding="utf-8")
            name = re.search(r"<h1>([^<]+)", html)[1]
            review = family == "similitud-ia"
            unit = "documento" if review else "plan" if family == "seguridad-vpn" else "licencia"
            if review:
                price = re.search(r"<strong>([\d,]+) USD</strong>", html)[1]
                variants = [("Similitud + IA" if keys == "similitud-ia" else "Similitud", price)]
            else:
                variants = re.findall(
                    r'<strong>([^<]+)</strong>[^\n]*\n?\s*<[^>]+class="edition-price"[^>]*>\s*<b>([\d,]+)</b>',
                    html,
                )
            for key, (label, price) in zip(keys.split(), variants, strict=True):
                audit += 1
                devices = re.search(r"(\d+) dispositivo", label)
                term = re.search(r"\d+ años?", label)
                yield {
                    "audit_ref": f"V{audit:02d}", "product_id": product,
                    "variant_id": f"{product}.{key}", "variant_slug": key,
                    "product_name": name, "variant_label": label, "category": family,
                    "path": path, "offer_type": "review" if review else "license",
                    "unit_label": unit, "devices_per_unit": int(devices[1]) if devices else None,
                    "term_label": term[0] if term else None, "currency": "USD",
                    "unit_price_minor": int(Decimal(price.replace(",", ".")) * 100),
                    "offer_status": "pending", "availability": None, "compatibility": None,
                }
    assert audit == 30


if __name__ == "__main__":
    Path(__file__).with_name("referencias.json").write_text(
        json.dumps(list(inventory()), ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
