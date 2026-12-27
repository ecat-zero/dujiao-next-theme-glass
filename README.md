# Dujiao Next — Glass Theme

Apple-inspired translucent glass theme template for the **Dujiao-Next customer storefront**.

This repository is an integration template, not a fork of Dujiao-Next. It keeps storefront business logic, API clients, checkout/payment flows, and order state machines untouched.

## Upstream compatibility

The template is based on the upstream customer frontend's Vue 3, TypeScript, Vite, Tailwind CSS v4, Pinia, Vue Router, and vue-i18n stack.

The upstream template registry supports `classic`, `vault`, and `atelier`. The Home page below is intended for the existing `atelier` slot; no upstream registry or business code needs to be changed.

## Repository contents

- `template/styles/glass-tokens.css` — shared light/dark palette, radii, shadows, blur, border highlights, and reduced-motion rules.
- `template/styles/atelier-glass.css` — Atelier-only ambient aurora, dock, and scoped glass overrides; append to the upstream Atelier stylesheet, not the global stylesheet.
- `template/components/GlassCard.vue` — reusable glass surface.
- `template/components/GlassNavbar.vue` — compact sticky navigation with guest order lookup and a floating overflow menu.
- `template/components/GlassProductCard.vue` — equal-height product card with stock badge, localized price, and product-detail action.
- `template/pages/Home.vue` — four-section Home page: Banner, announcement bar, category filter, and product grid.
- `template/pages/ProductDetail.vue` — responsive glass product detail, image gallery, SKU/quantity selection, live upstream pricing, cart/checkout actions, and tabbed detail/fulfillment information.
- `template/pages/Checkout.vue` — responsive glass checkout with guest/member validation, manual-delivery fields, coupon preview, wallet balance, payment-channel constraints, and upstream create-and-pay flow.
- `template/pages/OrderDetail.vue` — authenticated order status, payment/cancel actions, order summary, fulfillment credentials, copy/download feedback, refund and time details.
- `template/pages/GuestOrderDetail.vue` — guest order authorization, guest payment continuation, order summary, and the same protected fulfillment display/copy/download flow.

## Install into Dujiao-Next

Copy the files to these upstream locations:

| This repository | Dujiao-Next customer frontend |
| --- | --- |
| `template/styles/glass-tokens.css` | Add to the customer frontend's global style layer and import it from the existing style entry |
| `template/styles/atelier-glass.css` | Append to `frontend/user/src/templates/atelier/styles/atelier.css` (Atelier scope only) |
| `template/components/GlassCard.vue` | `frontend/user/src/components/GlassCard.vue` |
| `template/components/GlassNavbar.vue` | `frontend/user/src/components/GlassNavbar.vue` |
| `template/components/GlassProductCard.vue` | `frontend/user/src/components/GlassProductCard.vue` |
| `template/pages/Home.vue` | `frontend/user/src/templates/atelier/Home.vue` |
| `template/pages/ProductDetail.vue` | `frontend/user/src/templates/atelier/ProductDetail.vue` |
| `template/pages/Checkout.vue` | `frontend/user/src/templates/atelier/Checkout.vue` |
| `template/pages/OrderDetail.vue` | `frontend/user/src/templates/atelier/OrderDetail.vue` |
| `template/pages/GuestOrderDetail.vue` | `frontend/user/src/templates/atelier/GuestOrderDetail.vue` |

Then select the existing `atelier` storefront template in the site configuration (the upstream registry reads `storefront_template`). Pages without an Atelier override continue to fall back to their upstream Classic view.

The Home template imports the upstream API/store/composable utilities and the existing `AnnouncementModal.vue`. ProductDetail reuses `useProductDetail`, `resolveDetailPrice`, the HTML display processor, and `GlassCard.vue`. Checkout reuses the upstream `useCheckout` composable, captcha/manual-form components, and checkout-step component. Both order-detail variants reuse `useOrderDetail` / `useGuestOrderDetail`, `useOrderDisplayHelpers`, and the upstream `AtelierOrderBody.vue` for status, fulfillment parsing, card-code display, copying, download, refund, and instruction behavior. All page files are authored for the destination paths above.

## Verified upstream data contracts used by Home

- **Banner:** `bannerAPI.list({ position: 'home_hero', limit: 5 })`; localized `title`/`subtitle`; image fields `image` and `mobile_image`; link fields `link_type`, `link_value`, `open_in_new_tab`.
- **Announcement:** `appStore.config.announcement`, with `type`, localized `title` and `content`, and `version`. The expanded glass introduction also reads the existing `useFooterConfig()` brand description and `config.contact` (`telegram`, `whatsapp`, `email`, `support_url`) fields; absent contact values stay hidden. The existing upstream `AnnouncementModal` is reused for the expanded detail.
- **Categories:** `categoryAPI.list()`; category fields `id`, `name`, `icon`, and `parent_id`.
- **Products:** `productAPI.list({ page, page_size, category_id? })`; card fields `id`, `slug`, `title`, `images`, `price_amount`, `stock_status`, `is_sold_out`, and `category.icon`.
- **Price and stock:** the existing `useProduct()` helpers provide localized text, currency formatting, promotion/member pricing, and the upstream sold-out rule. The card action navigates to the verified `/products/:slug` detail route; it does not introduce a second purchase flow.

No banner or announcement data results in the corresponding section being hidden after loading. The product list starts with 24 items and uses the upstream category filter parameter.

## Verified upstream data contracts used by ProductDetail

- **Route and loading:** `/products/:slug` (`name: product-detail`); `productAPI.detail(route.params.slug)` returns the public product in `response.data.data`.
- **Gallery:** `images` (array, or the upstream `{ images: [...] }` shape) is normalized by the composable through `getImageUrl`. The view provides a fixed 4:3 image frame and thumbnail selection.
- **SKU:** `skus[]` filtered by `is_active`; selection uses `id`, display uses `sku_code` and `spec_values`, and SKU price uses `price_amount`. Unavailable choices are disabled using the upstream `resolveSkuAvailableStock` / `isSkuPurchasable` logic.
- **Price and stock:** the existing `useProductDetail` and `resolveDetailPrice` preserve upstream wholesale → promotion → member → base price precedence, quantity limits, fulfillment-aware stock calculation, login requirements, and stock warnings.
- **Cart and checkout:** add-to-cart uses the upstream `useCartStore.addItem` payload builder and validation; Buy Now uses `useBuyNowStore.setItem` and routes to `/checkout?mode=buynow`. Login-required purchases route to `/auth/login?redirect=...`.
- **Content:** `product.content` is rendered through `processHtmlForDisplay`. The second tab deliberately uses verified fulfillment and purchase fields plus existing delivery reassurance translations; stock status remains visible in the purchase badges; it does not assume separate `usage_guide` or `after_sales` API fields that the public product contract does not expose.

## Verified upstream checkout and order contracts

- **Checkout route:** `/checkout` with `?mode=buynow` supported by `useCheckout`; source items are read from `useCartStore` or `useBuyNowStore`.
- **Guest validation:** the composable validates `guestEmail`, `guestPassword`, email format, configured image/Turnstile captcha, and manual-delivery form fields. Guest order authorization is saved with the upstream `saveGuestOrderAuth` helper.
- **Coupon and totals:** `coupon_code` is passed to `guestOrderAPI.preview` or `userOrderAPI.preview`; the composable debounces preview refresh and surfaces coupon/promotion/wholesale/member discount rows from the preview response. The view does not call an invented coupon endpoint.
- **Payment methods:** guest channels use `appStore.config.payment_channels`; authenticated channels are fetched by `userOrderAPI.getPaymentChannels({ amount, items })`. Wallet-only mode, balance usage, amount bounds, fees, item channel intersection, and default channel selection remain in `useCheckout`.
- **Create and pay:** `userOrderAPI.createAndPay` / `guestOrderAPI.createAndPay` receive the composable-built payload (`items`, `coupon_code`, `manual_form_data`, `channel_id`, `use_balance`, plus guest email/password/captcha when applicable). The composable redirects to the existing `/pay?order_no=...` or `/pay?guest=1&order_no=...` payment state machine.
- **Order routes:** authenticated `/orders/:order_no` and guest `/guest/orders/:order_no`; both read the exact `order_no` route parameter. Guest detail requires the saved or entered email and `order_password` through `guestOrderAPI.detail` authorization.
- **Order status and fulfillment:** `useOrderDetail` / `useGuestOrderDetail` preserve upstream status labels, pending-payment continuation (`/pay`), authenticated cancellation, fulfillment download, and `useOrderDisplayHelpers` parsing of `fulfillment.delivery_data` / `logistics`, `entries`, `payload`, `payload_line_count`, and item instruction snapshots. Copy behavior uses the upstream clipboard helper and existing delivered-status gating.

## Design behavior

- Exactly four Home content sections, in order: Banner, announcement, category filter, product grid.
- Banner reserves a 16:9 mobile / 21:9 desktop aspect ratio and only shows carousel dots when multiple banners exist.
- Announcement is a centered glass introduction panel with the configured brand description, available Telegram / WhatsApp / email / support links, and a button that opens the upstream announcement dialog.
- Category chips are translucent, horizontally scrollable capsules; the selected category uses a system-blue glass treatment.
- Product cards become compact horizontal rows on phones (square icon, title, price, stock badge) and retain the multi-column card grid on wider screens.
- Light/dark appearance follows the root `.dark` class.
- Surface color, border, highlight, radius, shadow, and blur are sourced from `glass-tokens.css` and Atelier-scoped overrides; the mobile guest-order link is forced visible beside the existing hamburger menu, preserving the upstream mobile drawer and blog/about navigation.
- The target Atelier layout already owns the brand, guest-order route, primary navigation, and mobile drawer; apply `atelier-glass.css` to style those existing controls rather than replacing the navigation state.
- Atelier ambient light and dock overrides live in `atelier-glass.css` and are scoped to `.atelier-scope` / `body.atelier-tokens`; do not import those overrides globally.
- Autoplay and decorative transitions respect `prefers-reduced-motion`.
- Product detail uses the shared GlassCard and tokenized surfaces, a fixed 4:3 gallery, 36px SKU/quantity controls, disabled unavailable SKUs, and readable Light/Dark rich-text styling with a non-backdrop-filter fallback.

## Validation status

The Home, ProductDetail, Checkout, and order-detail implementations were authored against the upstream source files and signatures listed above. This standalone theme repository does not contain the upstream frontend's package manifest or dependencies, so a full Vite/TypeScript build must be run after copying the files into the target Dujiao-Next checkout.


## Independent Liquid template (new)

This repository also ships an **independent Liquid template package**. It is not an Atelier variant and does not require `atelier.css` or `atelier-glass.css`.

- `template/liquid/LiquidLayout.vue` — independent layout shell with brand identity, guest order lookup, and caller-supplied navigation items.
- `template/liquid/Home.vue` — standalone Banner → store introduction/announcement → horizontal category capsules → compact product cards. It reuses the upstream API/store/composable contracts and the shared glass card components.
- `template/liquid/liquid.css` — Liquid-only glacier background, translucent surfaces, system-blue selected category, and dark-mode tokens. All global selectors are gated by `body.liquid-tokens`.

### Install Liquid into the upstream storefront

Copy:

| This repository | Upstream destination |
| --- | --- |
| `template/liquid/LiquidLayout.vue` | `frontend/user/src/templates/liquid/LiquidLayout.vue` |
| `template/liquid/Home.vue` | `frontend/user/src/templates/liquid/Home.vue` |
| `template/liquid/liquid.css` | `frontend/user/src/templates/liquid/liquid.css` |

Import `liquid.css` from `LiquidLayout.vue` only. Add the Liquid branch to the upstream template registry and App entry separately; those application files are intentionally not duplicated in this template-assets repository. Pass the existing storefront navigation items into `LiquidLayout` as `menuItems` so configured Blog/About/custom links are retained. Keep the shared dialog/control CSS exclusion for `body:not(.liquid-tokens)` in the upstream global stylesheet.

The Liquid Home page intentionally retains the same upstream banner, announcement, category, product, pricing, stock, and product-detail navigation contracts as the Glass/Atelier Home page. No Atelier stylesheet is imported, and no Classic/Vault/Atelier source files are changed.
