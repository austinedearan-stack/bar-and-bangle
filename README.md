# Bar and Bangle! website

A static website built with plain HTML, CSS and JavaScript. built this website for a friends business . It is hosted on Cloudflare Pages.

## Folder structure

```
index.html          Home
collection.html     Collection grid with category filter
product.html        Product detail (product.html?id=<product id>)
about.html          About
contact.html        Contact details and enquiry form
404.html            "Page not found"
sitemap.xml         For search engines
robots.txt          For search engines
_headers            Cloudflare Pages response headers

css/
  theme.css         ALL colours, fonts, sizes, spacing and speeds
  base.css          Reset, typography, shared utilities
  layout.css        Header, mobile menu, footer
  components.css    Buttons, product cards, filters, forms
  pages.css         Page-specific styles

js/
  site-config.js    ALL business content: name, contact, socials, page text, order messages
  products.js       ALL products and categories
  components.js     Shared templates: product card, category tile, price format
  ordering.js       WhatsApp/email enquiry links and order buttons
  layout.js         Builds the header and footer on every page
  pages/            One small script per page

assets/images/
  logo.jpg, logo-wordmark.jpg, og-image.jpg, favicon-*.png
  products/         Product photos

_reference/         Your original photos and mood images. Kept on your computer only.
                    Ignored by git, so it never goes online.
```

## Add a product

1. Put the photo in `assets/images/products/`. Use a lowercase name with dashes and no spaces, for example `gold-wave-bangle.jpg`. Portrait photos work best (about 4:5), around 1000 px wide.
2. In `js/products.js`, copy one product entry and change its fields:

```js
{
  id: "gold-wave-bangle",              // unique, appears in the page URL
  name: "Gold Wave Bangle",
  category: "cloisonne-wave-bangles",  // a slug from PRODUCT_CATEGORIES
  price: 1800,                         // KSh, or null for "Price on request"
  description: "Short description.",
  materials: "",                       // leave "" to hide this line
  images: [
    { src: "assets/images/products/gold-wave-bangle.jpg", alt: "Describe the photo" },
  ],
  featured: false,                     // true shows it on the home page (first 4)
  checkout: null,
},
```

To add a category, add an entry to `PRODUCT_CATEGORIES` in the same file. The filter buttons and home page tiles update on their own.

## Add online payments later (Stripe or Shopify)

You don't need to rebuild anything. Create a Stripe Payment Link or a Shopify checkout link for the product, then set that product's `checkout` field:

```js
checkout: { label: "Buy now", url: "https://buy.stripe.com/..." },
```

A gold "Buy now" button then appears on that product's page, and the WhatsApp and email buttons become secondary options. The logic is in `renderActions` in `js/ordering.js`. If you later want the embedded Shopify Buy Button instead of a link, add it there.

## Add a page

1. Copy `about.html` and rename it, for example `care.html`.
2. Change the `<title>`, the meta description, the `og:` tags, the canonical link, and `data-page="care.html"` on `<body>`.
3. Replace the content inside `<main>`. Remove the `js/pages/about.js` script line, or add your own script.
4. To show it in the menu, add `{ label: "Care", href: "care.html" }` to `navigation` in `js/site-config.js`.
5. Add the address to `sitemap.xml`.

