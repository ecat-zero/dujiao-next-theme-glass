# Liquid template integration

Liquid is an independent customer-facing Vue template. It does not import or render any Classic, Vault, or Atelier page or visual component. It consumes the Dujiao-Next customer API and only relies on the host app's API client, router, Pinia config store, and image URL utility.

## Data sources

The independently authored Liquid Home reads these public storefront resources through the existing API client:

- `GET /public/config` via the host app config store (`app.loadConfig()`): brand name/logo/description, currency, contact links, and announcement.
- `GET /public/banners` via `bannerAPI.list({ position: 'home_hero', limit: 5 })`.
- `GET /public/categories` via `categoryAPI.list()`.
- `GET /public/products` via `productAPI.list({ page, page_size, category_id? })`.

The page owns its own localized-field selection, price formatting, promotion display, stock labels, category controls, product rows, and navigation interactions. It does not import upstream view components or template composables.

## Template registry

In the Dujiao-Next customer frontend `src/templates/registry.ts`, add `liquid` to the `StorefrontTemplate` union and `STOREFRONT_TEMPLATES`, then register the Liquid view glob:

```ts
export type StorefrontTemplate = 'classic' | 'vault' | 'atelier' | 'liquid'
export const STOREFRONT_TEMPLATES: StorefrontTemplate[] = ['classic', 'vault', 'atelier', 'liquid']

const liquidViews = import.meta.glob('./liquid/**/*.vue')
```

In `templateView(name, classicLoader)`, resolve Liquid before falling back:

```ts
} else if (active === 'liquid') {
  const loader = liquidViews[`./liquid/${name}.vue`]
  if (loader) return loader()
}
```

Copy this repository's `template/liquid/` directory to the upstream `src/templates/liquid/` directory.

## App shell

Register `LiquidLayout.vue` using the same async layout-loading mechanism as the other layouts. Render it for `activeTemplate === 'liquid'` around the customer `RouterView`. Pass the host's configured menu item data as `menu-items`; Liquid renders those links using its own header and menu popover.

Do not import `GlassNavbar.vue`, `GlassCard.vue`, `GlassProductCard.vue`, or any Classic/Vault/Atelier visual component into Liquid.

## Styles

`LiquidLayout.vue` imports `liquid.css` directly and toggles `body.liquid-tokens` for the layout lifetime. Do not import Liquid CSS globally. Add `:not(.liquid-tokens)` to any global dialog/control override that would otherwise overwrite Liquid controls.

## Scope and fallback

Only pages present under `src/templates/liquid/` are Liquid-owned. Until a dedicated Liquid page exists for a route, the registry's explicit fallback loader will still render the host's Classic route component. To make the entire customer journey visually independent, implement Liquid-owned pages for product detail, cart, checkout, payment, authenticated/guest order flows, account, blog, and legal pages as needed. These pages should call the public/customer APIs and reuse no existing template views.
