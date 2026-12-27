# Liquid template integration notes

This directory is a template asset package for `ecat-zero/dujiao-next-theme-glass`. The upstream application registry and `App.vue` are not part of this repository, so apply these small integration changes in the Dujiao-Next checkout after copying the files.

## Registry

Add `liquid` to the template union and supported list, add a glob, and resolve the Liquid view directory:

```ts
export type StorefrontTemplate = 'classic' | 'vault' | 'atelier' | 'liquid'

const liquidViews = import.meta.glob('./liquid/**/*.vue')

// In the existing templateView(name, active) loader:
if (active === 'liquid') {
  const loader = liquidViews[`./liquid/${name}.vue`]
  if (loader) return loader()
}
```

The exact branch placement should follow the current registry's existing loader structure. Keep the existing Classic fallback for Liquid routes that do not yet have a Liquid-specific page.

## App.vue

Register the layout with the same lazy-loading convention used by the other template layouts and add a Liquid branch before the Classic fallback:

```ts
const LiquidLayout = defineAsyncComponent(
  () => import('./templates/liquid/LiquidLayout.vue')
)
```

```vue
<LiquidLayout
  v-else-if="activeTemplate === 'liquid' && !isResellerConsole"
  :menu-items="existingStorefrontMenuItems"
>
  <ErrorBoundary>
    <RouterView />
  </ErrorBoundary>
</LiquidLayout>
```

Pass the current storefront's configured menu items into `menuItems`; this preserves Blog, About, announcement, and custom links without hardcoding a second navigation configuration.

## Global stylesheet isolation

In the shared dialog/control override block, extend the existing exclusions:

```css
body:not(.vault-tokens):not(.atelier-tokens):not(.liquid-tokens)
```

Do not import `liquid.css` from the global stylesheet. It is imported by `LiquidLayout.vue` and activates its global tokens only while `body.liquid-tokens` is present.

## Locale strings

Add a `liquid` namespace to zh-CN, zh-TW, and en-US if you introduce Liquid-specific labels. Reuse existing `common`, `nav`, `products`, and `orders` translations wherever possible; avoid duplicating strings already provided by the upstream locale bundles.
