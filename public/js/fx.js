const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const ARROWS = {
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
  drag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m8 8-4 4 4 4M16 8l4 4-4 4"/></svg>',
};

export function reveal() {
  if (reduced() || !("IntersectionObserver" in window)) return;
  const targets = document.querySelectorAll(
    ".section > .wrap > *, .shop-layout > *, .cart-layout > *, .contact-layout > *, .statement.about, .notfound > *"
  );
  if (!targets.length) return;
  document.documentElement.classList.add("fx");
  const seen = new Map();
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in");
      io.unobserve(entry.target);
    }
  }, { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });
  targets.forEach((el) => {
    const n = seen.get(el.parentElement) || 0;
    seen.set(el.parentElement, n + 1);
    el.dataset.reveal = "";
    el.style.setProperty("--d", `${Math.min(n, 4) * 80}ms`);
    io.observe(el);
  });
}

export function ticker(root, items) {
  if (!root || !items.length) return;
  let list = items.slice();
  while (list.length < 10) list = list.concat(items);
  const run = list.map((item) =>
    `<a href="${esc(item.href)}">${esc(item.text)}${item.price ? ` <b>${esc(item.price)}</b>` : ""}</a><i aria-hidden="true">✳</i>`
  ).join("");
  root.innerHTML = `<div class="ticker-track">${run}<span aria-hidden="true" style="display:contents">${run}</span></div>`;
  root.style.setProperty("--ticker-speed", `${Math.max(30, list.length * 4)}s`);
  root.hidden = false;
}

export function showcase(root, items) {
  if (!root || items.length < 3) return false;
  const list = items.slice(0, 8);
  const n = list.length;
  const step = (Math.PI * 2) / n;
  root.className = "showcase";
  root.removeAttribute("aria-hidden");
  root.innerHTML = `
    <p class="showcase-hint">${ARROWS.drag} Drag to spin</p>
    <div class="stage">
      <div class="stage-disc"></div>
      ${list.map((item, i) => `<button class="plate" type="button" data-i="${i}" aria-label="${esc(item.name)}"><img src="${esc(item.img)}" alt="" draggable="false"></button>`).join("")}
    </div>
    <div class="showcase-bar">
      <button class="round-btn" type="button" data-dir="-1" aria-label="Previous">${ARROWS.left}</button>
      <div class="showcase-info" aria-live="polite"></div>
      <button class="round-btn" type="button" data-dir="1" aria-label="Next">${ARROWS.right}</button>
    </div>`;

  const stage = root.querySelector(".stage");
  const plates = [...root.querySelectorAll(".plate")];
  const info = root.querySelector(".showcase-info");
  let pos = 0;
  let front = -1;
  let drag = null;
  let hover = false;

  const frontIndex = () => ((Math.round(pos) % n) + n) % n;
  const layout = () => {
    const rx = stage.clientWidth * 0.39;
    const ry = stage.clientHeight * 0.2;
    plates.forEach((plate, i) => {
      const a = (i - pos) * step;
      const depth = (Math.cos(a) + 1) / 2;
      plate.style.transform = `translate(-50%, -50%) translate(${Math.sin(a) * rx}px, ${Math.cos(a) * ry}px) scale(${0.5 + 0.5 * depth})`;
      plate.style.zIndex = String(Math.round(depth * 20));
      plate.style.opacity = String(0.5 + 0.5 * depth);
    });
    const now = frontIndex();
    if (now === front) return;
    front = now;
    plates.forEach((plate, i) => plate.classList.toggle("is-front", i === front));
    const item = list[front];
    info.classList.remove("swap");
    info.innerHTML = `<span class="name">${esc(item.name)}</span>${item.chip || ""}<span class="amount num">${esc(item.price)}</span><a class="btn btn-primary btn-sm" href="${esc(item.href)}">View</a>`;
    void info.offsetWidth;
    info.classList.add("swap");
  };
  const go = (dir) => {
    pos = Math.round(pos) + dir;
    layout();
  };

  root.querySelectorAll("[data-dir]").forEach((btn) => btn.addEventListener("click", () => go(Number(btn.dataset.dir))));
  stage.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, pos, moved: false, target: e.target.closest(".plate") };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) drag.moved = true;
    if (!drag.moved) return;
    stage.classList.add("dragging");
    pos = drag.pos - dx / (stage.clientWidth * 0.3);
    layout();
  });
  const release = () => {
    if (!drag) return;
    const { moved, target } = drag;
    drag = null;
    stage.classList.remove("dragging");
    if (moved) {
      pos = Math.round(pos);
      layout();
    } else if (target) {
      const i = Number(target.dataset.i);
      if (i === front) {
        location.href = list[i].href;
      } else {
        let delta = (((i - frontIndex()) % n) + n) % n;
        if (delta > n / 2) delta -= n;
        pos = Math.round(pos) + delta;
        layout();
      }
    }
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  root.addEventListener("pointerenter", () => { hover = true; });
  root.addEventListener("pointerleave", () => { hover = false; });
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") go(-1);
    if (e.key === "ArrowRight") go(1);
  });
  window.addEventListener("resize", layout);
  layout();
  if (!reduced()) setInterval(() => { if (!hover && !drag && !document.hidden) go(1); }, 3800);
  return true;
}
