import json
from pathlib import Path

WEB_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = WEB_ROOT / "src" / "data"
DIST_DIR = WEB_ROOT / "dist"

BALLET_SRC = Path(r"f:\ballet_proj\android\app\src\main\assets\content\catalog.json")
CONTEM_SRC = Path(r"f:\MehrAra_Encyclopedia\Contemporary App\mehrara-android\app\src\main\assets\library.json")

ballet_src = json.loads(BALLET_SRC.read_text(encoding="utf-8"))
ballet_paid = {e["id"] for e in ballet_src["entries"] if e["access"]["locked"] or e["access"]["level"] != "FREE"}

contem_src = json.loads(CONTEM_SRC.read_text(encoding="utf-8"))
contem_paid = {e["id"] for e in contem_src["entries"] if e.get("access", "FREE") != "FREE"}

ballet_out = json.loads((DATA_DIR / "ballet.json").read_text(encoding="utf-8"))
contem_lib = json.loads((DATA_DIR / "contemporary-library.json").read_text(encoding="utf-8"))
contem_dic = json.loads((DATA_DIR / "contemporary-dictionary.json").read_text(encoding="utf-8"))

# 1. Ballet checks
ballet_ids = {e["id"] for e in ballet_out["entries"]}
assert len(ballet_ids) == 74
assert ballet_ids.isdisjoint(ballet_paid), "Paid ballet entry leaked!"
missing_ballet_media = []
for e in ballet_out["entries"]:
    if e["thumbnail"]:
        p = DIST_DIR / e["thumbnail"]["src"].lstrip("/")
        if not p.is_file():
            missing_ballet_media.append(str(p))
    for loc in ("en", "fa"):
        for f in e[loc]["figures"]:
            p = DIST_DIR / f["image"]["src"].lstrip("/")
            if not p.is_file():
                missing_ballet_media.append(str(p))
        for r in e[loc]["related"]:
            assert r["id"] in ballet_ids, f"Broken or paid ballet relation: {r['id']}"
assert not missing_ballet_media, f"Missing ballet media in dist: {missing_ballet_media[:5]}"

# 2. Contemporary library checks
contem_ids = {e["id"] for e in contem_lib["entries"]}
assert len(contem_ids) == 59
assert contem_ids.isdisjoint(contem_paid), "Paid contemporary entry leaked!"
for e in contem_lib["entries"]:
    for rid in e["related"]:
        assert rid in contem_ids, f"Broken or paid contemporary related link: {rid}"
    for loc in ("fa", "en"):
        for b in e[loc]["blocks"]:
            for pt in b["parts"]:
                lk = pt.get("link", "")
                if lk.startswith("#/entry/"):
                    tgt = lk[len("#/entry/"):]
                    assert tgt in contem_ids, f"Broken or paid inline link: {lk}"
for r in contem_lib["routes"]:
    for eid in r["entries"]:
        assert eid in contem_ids, f"Paid/missing entry in route {r['id']}: {eid}"
for g in contem_lib["glossary"]:
    assert g["id"] in contem_ids, f"Paid/missing entry in glossary: {g['id']}"

# 3. Contemporary dictionary checks
move_ids = {m["id"] for m in contem_dic["entries"]}
assert len(move_ids) == 98
missing_contem_media = []
for m in contem_dic["entries"]:
    if m["image"]:
        for key in ("image", "thumb"):
            p = DIST_DIR / m[key].lstrip("/")
            if not p.is_file():
                missing_contem_media.append(str(p))
    if m["seeEntry"]:
        assert m["seeEntry"] in move_ids, f"Broken seeEntry: {m['seeEntry']}"
assert not missing_contem_media, f"Missing contemporary media in dist: {missing_contem_media[:5]}"

# 4. Scan dist/assets/*.js for any paid Contemporary IDs or Ballet entry URLs
js_files = list((DIST_DIR / "assets").glob("*.js"))
assert js_files, "No built JS bundle found in dist/assets"
bundle_text = "\n".join(f.read_text(encoding="utf-8") for f in js_files)
for pid in contem_paid:
    assert f'"{pid}"' not in bundle_text, f"Paid contemporary ID {pid} found in dist JS bundle!"
    assert f"#/entry/{pid}" not in bundle_text, f"Paid contemporary link {pid} found in dist JS bundle!"

# Check no paid ballet entry IDs appear as JSON id fields in bundle
for pid in ballet_paid:
    assert f'id:"{pid}"' not in bundle_text and f'"id":"{pid}"' not in bundle_text, f"Paid ballet ID {pid} found in dist JS bundle!"

# 5. Sitemaps
for sm in ("sitemap-balet.xml", "sitemap-contem.xml"):
    assert (DIST_DIR / sm).is_file(), f"Missing {sm} in dist/"

print("ALL VERIFICATION CHECKS PASSED:")
print(f"  - Ballet: {len(ballet_ids)} FREE entries, 0 broken relations, 0 missing media, 0 paid leaks")
print(f"  - Contemporary Encyclopedia: {len(contem_ids)} FREE entries, {len(contem_lib['routes'])} paths, {len(contem_lib['glossary'])} glossary items, 0 broken links, 0 paid leaks")
print(f"  - Contemporary Dictionary: {len(move_ids)} FREE movements, 0 missing media")
print(f"  - Dist JS bundles scanned: {len(js_files)} | Sitemaps verified: 2")
