/* ==========================================================================
   Layout: renders the shared header and footer on every page, and handles
   the mobile menu, sticky header state and fade-in on scroll.
   Pages mark the current nav item with <body data-page="collection.html">.
   ========================================================================== */

const Layout = (() => {
  const { brand, navigation, social, contact, footer } = SITE_CONFIG;
  const esc = UI.escapeHtml;
  const currentPage = document.body.dataset.page || "";

  const navLink = (item, className) => {
    const current = item.href === currentPage ? ' aria-current="page"' : "";
    return `<a class="${className}" href="${esc(item.href)}"${current}>${esc(item.label)}</a>`;
  };

  const externalLink = (item, className = "") =>
    `<a class="${className}" href="${esc(item.href)}" target="_blank" rel="noopener">${esc(item.label)}</a>`;

  const renderHeader = (el) => {
    const general = Ordering.generalLinks();
    el.classList.add("site-header");
    el.innerHTML = `
      <div class="container header-inner">
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu">
          <span class="menu-toggle-icon" aria-hidden="true"></span>
          <span>Menu</span>
        </button>
        <nav class="nav-primary" aria-label="Main">
          ${navigation.map((item) => navLink(item, "nav-link")).join("")}
        </nav>
        <a class="header-logo" href="index.html" aria-label="${esc(brand.name)}, home">
          <img src="${esc(brand.logoWordmark)}" alt="${esc(brand.name)}" width="540" height="330">
        </a>
        <nav class="nav-secondary" aria-label="Social">
          ${social.map((item) => externalLink(item, "nav-link")).join("")}
        </nav>
        <a class="header-enquire" href="${general.whatsapp}" target="_blank" rel="noopener"
           aria-label="Message us on WhatsApp">${UI.icons.whatsapp}</a>
      </div>`;

    const menu = document.createElement("div");
    menu.className = "mobile-menu";
    menu.id = "mobile-menu";
    menu.setAttribute("aria-label", "Menu");
    menu.innerHTML = `
      <nav aria-label="Mobile">
        <ul class="mobile-menu-list" role="list">
          <li><a href="index.html"${currentPage === "index.html" ? ' aria-current="page"' : ""}>Home</a></li>
          ${navigation.map((item) => `<li>${navLink(item, "")}</li>`).join("")}
        </ul>
      </nav>
      <div class="mobile-menu-footer">
        ${social.map((item) => externalLink(item, "link-underline")).join("")}
        <a class="link-underline" href="${general.whatsapp}" target="_blank" rel="noopener">WhatsApp</a>
      </div>`;
    el.after(menu);

    setupMenu(el.querySelector(".menu-toggle"), menu);
  };

  const setupMenu = (toggle, menu) => {
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
      document.body.classList.toggle("menu-open", open);
      // Keep hidden menu links out of the tab order.
      menu.inert = !open;
      if (open) menu.querySelector("a").focus();
    };

    menu.inert = true;
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 960px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  };

  const renderFooter = (el) => {
    const general = Ordering.generalLinks();
    const year = new Date().getFullYear();
    const blurb = [brand.tagline, footer.text].filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join("");

    el.classList.add("site-footer");
    el.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="index.html" aria-label="${esc(brand.name)}, home">
              <img src="${esc(brand.logo)}" alt="${esc(brand.name)}" width="140" height="142" loading="lazy">
            </a>
            ${blurb}
          </div>
          <div>
            <h2 class="footer-heading">Explore</h2>
            <ul class="footer-list" role="list">
              ${navigation.map((item) => `<li>${navLink(item, "")}</li>`).join("")}
            </ul>
          </div>
          <div>
            <h2 class="footer-heading">Follow</h2>
            <ul class="footer-list" role="list">
              ${social.map((item) => `<li>${externalLink(item)}</li>`).join("")}
            </ul>
          </div>
          <div>
            <h2 class="footer-heading">Contact</h2>
            <ul class="footer-list" role="list">
              <li><a href="${general.whatsapp}" target="_blank" rel="noopener">WhatsApp ${esc(contact.whatsappDisplay)}</a></li>
              <li><a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; ${year} ${esc(brand.name)}</span>
          <span>Prices in ${esc(SITE_CONFIG.currency.symbol)}</span>
        </div>
      </div>`;
  };

  const setupScrollState = (header) => {
    const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
  };

  // Fade elements with .reveal in as they enter the viewport.
  const observer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
              }
            });
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
        )
      : null;

  const observeReveals = (root = document) => {
    root.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => {
      if (observer) observer.observe(el);
      else el.classList.add("is-visible");
    });
  };

  const init = () => {
    const header = document.querySelector("[data-site-header]");
    const footerEl = document.querySelector("[data-site-footer]");
    if (header) {
      renderHeader(header);
      setupScrollState(header);
    }
    if (footerEl) renderFooter(footerEl);
    observeReveals();
  };

  init();

  return { observeReveals };
})();
