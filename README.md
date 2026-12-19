# LWT-CORE: DNA
The genetic blueprint for web applications.

<img src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-ASSETS@cf0e08ce4052f40967d9f077638944534e781fd9/images/marketing/element_gallery.jpg" width="100%" alt="WebCore: DNA Gallery" />

LWT WebCore: DNA provides the foundational HTML and CSS roots for your web applications. It synthesizes foundational SVGs, semantic web components, design tokens, and reusable interface patterns into a single cohesive starting point.

## Quick start

Each bundle auto-loads `lwt-core-dna.js` and `lwt-core-dna.css` from the CDN when they are not already on the page. One script tag is all you need.

### General elements (accordion, modal, tabs, carousel, etc.)

```html
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-general.js"></script>
```

### Form elements (input, select, date range, signature, etc.)

```html
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-forms.js"></script>
```

### Dashboard elements (bar chart, line chart, gauge, stat card, etc.)

```html
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-dashboard.js"></script>
```

### Multiple bundles

Include as many as you need. Core is only loaded once.

```html
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-forms.js"></script>
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-dashboard.js"></script>
```

### Manual inclusion

If you prefer to control loading yourself, include the core files explicitly. The bundles will detect them and skip the auto-load.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-core-dna.css">
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-core-dna.js"></script>
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-general.js"></script>
```

### Individual elements

You can also load a single element directly from the `/elements/` folder. Core must be loaded first when using individual files.

```html
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/lwt-core-dna.js"></script>
<script src="https://cdn.jsdelivr.net/gh/LWW-LWTECH/LWT-CORE-DNA@refs/heads/main/elements/lwt-gen-accordion.js"></script>
```

## Bundles

| Bundle | File | Elements |
|---|---|---|
| General | `lwt-general.js` | 25 layout and interface components |
| Forms | `lwt-forms.js` | 13 advanced form fields |
| Dashboard | `lwt-dashboard.js` | 14 charts and data visuals |

All bundles share a single core: `lwt-core-dna.js` (base class and registration) and `lwt-core-dna.css` (design tokens and theming).

## Building

After changing any element source file in `/elements/`, run the builder to recompile the bundles:

```bash
node builder.js
```

## Documentation

Full support docs with live examples, attributes, styling guides, and JavaScript interaction for every element:

[Support site](/support/)
