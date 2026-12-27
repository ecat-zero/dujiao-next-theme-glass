# Dujiao-Next — Liquid Glass Storefront

An independently authored Liquid Glass storefront template for the Dujiao-Next customer frontend.

## Design and architecture

- The `template/` directory contains only `liquid/`.
- Liquid owns its layout, navigation, page markup, components, styles and storefront interactions.
- It uses Dujiao-Next customer-facing API modules and shared infrastructure (router, Pinia stores, i18n and image URL helper).
- It does **not** reuse Classic, Vault or Atelier pages, visual components, composables or stylesheets.
- The cart is a standalone browser-side cart; checkout, payment and order retrieval use the customer API.

## Pages

`template/liquid/` includes Home, product listing/detail, cart, checkout, payment, guest/member order lookup, account overview, login/register/password reset, blog, notice, about and legal pages, plus its own layout and CSS.

## Integration

This repository is a theme source repository, not the Dujiao-Next application repository. Copy `template/liquid/` into `frontend/user/src/templates/liquid/` in the Dujiao-Next application, then register `liquid` in `frontend/user/src/templates/registry.ts` and select `LiquidLayout.vue` in the app shell. See [the integration notes](template/liquid/INTEGRATION.md) for the page-key mapping.

The application must not silently count Classic fallback pages as Liquid pages. Authentication callback routes, recharge order detail, reseller console and any other routes not listed in the Liquid directory require their own Liquid implementation before full route coverage can be claimed.

## Verification status

Source files are committed to this repository. A Vite build/typecheck has not been run here because this repository does not contain the Dujiao-Next application package, dependency lockfile or Vite configuration. Run the frontend checks after integrating into `frontend/user`.
