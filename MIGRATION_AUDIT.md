# Migration Audit: MehrAra Ballet Dictionary & Contemporary Dance Encyclopedia

**Audit Date:** 2026-12-28  
**Target Unified Web App:** `mehrara-web/` (React + TypeScript + Vite + React Router)  
**Target Subdomains:**
- `balet.<domain>` — **MehrAra Ballet Dictionary** (source: `f:\ballet_proj`)
- `contem.<domain>` — **MehrAra Contemporary Dance Encyclopedia** (source: `f:\MehrAra_Encyclopedia\Contemporary App`)

---

## 1. Ballet Dictionary App (`f:\ballet_proj`)

### 1.1 Data Sources
| Source | Path | Purpose |
|---|---|---|
| Access Policy | `data/app/access_policy.json` | Canonical `v2-public-names` access classification (`FREE`, `PREMIUM`, `BOOK`) |
| English Free Pack | `android/app/src/main/assets/content/` | `catalog.json`, `manifest.json`, `entries/*.json` (74 files), `media/*.webp` (127 files) |
| Persian Free Pack | `android/app/src/main/assets/content-fa/` | `catalog.json`, `manifest.json`, `entries/*.json` (74 files), `shared-media.json` |
| Term Index Data | `android/app/src/main/assets/terms/` | `exclusions.txt`, `fa-pronunciations.tsv`, `spellings.tsv` |
| Fonts & Theme | `android/app/src/main/res/font/`, `ui/soft/SoftTheme.kt` | Source Serif, Instrument Sans, Vazirmatn; Soft UI Porcelain (`#EFE2DC`) & Deep Rose (`#8C4E44`) |

### 1.2 Paywall & Entitlement Logic
- Defined in `data/app/access_policy.json` (`v2-public-names`) and enforced by `ContentRepository.kt` + `PremiumManager.kt`:
  - **PREMIUM (Excluded):** All entries in category `jumps` (53), all entries in category `turns` (17), all `knowledge_layer: 2` (school-specific concepts), and all `knowledge_layer: 3` (specialized vocabulary).
  - **BOOK (Excluded):** Full book PDF (`level: "BOOK"`).
  - **FREE (Included):** All remaining entries (`access.level == "FREE"` and `access.locked == false`).
- In the APK, only the **74 FREE** entry JSON files and **127 FREE** WebP media assets are bundled on disk. Locked entries appear in `catalog.json` as stub metadata (`display_name` + `category` only) and in 40 cross-links (`relations`) inside free entries.
- **Zero Paid Leaks Policy for Web Migration:** All 93 locked catalog stubs, both 0-free categories (`turns`, `jumps`), and all 40 `relations` pointing to locked entries are completely stripped during extraction.

### 1.3 Free Content Inventory
- **Languages:** Bilingual — English (`en`, LTR) and Persian (`fa`, RTL).
- **Total Entries:** **74 FREE** / 93 Excluded Paid (167 total in source catalog).
- **Free Entries by Category (9 active categories; 2 paid-only categories excluded):**
  | Category ID | English Name | Persian Name | Free | Excluded Paid |
  |---|---|---|---:|---:|
  | `positions` | Positions | پوزیسیون‌ها | 7 | 1 |
  | `arms` | Arms | دست‌ها | 4 | 1 |
  | `body-directions` | Body directions | جهت‌های بدن | 7 | 1 |
  | `poses` | Poses | پوزها | 4 | 0 |
  | `directional-terms` | Directional terms | اصطلاحات جهت | 16 | 2 |
  | `barre-actions` | Barre actions | حرکت‌های میله | 14 | 14 |
  | `linking-steps` | Linking steps | حرکت‌های پیوندی | 12 | 4 |
  | `qualities` | Qualities | کیفیت‌ها | 9 | 0 |
  | `dances-and-theatre` | Dances and theatre | رقص‌ها و تئاتر | 1 | 0 |
  | `turns` *(excluded)* | Turns | چرخش‌ها | 0 | 17 |
  | `jumps` *(excluded)* | Jumps | پرش‌ها | 0 | 53 |
  | **Total** | | | **74** | **93** |
- **Media Assets:** **127 FREE** WebP illustrations (`w800` renditions, shared between EN and FA via `shared-media.json`).
- **Free Screens Migrated:** Home / Overview, Searchable & Filterable Dictionary Index (with category & illustrated filters), Category Detail, Dedicated Entry Detail (`/entry/:slug` with full reading guide, definitions, execution, teaching, school variants, historical notes, figures/plates, multilingual names, related free terms), Saved/Bookmarks (`localStorage`), Recently Viewed (`localStorage`).

---

## 2. Contemporary Dance Encyclopedia App (`f:\MehrAra_Encyclopedia\Contemporary App`)

### 2.1 Data Sources
| Source | Path | Purpose |
|---|---|---|
| Encyclopedia Library | `mehrara-android/app/src/main/assets/library.json` | 85 entries (chapters, artists, practices, terms, references), 5 reading paths (`routes`), 35 glossary term definitions (`glossary`) |
| Movement Dictionary | `mehrara-android/app/src/main/assets/dictionary.json` | 10 thematic parts, 98 contemporary movement & practice entries (full EN + FA text & footnoted terms) |
| Movement Plates | `mehrara-android/app/src/main/assets/dictionary/` | 138 WebP illustrations (69 full plates + 69 thumbnails) |
| Fonts & Theme | `mehrara-android/app/src/main/res/font/`, `ui/Theme.kt` | Source Serif, Vazirmatn; Grounded Editorial Light (`#F4EFE8` / `#7A4633`) & Dark (`#161412` / `#DDA98D`) |

### 2.2 Paywall & Entitlement Logic
- Defined in `Models.kt`, `BookRepository.kt`, and `AccountStore.kt`:
  - **Encyclopedia (`library.json`):** Each entry carries `access: "FREE"` or `access: "PREMIUM"`. `AccountStore.isLocked(entry)` blocks any entry whose level is not `"FREE"` unless the user has an active MehrAra license and downloaded text (`hasText == true`). Bundled `PREMIUM` entries have empty `blocks` and empty `text`.
  - **Movement Dictionary (`dictionary.json`):** Verified in `Dictionary.kt` and `DictionaryScreens.kt` — **no paywall or lock check exists**. All 98 movements, 10 parts, and 138 illustrations are 100% free.
- **Zero Paid Leaks Policy for Web Migration:**
  - All 26 `PREMIUM` entries in `library.json` are excluded completely.
  - All 5 Reading Paths (`routes`) are filtered to retain only their `FREE` entries.
  - All 72 `related` links and 144 inline `parts[].link` references inside free entries that point to paid entries are stripped (preserving inline display text verbatim without linking to excluded items).
  - All 35 `glossary` items already point exclusively to `FREE` term entries (35/35).

### 2.3 Free Content Inventory
- **Languages:** Bilingual — Persian (`fa`, RTL, default in source app) and English (`en`, LTR).
- **Encyclopedia Entries (`library.json`):** **59 FREE** / 26 Excluded Paid (85 total).
  | Kind | Free | Excluded Paid |
  |---|---:|---:|
  | `chapter` | 16 | 0 |
  | `term` | 35 | 0 |
  | `artist` | 3 | 18 |
  | `practice` | 3 | 8 |
  | `reference` (`bibliography`, `study-routes`) | 2 | 0 |
  | **Total Encyclopedia** | **59** | **26** |
- **Reading Paths (`routes`):** **5 paths**, filtered to free entries only (`begin`: 4, `archive`: 2, `inheritance`: 1, `composition`: 2, `teaching`: 1).
- **Inline Glossary:** **35** free bilingual term definitions.
- **Movement Dictionary (`dictionary.json`):** **98 FREE** / 0 Excluded Paid across **10 Parts**, with **138** WebP images (69 full plates + 69 thumbnails).
- **Combined Contemporary Free Items:** **157 dedicated detail pages** (59 Encyclopedia entries + 98 Movement Dictionary entries) + 5 Reading Paths + About page.
- **Free Screens Migrated:** Home / Overview, Encyclopedia Explorer (search + kind filters), Dedicated Encyclopedia Entry Reader (`/entry/:slug` with interactive inline glossary popovers, reading font size control, bookmarks & personal notes in `localStorage`), Movement Dictionary Index (search + part filters), Dedicated Movement Detail (`/movement/:slug` with full zoomable illustration plate, numbered image key, footnoted terms), Reading Paths & Path Detail, My Library (bookmarks, reading history, notes + Markdown export), About page, Light/Dark mode toggle.

---

## 3. Ambiguity Check
**Result: Unambiguous.** Both apps explicitly tag every entry's access level (`FREE` vs. `PREMIUM`), bundle only free content on disk, and have clear rules verified in source code. Proceeding directly to Phase 2 & 3 implementation.
