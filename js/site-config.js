/* ==========================================================================
   Site configuration
   All business content lives here. Edit text, links and contact details
   in this file and every page updates.
   ========================================================================== */

const SITE_CONFIG = {
  brand: {
    name: "Bar and Bangle!",
    tagline: "", // Optional. Shown in the footer when filled in.
    // Live site address. When the domain changes, also search-and-replace it in
    // the HTML <head> tags, sitemap.xml and robots.txt (see README).
    url: "https://bar-and-bangle.pages.dev",
    logo: "assets/images/logo.jpg",
    logoWordmark: "assets/images/logo-wordmark.jpg",
  },

  // Navigation shown in the header, mobile menu and footer.
  navigation: [
    { label: "Collection", href: "collection.html" },
    { label: "About", href: "about.html" },
    { label: "Contact", href: "contact.html" },
  ],

  contact: {
    whatsappNumber: "254105446284",      // International format, digits only
    whatsappDisplay: "+254 105 446 284", // How the number is shown on the site
    email: "austinedearan@gmail.com",    // TEST ADDRESS: replace before launch
  },

  social: [
    { label: "Instagram", handle: "@bar.and.bangle", href: "https://www.instagram.com/bar.and.bangle" },
    { label: "TikTok", handle: "@bar.and.bangle", href: "https://www.tiktok.com/@bar.and.bangle" },
  ],

  home: {
    heroEyebrow: "Bangles & arm cuffs",
    heroTitle: "Bar and Bangle!",
    heroSubtitle: "Enamel, acrylic and cloisonné bangles, and wire arm cuffs.",
    heroCta: "Discover the collection",
    heroImage: "assets/images/products/enamel-bangles-stack.jpg",
    heroImageAlt: "Two tall stacks of glossy enamel bangles in pink, turquoise and lilac, set with rhinestones",
    featuredTitle: "Featured pieces",
    statementEyebrow: "The house",
    collectionTitle: "Shop by category",
  },

  about: {
    text: "We had a vision, luxury.",
  },

  footer: {
    text: "", // Optional short line under the logo in the footer.
  },

  // Ordering. Messages are prefilled in WhatsApp or the email app.
  // Placeholders: {name} {price} {id} {category} {url} {brand}
  ordering: {
    primaryChannel: "whatsapp", // "whatsapp" or "email": which button is the main one
    buttonLabel: "Enquire to order",
    emailButtonLabel: "Enquire by email",
    whatsappButtonLabel: "Enquire on WhatsApp", // used when WhatsApp is the secondary button
    note: "We’ll reply with availability, sizing and delivery.",
    productMessage:
      "Hello {brand} 💖 I’d love to order the {name} ({price}). Is it available? Ref: {id}\n{url}",
    emailSubject: "Order enquiry: {name}",
    generalMessage: "Hello {brand} 💖 I have a question about your bangles.",
    generalEmailSubject: "Enquiry from the website",
  },

  // Collection page notice; set to "" once real products are in.
  collectionNotice: "Example pieces and prices shown. The full range is coming soon.",

  currency: {
    symbol: "KSh",
    locale: "en-KE",
  },
};
