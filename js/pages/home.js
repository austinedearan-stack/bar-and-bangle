/* Home page: hero, featured pieces, brand statement, category teaser. */

(() => {
  const { home, about, brand } = SITE_CONFIG;
  const esc = UI.escapeHtml;

  const hero = document.querySelector("[data-hero]");
  hero.innerHTML = `
    <div class="hero-media">
      <img src="${esc(home.heroImage)}" alt="${esc(home.heroImageAlt)}"
           width="735" height="983" fetchpriority="high" decoding="async">
    </div>
    <div class="container hero-content">
      <span class="eyebrow">${esc(home.heroEyebrow)}</span>
      <h1 class="hero-title text-gold">${esc(home.heroTitle)}</h1>
      <p class="hero-subtitle">${esc(home.heroSubtitle)}</p>
      <a class="btn btn-gold" href="collection.html">${esc(home.heroCta)}</a>
    </div>`;

  const featured = document.querySelector("[data-featured]");
  featured.innerHTML = `
    <div class="section-head reveal">
      <div>
        <span class="eyebrow">Selected</span>
        <h2>${esc(home.featuredTitle)}</h2>
      </div>
      <a class="link-underline" href="collection.html">View all</a>
    </div>
    <div class="product-grid">
      ${PRODUCTS.filter((p) => p.featured).slice(0, 4).map(UI.productCard).join("")}
    </div>`;

  const statement = document.querySelector("[data-statement]");
  statement.innerHTML = `
    <div class="statement">
      <img class="statement-logo reveal" src="${esc(brand.logo)}" alt="${esc(brand.name)} logo: gold lettering and a gold leopard"
           width="800" height="813" loading="lazy" decoding="async">
      <div class="reveal">
        <span class="eyebrow">${esc(home.statementEyebrow)}</span>
        ${UI.rhinestones()}
        <p class="statement-text display text-gold">${esc(about.text)}</p>
      </div>
    </div>`;

  const categories = document.querySelector("[data-categories]");
  categories.innerHTML = `
    <div class="section-head reveal">
      <div>
        <span class="eyebrow">The collection</span>
        <h2>${esc(home.collectionTitle)}</h2>
      </div>
    </div>
    <div class="category-grid">
      ${PRODUCT_CATEGORIES.map(UI.categoryTile).join("")}
    </div>`;

  Layout.observeReveals(document.querySelector("main"));
})();
