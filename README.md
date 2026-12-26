# Dujiao Next — Glass Theme

Apple-inspired translucent glass theme template for the **Dujiao-Next customer storefront**.

This repository is an integration template, not a fork of Dujiao-Next. It keeps storefront business logic, API clients, checkout/payment flows, and order state machines untouched.

## Upstream compatibility

The template is based on the upstream customer frontend's Vue 3, TypeScript, Vite, Tailwind CSS v4, Pinia, Vue Router, and vue-i18n stack.

The upstream template registry supports `classic`, `vault`, and `atelier`. The Home page below is intended for the existing `atelier` slot; no upstream registry or business code needs to be changed.

## Repository contents

- `template/styles/glass-tokens.css` — shared light/dark palette, radii, shadows, blur, border highlights, and reduced-motion rules.
- `template/components/GlassCard.vue` — reusable glass surface.
- `template/components/GlassNavbar.vue` — compact sticky navigation with guest order lookup and a floating overflow menu.
- `template/components/GlassProductCard.vue` — equal-height product card with stock badge, localized price, and product-detail action.
- `template/pages/Home.vue` — four-section Home page: Banner, announcement bar, category filter, and product grid.

## Install into Dujiao-Next

Copy the files to these upstream locations:

| This repository | Dujiao-Next customer frontend |
| --- | --- |
| `template/styles/glass-tokens.css` | Add to the customer frontend's global style layer and import it from the existing style entry |
| `template/components/GlassCard.vue` | `frontend/user/src/components/GlassCard.vue` |
| `template/components/GlassNavbar.vue` | `frontend/user/src/components/GlassNavbar.vue` |
| `template/components/GlassProductCard.vue` | `frontend/user/src/components/GlassProductCard.vue` |
| `template/pages/Home.vue` | `frontend/user/src/templates/atelier/Home.vue` |

Then select the existing `atelier` storefront template in the site configuration (the upstream registry reads `storefront_template`). Pages without an Atelier override continue to fall back to their upstream Classic view.

The Home template imports the upstream API/store/composable utilities and the existing `AnnouncementModal.vue`. It is deliberately written for the destination path shown above so those relative imports resolve after copying.

## Verified upstream data contracts used by Home

- **Banner:** `bannerAPI.list({ position: 'home_hero', limit: 5 })`; localized `title`/`subtitle`; image fields `image` and `mobile_image`; link fields `link_type`, `link_value`, `open_in_new_tab`.
- **Announcement:** `appStore.config.announcement`, with `type`, localized `title` and `content`, and `version`. The existing upstream `AnnouncementModal` is reused for the expanded detail.
- **Categories:** `categoryAPI.list()`; category fields `id`, `name`, `icon`, and `parent_id`.
- **Products:** `productAPI.list({ page, page_size, category_id? })`; card fields `id`, `slug`, `title`, `images`, `price_amount`, `stock_status`, `is_sold_out`, and `category.icon`.
- **Price and stock:** the existing `useProduct()` helpers provide localized text, currency formatting, promotion/member pricing, and the upstream sold-out rule. The card action navigates to the verified `/products/:slug` detail route; it does not introduce a second purchase flow.

No banner or announcement data results in the corresponding section being hidden after loading. The product list starts with 24 items and uses the upstream category filter parameter.

## Design behavior

- Exactly four Home content sections, in order: Banner, announcement, category filter, product grid.
- Banner reserves a 16:9 mobile / 21:9 desktop aspect ratio and only shows carousel dots when multiple banners exist.
- Announcement bar is 42px high and opens the upstream announcement dialog.
- Category chips are 36px high and horizontally scroll without a visible scrollbar.
- Product grid uses 2 / 3 / 4 columns at mobile / tablet / desktop widths, with fixed 4:3 covers and two-line titles.
- Light/dark appearance follows the root `.dark` class.
- Surface color, border, highlight, radius, shadow, and blur are sourced from `glass-tokens.css`; unsupported `backdrop-filter` falls back to an opaque surface.
- Autoplay and decorative transitions respect `prefers-reduced-motion`.

## Validation status

The Home implementation was authored against the upstream source files and signatures listed above. This standalone theme repository does not contain the upstream frontend's package manifest or dependencies, so a full Vite/TypeScript build must be run after copying the files into the target Dujiao-Next checkout.
