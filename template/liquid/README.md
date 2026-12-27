# Liquid storefront template

Liquid is the only storefront template retained in this repository's `template/` directory. Its pages, layout, page-level styles, and small utilities are authored independently. It does not import Classic, Vault, Atelier, or the former Glass visual components.

## Files

- `LiquidLayout.vue` — original responsive header, account links, mobile menu, footer, and page shell.
- `Home.vue` — brand intro, banners, categories, product feed, announcement.
- `Products.vue` — searchable/filterable product listing and pagination.
- `ProductDetail.vue` — product details, SKU selection, quantity, add-to-cart.
- `Cart.vue` — independent local cart.
- `Checkout.vue` — guest/member checkout and order creation.
- `Payment.vue` — payment status/redirect.
- `GuestOrders.vue`, `GuestOrderDetail.vue`, `OrderDetail.vue` — guest/member order lookup.
- `PersonalCenter.vue`, `auth/*` — account overview, login, registration, password reset.
- `Blog.vue`, `BlogDetail.vue`, `Notice.vue`, `About.vue`, `Legal.vue` — content routes.
- `liquid.css`, `liquid-utils.ts` — original design system and presentation helpers.

## API boundary

Pages call the Dujiao-Next storefront API modules directly:

- `configAPI.get()` through `useAppStore().loadConfig()` for public site configuration.
- `bannerAPI.list()`, `categoryAPI.list()`, `productAPI.list()`, `productAPI.detail()` for catalog data.
- `userOrderAPI`, `guestOrderAPI`, `paymentAPI` for checkout, payment and order retrieval.
- `userAuthAPI` through the existing user auth store for customer authentication.
- `postAPI.list()` and `postAPI.detail()` for articles.

The API client, auth store, app config store, router and image URL helper are integration infrastructure only. Liquid does not reuse another template's page, layout, composable, component or stylesheet.

## Integrating with Dujiao-Next

This repository contains theme source, not the Dujiao-Next application/router. To activate Liquid in the application repository, copy this directory to `frontend/user/src/templates/liquid/`, then add `liquid` to the storefront template union/allow-list and template resolver in `frontend/user/src/templates/registry.ts`. Add a `liquidViews = import.meta.glob('./liquid/**/*.vue')` map and resolve Liquid page names before falling back to the Classic loader.

Map the existing route page names to these files:

| Route page key | Liquid file |
| --- | --- |
| Home | `Home.vue` |
| Products | `Products.vue` |
| ProductDetail | `ProductDetail.vue` |
| Cart | `Cart.vue` |
| Checkout | `Checkout.vue` |
| Payment | `Payment.vue` |
| GuestOrders | `GuestOrders.vue` |
| GuestOrderDetail | `GuestOrderDetail.vue` |
| OrderDetail | `OrderDetail.vue` |
| PersonalCenter | `PersonalCenter.vue` |
| Blog / BlogDetail | matching files |
| Notice / About / Legal | matching files |
| auth/Login, auth/Register, auth/Forgot | matching files |

The application shell must render `LiquidLayout.vue` when Liquid is selected. Do not count a route as Liquid-complete if the resolver silently falls back to Classic. Authentication callbacks, recharge pages, reseller console and any future routes not listed above still need dedicated Liquid implementations before claiming complete route coverage.

## Verification

The source files have been committed to the theme repository. A frontend build has not been run from this repository because it does not contain the Dujiao-Next application package, Vite configuration or dependency lockfile. Validate after integration in `frontend/user` with the project's pnpm build/typecheck commands.
