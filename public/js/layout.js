(() => {
  const brand = window.BRAND;
  const here = location.pathname.replace(/\/+$/, "") || "/";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const current = (href) => (here === href || (href === "/shop" && here.startsWith("/shop/")) ? ' aria-current="page"' : "");
  const mark = `<a class="brand" href="/" aria-label="${esc(brand.name)} home"><span class="brand-mark">${esc(brand.name)}</span></a>`;

  try {
    const saved = localStorage.getItem(`${brand.key}-theme`);
    if (saved) document.documentElement.dataset.theme = saved;
  } catch {}

  customElements.define("site-header", class extends HTMLElement {
    connectedCallback() {
      this.className = "site-header";
      this.setAttribute("role", "banner");
      this.innerHTML = `
        <div class="wrap">
          ${mark}
          <nav class="main-nav" aria-label="Main">
            <a href="/shop"${current("/shop")}>Shop</a>
            <a href="/about"${current("/about")}>About</a>
            <a href="/contact"${current("/contact")}>Contact</a>
          </nav>
          <div class="header-actions">
            <a class="header-wa" data-wa hidden target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5.1 5.24-1.37A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.1.82.83-3.03-.2-.31a8.2 8.2 0 1 1 6.95 3.85Z"/></svg><span>WhatsApp</span></a>
            <button class="icon-btn theme-toggle" type="button" aria-label="Switch colour theme">
              <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>
              <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
            </button>
            <a class="cart-link" href="/cart"${current("/cart")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke-linecap="round"/></svg><span>Cart</span><span class="cart-count" data-cart-count hidden>0</span></a>
          </div>
        </div>`;
    }
  });

  customElements.define("site-footer", class extends HTMLElement {
    connectedCallback() {
      this.className = "site-footer";
      this.setAttribute("role", "contentinfo");
      this.innerHTML = `
        <div class="wrap">
          <div>
            ${mark}
            <p class="footer-note">${esc(brand.footerNote)}</p>
          </div>
          <div>
            <h3>Shop</h3>
            <ul><li><a href="/shop">Shop all</a></li></ul>
            <ul data-footer-categories style="margin-top:8px"></ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a data-wa hidden target="_blank" rel="noopener">WhatsApp</a></li>
              <li><a data-email hidden></a></li>
              ${brand.social.map((s) => `<li><a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join("")}
            </ul>
          </div>
          <div class="footer-base">&copy; ${new Date().getFullYear()} ${esc(brand.name)} · Prices in Kenyan shillings</div>
        </div>`;
    }
  });
})();
