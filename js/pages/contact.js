/* Contact page: channel links and an enquiry form that opens WhatsApp or
   the visitor's email app with the message prefilled (no backend). */

(() => {
  const { contact, social, brand } = SITE_CONFIG;
  const esc = UI.escapeHtml;
  const general = Ordering.generalLinks();

  const channels = document.querySelector("[data-channels]");
  channels.innerHTML = `
    <div class="contact-channel">
      <span class="eyebrow">WhatsApp</span>
      <a href="${general.whatsapp}" target="_blank" rel="noopener">${esc(contact.whatsappDisplay)}</a>
    </div>
    <div class="contact-channel">
      <span class="eyebrow">Email</span>
      <a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a>
    </div>
    ${social
      .map(
        (s) => `
      <div class="contact-channel">
        <span class="eyebrow">${esc(s.label)}</span>
        <a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.handle)}</a>
      </div>`
      )
      .join("")}`;

  // Optional "piece" dropdown, filled from products.js.
  const select = document.querySelector("#enquiry-piece");
  select.insertAdjacentHTML(
    "beforeend",
    PRODUCTS.map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join("")
  );
  const preselect = new URLSearchParams(window.location.search).get("piece");
  if (UI.getProduct(preselect)) select.value = preselect;

  const form = document.querySelector("[data-enquiry-form]");
  const error = form.querySelector("[data-form-error]");

  const buildMessage = () => {
    const name = form.elements.name.value.trim();
    const message = form.elements.message.value.trim();
    const product = UI.getProduct(select.value);
    const lines = [`Hello ${brand.name}, my name is ${name}.`];
    if (product) lines.push(`I’m interested in: ${product.name} (${UI.formatPrice(product.price)}).`);
    lines.push("", message);
    return { text: lines.join("\n"), product };
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      error.hidden = false;
      error.textContent = "Please add your name and a message.";
      form.querySelector(":invalid").focus();
      return;
    }
    error.hidden = true;

    const { text, product } = buildMessage();
    const channel = e.submitter && e.submitter.value === "email" ? "email" : "whatsapp";
    if (channel === "whatsapp") {
      window.open(Ordering.whatsappUrl(text), "_blank", "noopener");
    } else {
      const subject = product ? `Enquiry: ${product.name}` : SITE_CONFIG.ordering.generalEmailSubject;
      window.location.href = Ordering.emailUrl(subject, text);
    }
  });
})();
