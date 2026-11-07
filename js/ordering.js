/* ==========================================================================
   Ordering
   Builds prefilled WhatsApp and email links, and renders the order buttons.
   To add online payment later, give a product a `checkout` object in
   js/products.js; a "Buy now" button then appears above the enquiry buttons.
   ========================================================================== */

const Ordering = (() => {
  const { contact, ordering, brand } = SITE_CONFIG;

  // Replace {placeholders} in a message template.
  const fillTemplate = (template, values) =>
    template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));

  const productValues = (product) => {
    const category = UI.getCategory(product.category);
    const url = new URL(UI.productUrl(product), window.location.href).href;
    return {
      brand: brand.name,
      name: product.name,
      id: product.id,
      price: UI.formatPrice(product.price),
      category: category ? category.name : "",
      url,
    };
  };

  const whatsappUrl = (message) =>
    `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const emailUrl = (subject, body) =>
    `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const productLinks = (product) => {
    const values = productValues(product);
    const message = fillTemplate(ordering.productMessage, values);
    return {
      whatsapp: whatsappUrl(message),
      email: emailUrl(fillTemplate(ordering.emailSubject, values), message),
    };
  };

  const generalLinks = () => {
    const message = fillTemplate(ordering.generalMessage, { brand: brand.name });
    return {
      whatsapp: whatsappUrl(message),
      email: emailUrl(ordering.generalEmailSubject, message),
    };
  };

  const sparkles = '<span class="btn-sparkle"></span><span class="btn-sparkle"></span>';

  // HTML for the order panel on a product page.
  const renderActions = (product) => {
    const links = productLinks(product);
    const primaryIsEmail = ordering.primaryChannel === "email";
    const parts = [];

    if (product.checkout && product.checkout.url) {
      parts.push(`
        <a class="btn btn-gold btn-block" href="${UI.escapeHtml(product.checkout.url)}" rel="noopener">
          ${sparkles}${UI.icons.bag}<span>${UI.escapeHtml(product.checkout.label || "Buy now")}</span>
        </a>`);
    }

    const whatsappBtn = (style) => `
      <a class="btn ${style} btn-block" href="${links.whatsapp}" target="_blank" rel="noopener">
        ${style === "btn-gold" ? sparkles : ""}${UI.icons.whatsapp}<span>${UI.escapeHtml(
          style === "btn-gold" ? ordering.buttonLabel : ordering.whatsappButtonLabel
        )}</span>
      </a>`;

    const emailBtn = (style) => `
      <a class="btn ${style} btn-block" href="${links.email}">
        ${style === "btn-gold" ? sparkles : ""}${UI.icons.mail}<span>${UI.escapeHtml(
          style === "btn-gold" ? ordering.buttonLabel : ordering.emailButtonLabel
        )}</span>
      </a>`;

    // If a checkout button exists, enquiry buttons become secondary.
    const primaryStyle = parts.length ? "btn-outline" : "btn-gold";
    if (primaryIsEmail) {
      parts.push(emailBtn(primaryStyle), whatsappBtn("btn-outline"));
    } else {
      parts.push(whatsappBtn(primaryStyle), emailBtn("btn-outline"));
    }

    if (ordering.note) {
      parts.push(`<p class="order-note">${UI.escapeHtml(ordering.note)}</p>`);
    }

    return parts.join("");
  };

  return { fillTemplate, whatsappUrl, emailUrl, productLinks, generalLinks, renderActions };
})();
