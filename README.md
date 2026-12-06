# Security System Bundle Builder

A four-step React configurator for a Wyze home security system. Choose cameras and colors on the left, adjust quantities in either panel, and save the configuration to revisit it on the same browser.

## Run locally

Use Node.js 22.12 or newer. Run these commands in the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To preview the production build, use the following commands.

```sh
npm run build
npm run preview
```

## Tests

Run `npm test` for the bundle rules and saved configurations. For the desktop and phone browser tests, install Chromium once and run Playwright.

```sh
npx playwright install chromium
npm run test:e2e
```

The browser tests start their own production preview on port 4174. They cover switching colors, editing review lines, saving and reloading, keyboard navigation, checkout, and asset loading.

## Implementation notes

- The catalog, opening configuration, and pricing examples live in `src/data/catalog.json`. Both panels use the same quantity map, keyed by product and color. The step counter counts distinct products.
- The camera cards show unit prices. The design lists one Pan v3 at $34.98 and two at $47.98 in the review. Each same-color pair therefore uses the illustrated pair price. An odd camera uses the single price.
- The starting total of $187.89 includes the first month of Cam Unlimited. Savings compare the selected products and the plan. Free shipping is displayed separately. The monthly financing estimate scales from the design’s example and checkout ends at a confirmation dialog.
- The Sense Hub is included once while any motion sensors are selected. The plan is limited to one subscription.
- **Save my system for later** stores quantities, active colors, and the open accordion step in local storage. Edits after the last explicit save are discarded on reload.
- The build includes the product images and icons from the design. Gilroy is preferred when installed, with a bundled DM Sans fallback. At smaller widths the review moves below the builder.
