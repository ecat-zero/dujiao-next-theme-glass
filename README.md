# Dujiao Next — Glass Theme

Apple-inspired translucent glass theme template for the **Dujiao-Next customer storefront**.

This repository is an integration template, not a fork of Dujiao-Next. It keeps storefront business logic, API clients, checkout/payment flows, and order state machines untouched.

## Compatibility

The upstream storefront currently uses Vue 3, TypeScript, Vite, Tailwind CSS v4, Pinia, Vue Router, and vue-i18n. Its template system lives under `frontend/user/src/templates/<name>/`, with shared components under `frontend/user/src/components/` and global styles under `frontend/user/src/`.

## Contents

- `template/styles/glass-tokens.css` — light/dark design tokens, safe blur fallbacks, reduced-motion support.
- `template/components/GlassCard.vue` — reusable glass surface.
- `template/components/GlassNavbar.vue` — compact sticky navbar with order lookup and a floating overflow menu.

## Integration

1. Copy the CSS into the storefront style layer and import it from the existing application entry/style entry.
2. Copy the components into the storefront component directory (or the relevant template directory).
3. Use `GlassNavbar` with the existing app config values and Vue Router paths. It deliberately receives brand data and menu items as props; it does not assume store names, API fields, or auth method signatures.
4. Keep existing route guards, auth/logout handlers, cart logic, and locale switching in the parent. Pass those existing actions through the component's slots or menu items.

Example:

```vue
<GlassNavbar
  :brand-name="siteName"
  :brand-icon="siteIconHref"
  :menu-items="menuItems"
/>
```

The known guest order lookup route is `/guest/orders`. Other route names and auth/store APIs should be wired from the target Dujiao-Next checkout version rather than guessed here.

## Design notes

- Navbar height: 56px on mobile, 64px from the desktop breakpoint.
- Primary action height: 36px.
- Sticky top navigation with progressive enhancement for `backdrop-filter`.
- Honors `prefers-reduced-motion`.
- Uses the root `.dark` class for dark mode, matching the upstream theme utility convention.

## Status

Initial reusable template scaffold. Exact drop-in wiring to a particular Dujiao-Next release still needs a compile check against that release's current component/store signatures.
