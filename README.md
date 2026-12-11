# TurbineSpare

TurbineSpare is a B2B gas-turbine and industrial spare-parts catalogue built with Next.js App Router, React and Tailwind CSS v4. It includes catalogue search, OEM and category directories, platform references, technical guides, FAQs and frontend RFQ email drafts.

## Run locally

Requirements: Node.js 20.9+ and npm 10+.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The TurbineSpare logo splash appears only on the initial full page load and fades away automatically. App Router navigation uses the normal route loading state.

## Validate and build

```bash
npm run lint
npm run build
npm run start
```

`npm run lint` currently runs the TypeScript compiler check (`tsc --noEmit`).

## Data files

All data remains JSON-backed. Do not move data into TSX files or change existing JSON keys without updating their consumers.

Canonical catalogue data:

- `public/data/nav.json` — categories, navigation brands and groups
- `public/data/brands.json` — manufacturer directory and indexed counts
- `public/data/products.json` — 1,312 featured product records
- `public/data/legacy-catalog.json` — 52,462 legacy catalogue records

Supporting website data is in `src/data/` as JSON files, including FAQs, blog posts, page content, category content, internal links and navigation. Add or update records in the relevant JSON file; the application helpers that read these files are in `src/lib/`.

## Contact and RFQ

Company contact details are maintained in `src/config/site.ts`:

- Sales / RFQ: `sales@turbinespare.com`
- General Contact: `contact@turbinespare.com`

The RFQ and contact forms validate the input and open a prefilled email draft. The visitor must send the draft from their own email application; the website does not send email through a backend.

## Project structure

```text
src/
├── app/                 App Router pages, layouts, route handlers and metadata files
├── components/
│   ├── blog/            Blog listing and article components
│   ├── catalog/         Product, search, filter and pagination components
│   ├── home/            Homepage components
│   ├── layout/          Navbar, footer, site shell and initial logo loader
│   ├── rfq/             RFQ and WhatsApp interaction components
│   ├── sections/        Reusable page sections
│   ├── seo/             FAQ, HowTo, quick-answer and structured-data components
│   └── ui/              Small reusable interface components
├── config/              Site configuration
├── data/                JSON data only
├── lib/                 Catalogue, content, security and SEO helpers
├── services/            Search and RFQ services
├── styles/               Shared design tokens
└── types/                Shared TypeScript types
public/
├── data/                 Canonical catalogue JSON files
├── images/               Canonical image assets
└── llms.txt              AI-readable site information
```

The `rfq/` and `seo/` component folders are intentionally kept as feature-specific groups so their related components remain easy to locate.
