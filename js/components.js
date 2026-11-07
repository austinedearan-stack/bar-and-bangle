/* ==========================================================================
   Shared helpers and templates (product cards, category tiles, icons)
   ========================================================================== */

const UI = (() => {
  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[ch]);

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") return "Price on request";
    const { symbol, locale } = SITE_CONFIG.currency;
    return `${symbol} ${Number(price).toLocaleString(locale)}`;
  };

  const getCategory = (slug) => PRODUCT_CATEGORIES.find((c) => c.slug === slug);

  const getProduct = (id) => PRODUCTS.find((p) => p.id === id);

  const productUrl = (product) => `product.html?id=${encodeURIComponent(product.id)}`;

  const icons = {
    whatsapp:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z"/></svg>',
    mail:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>',
    bag:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  };

  const productCard = (product) => {
    const image = product.images[0];
    const category = getCategory(product.category);
    return `
      <article class="product-card reveal">
        <a class="product-card-link" href="${productUrl(product)}">
          <div class="product-card-media">
            <img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt)}"
                 loading="lazy" decoding="async" width="600" height="750">
          </div>
          <div class="product-card-body">
            <span class="product-card-category">${escapeHtml(category ? category.name : "")}</span>
            <h3 class="product-card-name">${escapeHtml(product.name)}</h3>
            <span class="product-card-price">${escapeHtml(formatPrice(product.price))}</span>
          </div>
        </a>
      </article>`;
  };

  const categoryTile = (category) => `
    <a class="category-tile reveal" href="collection.html?category=${encodeURIComponent(category.slug)}">
      <img src="${escapeHtml(category.image)}" alt="" loading="lazy" decoding="async" width="600" height="800">
      <div class="category-tile-label">
        <h3>${escapeHtml(category.name)}</h3>
        <span class="link-underline">Discover</span>
      </div>
    </a>`;

  const rhinestones = () =>
    '<div class="rhinestones" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>';

  return { escapeHtml, formatPrice, getCategory, getProduct, productUrl, icons, productCard, categoryTile, rhinestones };
})();
