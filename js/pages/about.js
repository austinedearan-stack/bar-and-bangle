/* About page: logo and the brand line from site-config.js. */

(() => {
  const { about, brand } = SITE_CONFIG;
  const esc = UI.escapeHtml;

  document.querySelector("[data-about]").innerHTML = `
    <img class="about-logo reveal" src="${esc(brand.logo)}"
         alt="${esc(brand.name)} logo: gold lettering and a gold leopard on plum leopard print"
         width="800" height="813" decoding="async">
    ${UI.rhinestones()}
    <h1 class="about-text text-gold reveal">${esc(about.text)}</h1>`;

  Layout.observeReveals(document.querySelector("main"));
})();
