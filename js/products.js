/* ==========================================================================
   Products
   To add a product, copy one entry, give it a unique id and fill it in.
   Images go in assets/images/products/. The first image is the main one.

   Fields:
     id          unique, lowercase-with-dashes (used in the page URL)
     name        product name
     category    must match a slug in PRODUCT_CATEGORIES
     price       number in KSh, or null to show "Price on request"
     description short text
     materials   text, or "" to hide
     images      [{ src, alt }]
     featured    true to show on the home page
     checkout    null for now. Later: { label: "Buy now", url: "https://buy.stripe.com/..." }
                 (a Stripe Payment Link or Shopify checkout link). See README.

   EXAMPLE DATA: every product below is a placeholder with an example name
   and example price, used to show the site working. Replace before launch.
   ========================================================================== */

const PRODUCT_CATEGORIES = [
  {
    slug: "enamel-bangles",
    name: "Enamel Bangles",
    image: "assets/images/products/enamel-bangles-stack.jpg",
  },
  {
    slug: "acrylic-bangles",
    name: "Acrylic Bangles",
    image: "assets/images/products/acrylic-bangles-marbled.jpg",
  },
  {
    slug: "cloisonne-wave-bangles",
    name: "Cloisonné Alloy Wave Bangles",
    image: "assets/images/products/cloisonne-wave-bangles.jpg",
  },
  {
    slug: "arm-cuffs",
    name: "Arm Cuffs",
    image: "assets/images/products/arm-cuff-rose-lily.jpg",
  },
];

const PRODUCTS = [
  {
    id: "example-enamel-bangle",
    name: "Example Enamel Bangle",
    category: "enamel-bangles",
    price: 1500,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/enamel-bangles-stack.jpg",
        alt: "Stacks of glossy enamel bangles in pink, turquoise and lilac, set with rhinestones",
      },
    ],
    featured: true,
    checkout: null,
  },
  {
    id: "example-acrylic-bangle",
    name: "Example Acrylic Bangle",
    category: "acrylic-bangles",
    price: 1200,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/acrylic-bangles-marbled.jpg",
        alt: "Stacks of chunky marbled bangles in amber, cream and teal",
      },
    ],
    featured: true,
    checkout: null,
  },
  {
    id: "example-cloisonne-wave-bangle",
    name: "Example Cloisonné Wave Bangle",
    category: "cloisonne-wave-bangles",
    price: 1800,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/cloisonne-wave-bangles.jpg",
        alt: "Six gold openwork bangles with red, pink, green and white flower details and rhinestones",
      },
    ],
    featured: true,
    checkout: null,
  },
  {
    id: "example-rose-lily-arm-cuff",
    name: "Example Rose Lily Arm Cuff",
    category: "arm-cuffs",
    price: 2500,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/arm-cuff-rose-lily.jpg",
        alt: "Gold wire spiral arm cuff with a large pink glass lily and small blossoms, held in a hand",
      },
    ],
    featured: true,
    checkout: null,
  },
  {
    id: "example-pink-hibiscus-arm-cuff",
    name: "Example Pink Hibiscus Arm Cuff",
    category: "arm-cuffs",
    price: 2500,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/arm-cuff-pink-hibiscus.jpg",
        alt: "Gold wire arm cuff with a pink and orange hibiscus flower and coloured beads, held in a hand",
      },
    ],
    featured: false,
    checkout: null,
  },
  {
    id: "example-sun-moon-arm-cuff",
    name: "Example Sun & Moon Arm Cuff",
    category: "arm-cuffs",
    price: 2500,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/arm-cuff-sun-moon.jpg",
        alt: "Gold wire arm cuff with a sun, a crescent moon, a lilac stone, stars and a butterfly",
      },
    ],
    featured: false,
    checkout: null,
  },
  {
    id: "example-flame-lily-arm-cuff",
    name: "Example Flame Lily Arm Cuff",
    category: "arm-cuffs",
    price: 2500,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/arm-cuff-flame-lily.jpg",
        alt: "Gold wire spiral arm cuff with an orange-red lily, small roses and teardrop beads",
      },
    ],
    featured: false,
    checkout: null,
  },
  {
    id: "example-emerald-scarlet-arm-cuff",
    name: "Example Emerald & Scarlet Arm Cuff",
    category: "arm-cuffs",
    price: 2500,
    description: "Example description. Replace with the details of this piece.",
    materials: "",
    images: [
      {
        src: "assets/images/products/arm-cuff-emerald-scarlet.jpg",
        alt: "Gold wire arm cuff with green crackle beads, red beads and red flowers, against a dark background",
      },
    ],
    featured: false,
    checkout: null,
  },
];
