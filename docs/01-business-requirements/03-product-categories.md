# 03 — Product Categories & Catalogue Model

> Status: DRAFT v0.1 · Area 4 of 18 · **No category list was provided in the brief (OQ-06/OQ-07).** Taxonomy below is PROPOSED structure, not LEBAZ's decided catalogue.

## 1. What is decided vs open

- **CONFIRMED:** "Fashion e-commerce" — apparel/fashion goods, single vendor, BDT pricing.
- **OPEN (OQ-06):** exact departments (men/women/kids), apparel-only vs footwear/accessories/beauty, own-label vs sourced brands.
- **OPEN (OQ-07):** category tree depth and attribute standards (size systems, colour naming) — must be settled before data modelling, because variants drive inventory, filters, and size-exchange returns.

## 2. Proposed catalogue structure (to approve/replace)

```
Department (e.g. Men / Women / Kids)            [OQ-06]
└── Category (e.g. T-Shirts, Panjabi, Saree, Kurta, Jeans, Dresses, Footwear, Accessories)
    └── Sub-category (e.g. by sleeve/style/occasion — only if needed)
        └── Product (SPU: name, brand if any, description BN/EN?, images, size chart, care info)
            └── Variant (SKU: size × colour × … — the purchasable, stock-tracked unit)
```

Rationale: fashion needs a **Product → Variant/SKU** split. Price, stock, and SKU live on the variant; photos/name may be shared or variant-specific (fabric/print colours differ). Bangladeshi sizing differs by garment (e.g. kurta/panjabi sizes, saree as one-size, footwear EU/UK/cm) — **size standards per category are OPEN (OQ-07)** and every apparel product should carry a size chart (PROPOSED requirement).

## 3. Proposed category starter list — ILLUSTRATIVE ONLY (replace with owner's real list, OQ-06)

| Department | Example categories (delete/add freely) | Typical variant axes |
|---|---|---|
| Women | Saree, Kurta/Kameez, Dress, Tops, Hijab & modest wear, Skirt, Jeans/Trousers | Size (S–XL / numeric), colour |
| Men | Panjabi, T-shirt/Polo, Shirt, Jeans/Trousers, Kurta, Winter wear | Size, colour |
| Kids | Boys' / Girls' clothing by age band | Age/size, colour |
| Footwear *(if in scope)* | Sandals, Shoes, Heels/Sneakers | EU/UK size, colour |
| Accessories *(if in scope)* | Bags, Watch, Sunglasses, Jewellery | Colour/variant |

> Do not treat this as the catalogue. The owner's first buying range, SKUs, and opening stock list become the seed data — format for that list is specified in `18` (OQ-07).

## 4. Product data requirements (functional)

| # | Requirement | Status |
|---|---|---|
| C-01 | Product: name (EN, + BN if OQ-05), slug/URL, short + long description, brand (if any), category, tags, care/fabric notes | PROPOSED |
| C-02 | Variant/SKU: unique SKU code (internal), size, colour, price (BDT), compare-at price (for sale display; discount rules OQ-33), barcode (if stocked physically — OQ-12) | PROPOSED |
| C-03 | Images: multiple photos per product/variant, zoom on product page, compressed/mobile variants, alt text; video? **OQ-30** | PROPOSED |
| C-04 | Size chart per category/product, in cm/inches as owner defines; fits/exchange implications in `11` | PROPOSED |
| C-05 | Stock per variant (never per product only) — see `09` | PROPOSED |
| C-06 | Publish states: draft → published → hidden/archived; scheduled campaign visibility? (OQ-33) | PROPOSED |
| C-07 | Attributes for filtering/search: category, size, colour, price range, availability, brand (if any) | PROPOSED |
| C-08 | Related/cross-sell ("you may also like") and bestseller/new-arrival collections (manual vs automatic — OQ-34) | PROPOSED |
| C-09 | SEO fields per product/category (title, meta description) — website requirement in `12` | PROPOSED |

## 5. Out of scope unless owner adds it (OQ-40)

Digital products, gift cards, pre-orders/back-orders, custom/tailored orders (interesting for fashion — but a different fulfilment model; only if owner confirms), marketplace sellers, product configurators.

## 6. Decisions blocking data model

**OQ-06** (departments/categories/brands), **OQ-07** (size standards + opening catalogue list), **OQ-12** (SKU/barcode/warehouse reality). See `18-open-questions-decisions.md`.
