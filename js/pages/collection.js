/* Collection page: product grid with category filter (?category=slug). */

(() => {
  const esc = UI.escapeHtml;
  const filterBar = document.querySelector("[data-filters]");
  const grid = document.querySelector("[data-grid]");
  const count = document.querySelector("[data-count]");
  const notice = document.querySelector("[data-notice]");

  if (SITE_CONFIG.collectionNotice) {
    notice.textContent = SITE_CONFIG.collectionNotice;
  } else {
    notice.remove();
  }

  const filters = [{ slug: "all", name: "All" }, ...PRODUCT_CATEGORIES];
  filterBar.innerHTML = filters
    .map((f) => `<button class="filter-btn" type="button" data-slug="${esc(f.slug)}" aria-pressed="false">${esc(f.name)}</button>`)
    .join("");

  const initialSlug = () => {
    const slug = new URLSearchParams(window.location.search).get("category");
    return PRODUCT_CATEGORIES.some((c) => c.slug === slug) ? slug : "all";
  };

  const render = (slug) => {
    const items = slug === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === slug);
    grid.innerHTML = items.length
      ? items.map(UI.productCard).join("")
      : '<p class="empty-state">New pieces coming soon.</p>';
    count.textContent = `${items.length} ${items.length === 1 ? "piece" : "pieces"}`;

    filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.slug === slug));
    });
    Layout.observeReveals(grid);
  };

  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn || btn.getAttribute("aria-pressed") === "true") return;
    const slug = btn.dataset.slug;

    const url = new URL(window.location.href);
    if (slug === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", slug);
    history.replaceState(null, "", url);

    // Fade the grid out, swap the content, fade back in.
    grid.classList.add("is-fading");
    setTimeout(() => {
      render(slug);
      grid.classList.remove("is-fading");
    }, 250);
  });

  render(initialSlug());
})();
