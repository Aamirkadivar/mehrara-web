import json
import os
import shutil
import sys
from pathlib import Path

BALLET_ROOT = Path(r"f:\ballet_proj\android\app\src\main")
CONTEM_ROOT = Path(r"f:\MehrAra_Encyclopedia\Contemporary App\mehrara-android\app\src\main")
WEB_ROOT = Path(__file__).resolve().parent.parent

DATA_DIR = WEB_ROOT / "src" / "data"
PUBLIC_DIR = WEB_ROOT / "public"
BALLET_MEDIA_OUT = PUBLIC_DIR / "media" / "ballet"
CONTEM_MEDIA_OUT = PUBLIC_DIR / "media" / "contemporary"
FONTS_OUT = PUBLIC_DIR / "fonts"


def clean_dir(d: Path) -> None:
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True, exist_ok=True)


def extract_strings(val) -> list[str]:
    if isinstance(val, str):
        return [val] if val else []
    if isinstance(val, list):
        return [x for x in val if isinstance(x, str) and x]
    return []


def extract_ballet():
    en_dir = BALLET_ROOT / "assets" / "content"
    fa_dir = BALLET_ROOT / "assets" / "content-fa"

    cat_en = json.loads((en_dir / "catalog.json").read_text(encoding="utf-8"))
    cat_fa = json.loads((fa_dir / "catalog.json").read_text(encoding="utf-8"))
    man_en = json.loads((en_dir / "manifest.json").read_text(encoding="utf-8"))

    # Strict FREE filter
    free_en_summaries = [e for e in cat_en["entries"] if not e["access"]["locked"] and e["access"]["level"] == "FREE"]
    free_fa_summaries = {e["id"]: e for e in cat_fa["entries"] if not e["access"]["locked"] and e["access"]["level"] == "FREE"}
    paid_ids = {e["id"] for e in cat_en["entries"] if e["access"]["locked"] or e["access"]["level"] != "FREE"}
    free_ids = {e["id"] for e in free_en_summaries}

    assert len(free_ids) == 74, f"Expected 74 free ballet entries, got {len(free_ids)}"
    assert free_ids == set(free_fa_summaries.keys()), "EN and FA free IDs mismatch"
    assert free_ids.isdisjoint(paid_ids), "Overlap between free and paid ballet IDs"

    # Copy ONLY FREE media files (verified against manifest)
    clean_dir(BALLET_MEDIA_OUT)
    copied_media = set()
    for m in man_en["media"]:
        assert m["level"] == "FREE", f"Non-free media in manifest: {m}"
        asset_id = m["asset_id"]
        src = en_dir / "media" / asset_id / f"{m['rendition']}.webp"
        assert src.is_file(), f"Missing ballet media: {src}"
        dst = BALLET_MEDIA_OUT / f"{asset_id}.webp"
        shutil.copy2(src, dst)
        copied_media.add(asset_id)

    def resolve_image(images_list):
        if not images_list:
            return None
        ordered = sorted(images_list, key=lambda x: 0 if x.get("rendition") == "w800" else 1)
        for img in ordered:
            url = img.get("url", "")
            asset_id = url.removeprefix("/api/v2/media/").split("/")[0]
            if asset_id in copied_media:
                return {
                    "src": f"/media/ballet/{asset_id}.webp",
                    "width": img.get("width", 800),
                    "height": img.get("height", 500),
                }
        return None

    def normalize_names(names_dict):
        out = []
        for code in ["fr", "fa", "en", "it", "da", "es", "de"]:
            vals = extract_strings(names_dict.get(code))
            if vals:
                out.append({"lang": code, "values": vals})
        ru = extract_strings(names_dict.get("ru"))
        tr = extract_strings(names_dict.get("ru_translit"))
        if ru:
            merged = [f"{n} ({tr[i]})" if i < len(tr) else n for i, n in enumerate(ru)]
            out.append({"lang": "ru", "values": merged})
        return out

    def extract_locale_detail(detail_path: Path, lang: str):
        raw = json.loads(detail_path.read_text(encoding="utf-8"))
        e = raw["entry"]
        i18n = raw.get("i18n") or {}

        def is_fb(path: str) -> bool:
            return (i18n.get(path) or {}).get("status") == "en-fallback"

        def map_line(p):
            c = p["claim"]
            return {
                "text": c["text"],
                "evidenceMark": c.get("evidence_mark") or "",
                "citation": c.get("citation_text") or "",
                "fallback": is_fb(f"placements.{p['ordinal']}.claim.text"),
            }

        placements = raw.get("placements") or []

        def section(name: str):
            return [map_line(p) for p in placements if p.get("section") == name]

        variant_lines = {}
        for p in placements:
            if p.get("section") == "variant":
                variant_lines.setdefault(p.get("variant_id"), []).append(map_line(p))

        variants = []
        for idx, v in enumerate(raw.get("variants") or []):
            lines = variant_lines.get(v["id"], [])
            if not lines:
                continue
            variants.append({
                "scopeName": v["scope"]["name"],
                "scopeKind": v["scope"]["kind"],
                "form": v.get("form") or "",
                "nameInScope": v.get("name_in_scope") or "",
                "historical": bool(v.get("historical")),
                "lines": lines,
            })

        figures = []
        for idx, f in enumerate(raw.get("figures") or []):
            img = resolve_image(f.get("images") or [])
            if not img:
                continue
            figures.append({
                "number": f.get("figure_number", idx + 1),
                "label": f.get("label") or "",
                "caption": f.get("caption") or "",
                "technicalNote": f.get("technical_note") or "",
                "schoolNote": f.get("school_note") or "",
                "scopeName": (f.get("scope") or {}).get("name") or "",
                "footnote": f.get("footnote") or "",
                "image": img,
            })

        # Strictly strip any relation pointing to a paid/locked entry
        seen_rel = set()
        related = []
        for r in raw.get("relations") or []:
            rel_entry = r.get("entry") or {}
            rid = rel_entry.get("id")
            if not rid or rid not in free_ids or rid in seen_rel:
                continue
            seen_rel.add(rid)
            related.append({
                "id": rid,
                "name": rel_entry.get("display_name") or "",
                "categoryName": (rel_entry.get("category") or {}).get("name") or "",
                "type": r.get("type") or "",
            })

        names_dict = e.get("names") or {}
        if lang == "en":
            en_names = extract_strings(names_dict.get("en"))
            gloss = next((n for n in en_names if n.lower() != (e.get("display_name") or "").lower()), "")
        else:
            gloss = (extract_strings(names_dict.get("fa")) or [""])[0]

        return {
            "name": e.get("display_name") or "",
            "canonicalName": e.get("canonical_name") or "",
            "gloss": gloss,
            "categoryName": (e.get("category") or {}).get("name") or "",
            "subcategory": e.get("subcategory") or "",
            "layerName": (e.get("knowledge_layer") or {}).get("name") or "",
            "layerBasis": raw.get("layer_basis") or "",
            "shortDefinition": e.get("definition") or "",
            "names": normalize_names(names_dict),
            "definition": section("definition"),
            "execution": section("execution"),
            "teaching": section("teaching"),
            "schoolSummary": section("variant_summary"),
            "variants": variants,
            "historical": section("historical"),
            "figures": figures,
            "related": related,
            "bookMarkdown": raw.get("book_markdown") or "",
        }

    # Build categories (ONLY categories with > 0 free entries!)
    fa_cats = {c["id"]: c for c in cat_fa["categories"]}
    categories = []
    for c in cat_en["categories"]:
        if c.get("free_entries", 0) <= 0:
            continue
        cid = c["id"]
        free_in_cat = [e for e in free_en_summaries if (e.get("category") or {}).get("id") == cid]
        categories.append({
            "id": cid,
            "name": {
                "en": c["name"],
                "fa": fa_cats[cid]["name"],
            },
            "count": len(free_in_cat),
        })

    # Build entries in book_order
    entries = []
    for s in sorted(free_en_summaries, key=lambda x: x.get("book_order", 9999)):
        eid = s["id"]
        thumb = resolve_image(s.get("thumbnail") or [])
        en_detail = extract_locale_detail(en_dir / "entries" / f"{eid}.json", "en")
        fa_detail = extract_locale_detail(fa_dir / "entries" / f"{eid}.json", "fa")

        # Collect all search tokens across both languages
        search_terms = set()
        for loc_d in (en_detail, fa_detail):
            if loc_d["name"]:
                search_terms.add(loc_d["name"])
            if loc_d["canonicalName"]:
                search_terms.add(loc_d["canonicalName"])
            if loc_d["gloss"]:
                search_terms.add(loc_d["gloss"])
            for nl in loc_d["names"]:
                for v in nl["values"]:
                    search_terms.add(v)

        entries.append({
            "id": eid,
            "bookOrder": s.get("book_order", 0),
            "categoryId": (s.get("category") or {}).get("id") or "",
            "figureCount": len(en_detail["figures"]),
            "variantCount": len(en_detail["variants"]),
            "thumbnail": thumb,
            "searchTerms": sorted(search_terms),
            "en": en_detail,
            "fa": fa_detail,
        })

    ballet_data = {
        "releaseId": man_en["release_id"],
        "categories": categories,
        "entries": entries,
    }

    # Verify ZERO paid IDs appear as entry IDs or relation targets
    dumped = json.dumps(ballet_data, ensure_ascii=False)
    for e in ballet_data["entries"]:
        assert e["id"] not in paid_ids
        for loc in ("en", "fa"):
            for r in e[loc]["related"]:
                assert r["id"] not in paid_ids, f"Leaked paid relation {r['id']}"

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    (DATA_DIR / "ballet.json").write_text(dumped, encoding="utf-8")
    print(f"[Ballet] Extracted {len(entries)} FREE entries, {len(categories)} categories, {len(copied_media)} FREE WebP plates.")
    return ballet_data


def extract_contemporary():
    c_assets = CONTEM_ROOT / "assets"
    lib_raw = json.loads((c_assets / "library.json").read_text(encoding="utf-8"))
    dic_raw = json.loads((c_assets / "dictionary.json").read_text(encoding="utf-8"))

    free_entries_raw = [e for e in lib_raw["entries"] if e.get("access", "FREE") == "FREE"]
    free_ids = {e["id"] for e in free_entries_raw}
    paid_ids = {e["id"] for e in lib_raw["entries"] if e.get("access", "FREE") != "FREE"}

    assert len(free_ids) == 59, f"Expected 59 free contemporary entries, got {len(free_ids)}"
    assert len(paid_ids) == 26, f"Expected 26 paid contemporary entries, got {len(paid_ids)}"

    def clean_blocks(blocks):
        out = []
        for b in blocks or []:
            parts = []
            for p in b.get("parts") or []:
                link = p.get("link") or ""
                if link.startswith("#/entry/"):
                    target = link[len("#/entry/"):]
                    if target not in free_ids:
                        link = ""  # Strip link to paid entry while preserving prose verbatim
                part_obj = {"text": p["text"]}
                if p.get("bold"):
                    part_obj["bold"] = True
                if p.get("italic"):
                    part_obj["italic"] = True
                if link:
                    part_obj["link"] = link
                parts.append(part_obj)
            block_obj = {"kind": b["kind"], "parts": parts}
            if b.get("id"):
                block_obj["id"] = b["id"]
            out.append(block_obj)
        return out

    cleaned_entries = []
    for e in free_entries_raw:
        # Verify entry has actual text
        assert e["locales"]["fa"].get("blocks") or e["locales"]["en"].get("blocks"), f"Empty free entry {e['id']}"
        cleaned_entries.append({
            "id": e["id"],
            "kind": e["kind"],
            "related": [rid for rid in (e.get("related") or []) if rid in free_ids],
            "fa": {
                "title": e["locales"]["fa"]["title"],
                "shortTitle": e["locales"]["fa"]["shortTitle"],
                "description": e["locales"]["fa"]["description"],
                "minutes": e["locales"]["fa"]["minutes"],
                "blocks": clean_blocks(e["locales"]["fa"].get("blocks")),
            },
            "en": {
                "title": e["locales"]["en"]["title"],
                "shortTitle": e["locales"]["en"]["shortTitle"],
                "description": e["locales"]["en"]["description"],
                "minutes": e["locales"]["en"]["minutes"],
                "blocks": clean_blocks(e["locales"]["en"].get("blocks")),
            },
        })

    cleaned_routes = []
    for r in lib_raw.get("routes") or []:
        filtered = [eid for eid in r["entries"] if eid in free_ids]
        if filtered:
            cleaned_routes.append({
                "id": r["id"],
                "icon": r["icon"],
                "entries": filtered,
                "fa": r["fa"],
                "en": r["en"],
            })

    cleaned_glossary = [g for g in (lib_raw.get("glossary") or []) if g["id"] in free_ids]
    assert len(cleaned_glossary) == 35

    library_out = {
        "entries": cleaned_entries,
        "routes": cleaned_routes,
        "glossary": cleaned_glossary,
    }
    lib_json = json.dumps(library_out, ensure_ascii=False)
    for pid in paid_ids:
        assert f'"{pid}"' not in lib_json, f"Leaked paid ID {pid} in contemporary-library.json"
        assert f"#/entry/{pid}" not in lib_json, f"Leaked paid link {pid} in contemporary-library.json"
    (DATA_DIR / "contemporary-library.json").write_text(lib_json, encoding="utf-8")

    # Copy all 138 FREE movement dictionary WebP illustrations
    clean_dir(CONTEM_MEDIA_OUT)
    dict_img_src = c_assets / "dictionary"
    copied_imgs = 0
    for f in dict_img_src.iterdir():
        if f.is_file() and f.suffix == ".webp":
            shutil.copy2(f, CONTEM_MEDIA_OUT / f.name)
            copied_imgs += 1

    # Rewrite image paths in dictionary.json to /media/contemporary/<name>
    dic_entries = []
    for e in dic_raw["entries"]:
        img_raw = e.get("image") or ""
        img_base = img_raw.removeprefix("dictionary/") if img_raw else ""
        if img_base:
            assert (CONTEM_MEDIA_OUT / f"{img_base}.webp").is_file(), f"Missing full plate: {img_base}"
            assert (CONTEM_MEDIA_OUT / f"{img_base}.thumb.webp").is_file(), f"Missing thumb plate: {img_base}"
        dic_entries.append({
            "id": e["id"],
            "part": e["part"],
            "number": e.get("number", 0),
            "image": f"/media/contemporary/{img_base}.webp" if img_base else "",
            "thumb": f"/media/contemporary/{img_base}.thumb.webp" if img_base else "",
            "seeEntry": e.get("seeEntry") or "",
            "fa": e["fa"],
            "en": e["en"],
        })

    dict_out = {
        "parts": dic_raw["parts"],
        "entries": dic_entries,
    }
    (DATA_DIR / "contemporary-dictionary.json").write_text(json.dumps(dict_out, ensure_ascii=False), encoding="utf-8")
    print(
        f"[Contemporary] Extracted {len(cleaned_entries)} FREE encyclopedia entries, "
        f"{len(cleaned_routes)} routes, {len(cleaned_glossary)} glossary items, "
        f"{len(dic_entries)} FREE movement dictionary entries, {copied_imgs} WebP images."
    )
    return library_out, dict_out


def copy_fonts():
    clean_dir(FONTS_OUT)
    ballet_fonts = BALLET_ROOT / "res" / "font"
    contem_fonts = CONTEM_ROOT / "res" / "font"
    needed = [
        (ballet_fonts / "source_serif.ttf", "source_serif.ttf"),
        (ballet_fonts / "instrument_sans_regular.ttf", "instrument_sans_regular.ttf"),
        (ballet_fonts / "instrument_sans_medium.ttf", "instrument_sans_medium.ttf"),
        (ballet_fonts / "instrument_sans_semibold.ttf", "instrument_sans_semibold.ttf"),
        (ballet_fonts / "vazirmatn_regular.ttf", "vazirmatn_regular.ttf"),
        (ballet_fonts / "vazirmatn_medium.ttf", "vazirmatn_medium.ttf"),
        (ballet_fonts / "vazirmatn_semibold.ttf", "vazirmatn_semibold.ttf"),
        (contem_fonts / "vazirmatn_bold.ttf", "vazirmatn_bold.ttf"),
    ]
    for src, dst_name in needed:
        assert src.is_file(), f"Missing font: {src}"
        shutil.copy2(src, FONTS_OUT / dst_name)
    print(f"[Fonts] Copied {len(needed)} self-hosted font files.")


def write_sitemaps(ballet_data, contem_lib, contem_dic):
    domain = os.environ.get("MEHRARA_DOMAIN", "mehrara.dance")

    ballet_urls = [
        f"https://balet.{domain}/",
        f"https://balet.{domain}/explore",
        f"https://balet.{domain}/saved",
    ]
    for c in ballet_data["categories"]:
        ballet_urls.append(f"https://balet.{domain}/category/{c['id']}")
    for e in ballet_data["entries"]:
        ballet_urls.append(f"https://balet.{domain}/entry/{e['id']}")

    contem_urls = [
        f"https://contem.{domain}/",
        f"https://contem.{domain}/explore",
        f"https://contem.{domain}/dictionary",
        f"https://contem.{domain}/paths",
        f"https://contem.{domain}/saved",
        f"https://contem.{domain}/about",
    ]
    for r in contem_lib["routes"]:
        contem_urls.append(f"https://contem.{domain}/path/{r['id']}")
    for e in contem_lib["entries"]:
        contem_urls.append(f"https://contem.{domain}/entry/{e['id']}")
    for m in contem_dic["entries"]:
        contem_urls.append(f"https://contem.{domain}/movement/{m['id']}")

    def build_xml(urls):
        lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ]
        for u in urls:
            lines.append(f"  <url><loc>{u}</loc></url>")
        lines.append("</urlset>")
        return "\n".join(lines) + "\n"

    (PUBLIC_DIR / "sitemap-balet.xml").write_text(build_xml(ballet_urls), encoding="utf-8")
    (PUBLIC_DIR / "sitemap-contem.xml").write_text(build_xml(contem_urls), encoding="utf-8")
    print(f"[Sitemaps] Generated sitemap-balet.xml ({len(ballet_urls)} URLs) & sitemap-contem.xml ({len(contem_urls)} URLs).")


if __name__ == "__main__":
    b = extract_ballet()
    cl, cd = extract_contemporary()
    copy_fonts()
    write_sitemaps(b, cl, cd)
    print("Extraction complete with ZERO paid leaks verified.")
