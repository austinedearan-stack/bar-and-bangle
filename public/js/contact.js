import { esc, getSettings, whatsappLink, mailLink, icons, BRAND } from "./common.js";

async function init() {
  const { whatsapp_number, contact_email } = await getSettings();
  const row = (label, value, href) => `
    <a class="channel" href="${esc(href)}" target="_blank" rel="noopener">
      <span class="label">${esc(label)}</span><span class="value">${esc(value)}</span><span class="go" aria-hidden="true">${icons.arrow}</span>
    </a>`;
  document.getElementById("channels").innerHTML = [
    whatsapp_number ? row("WhatsApp", `+${whatsapp_number.replace(/^(\d{3})(\d{3})(\d{3})(\d+)$/, "$1 $2 $3 $4")}`, whatsappLink(whatsapp_number)) : "",
    contact_email ? row("Email", contact_email, mailLink(contact_email)) : "",
    ...BRAND.social.map((s) => row(s.label, s.handle, s.href)),
  ].join("");

  const form = document.getElementById("enquiry");
  document.getElementById("send-wa").hidden = !whatsapp_number;
  document.getElementById("send-mail").hidden = !contact_email;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const message = form.message.value.trim();
    const error = document.getElementById("enquiry-error");
    if (!name || !message) {
      error.textContent = "Enter your name and a message";
      return;
    }
    error.textContent = "";
    const text = `${message}\n\n${name}`;
    const link = e.submitter?.dataset.channel === "email"
      ? mailLink(contact_email, `Enquiry from ${name}`, text)
      : whatsappLink(whatsapp_number, text);
    window.open(link, "_blank", "noopener");
  });
}

init();
