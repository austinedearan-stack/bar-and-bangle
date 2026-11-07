/* Product detail page: product.html?id=<product id> */

(() => {
  const esc = UI.escapeHtml;
  const root = document.querySelector("[data-product]");
  const id = new URLSearchParams(window.location.search).get("id");
  const product = UI.getProduct(id);

  if (!product) {
    document.title = `Piece not found | ${SITE_CONFIG.brand.name}`;
    root.innerHTML = `
      <div class="not-found">
        <span class="eyebrow">Not found</span>
        <h1>This piece has moved</h1>
        <p>It may have sold out or been renamed.</p>
        <a class="btn btn-gold" href="collection.html">View the collection</a>
      </div>`;
    return;
  }

  const category = UI.getCategory(product.category);
  const [mainImage] = product.images;

  // Page metadata for this product.
  document.title = `${product.name} | ${SITE_CONFIG.brand.name}`;
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) metaDescription.content = product.description;

  const thumbs =
    product.images.length > 1
      ? `<div class="product-thumbs">
          ${product.images
            .map(
              (img, i) => `
            <button class="product-thumb" type="button" data-index="${i}"
                    aria-label="Show image ${i + 1}" ${i === 0 ? 'aria-current="true"' : ""}>
              <img src="${esc(img.src)}" alt="" loading="lazy" decoding="async" width="72" height="90">
            </button>`
            )
            .join("")}
        </div>`
      : "";

  const specs = [
    ["Category", category ? category.name : ""],
    ["Materials", product.materials],
  ].filter(([, value]) => value);

  root.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="collection.html">Collection</a>
      <span aria-hidden="true">/</span>
      ${category ? `<a href="collection.html?category=${esc(category.slug)}">${esc(category.name)}</a>` : ""}
    </nav>
    <div class="product-detail">
      <div class="product-gallery">
        <div class="product-gallery-main">
          <img data-main-image src="${esc(mainImage.src)}" alt="${esc(mainImage.alt)}"
               width="735" height="920" fetchpriority="high" decoding="async">
        </div>
        ${thumbs}
      </div>
      <div class="product-info">
        <div>
          <span class="eyebrow">${esc(category ? category.name : "")}</span>
          <h1 class="text-gold">${esc(product.name)}</h1>
        </div>
        <p class="product-price">${esc(UI.formatPrice(product.price))}</p>
        <p class="product-description">${esc(product.description)}</p>
        ${
          specs.length
            ? `<dl class="product-specs">
                ${specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
              </dl>`
            : ""
        }
        <div class="order-panel">${Ordering.renderActions(product)}</div>
      </div>
    </div>`;

  // Gallery thumbnail switching.
  const mainImg = root.querySelector("[data-main-image]");
  root.querySelectorAll(".product-thumb").forEach((btn) => {
    btn.addEventListener("click", () => {
      const img = product.images[Number(btn.dataset.index)];
      mainImg.src = img.src;
      mainImg.alt = img.alt;
      root.querySelectorAll(".product-thumb").forEach((b) => b.removeAttribute("aria-current"));
      btn.setAttribute("aria-current", "true");
    });
  });

  // Related pieces from the same category.
  const related = PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const relatedEl = document.querySelector("[data-related]");
  if (related.length) {
    relatedEl.innerHTML = `
      <div class="section-head reveal">
        <div>
          <span class="eyebrow">${esc(category ? category.name : "")}</span>
          <h2>You may also like</h2>
        </div>
      </div>
      <div class="product-grid">${related.map(UI.productCard).join("")}</div>`;
    Layout.observeReveals(relatedEl);
  } else {
    relatedEl.remove();
  }
})();
