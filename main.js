const zones = {
  dashboard: {
    label: "Приборная панель",
    title: "Управление под рукой",
    description: "Магнитный держатель фиксирует смартфон, а физическая шайба управляет медиа.",
    image: "d2caeb9baa516037.webp",
    alt: "Док для смартфона и круглый медиаконтроллер в салоне",
    product: "dashboard-modules",
    action: "Смотреть док и медиаконтроллер",
  },
  console: {
    label: "Центральная консоль",
    title: "Всё на своём месте",
    description: "Органайзер держит очки и ключи под рукой. Складной поднос даёт место для перекуса на стоянке.",
    image: "f4cfd0707a2a7d43.webp",
    alt: "Складной поднос в салоне Атома",
    product: "console",
    action: "Смотреть органайзер",
  },
  seats: {
    label: "Сиденья",
    title: "Задний ряд для семьи",
    description: "Органайзер защищает спинку сиденья и добавляет карманы для книг и мелочей.",
    image: "361b211c04d4b007.webp",
    alt: "Детский органайзер на спинке сиденья",
    product: "seat",
    action: "Смотреть детский органайзер",
  },
  cargo: {
    label: "Багажник",
    title: "Багаж собран",
    description: "Два ограничителя помогают удерживать груз, а закрытый кофр даёт отдельное место кабелю.",
    image: "d9fd12089b3b5597.webp",
    alt: "Ограничители груза и кофр для кабеля в багажнике",
    product: "cargo-modules",
    action: "Смотреть набор для багажника",
  },
};

const zoneControls = document.querySelectorAll("[data-zone]");
const zoneImage = document.querySelector("#zone-image");
const zoneBadge = document.querySelector("#zone-badge");
const zoneTitle = document.querySelector("#zone-title");
const zoneDescription = document.querySelector("#zone-description");
const zoneLink = document.querySelector("#zone-link");
const zoneLinkLabel = zoneLink.querySelector("span");
const zoneStory = document.querySelector(".zone-story");
const reduction = window.matchMedia("(prefers-reduced-motion: reduce)");

let activeZone = "console";
let previousMotion = [];

function selectZone(key) {
  if (key === activeZone || !Object.hasOwn(zones, key)) return;
  const zone = zones[key];
  activeZone = key;
  previousMotion.forEach(animation => animation.cancel());
  previousMotion = [];

  zoneBadge.textContent = zone.label;
  zoneTitle.textContent = zone.title;
  zoneDescription.textContent = zone.description;
  zoneImage.src = `assets/${zone.image}`;
  zoneImage.alt = zone.alt;
  zoneLink.href = `https://shop-atom.ru/accessories/catalog/${zone.product}/`;
  zoneLinkLabel.textContent = zone.action;

  for (const control of zoneControls) {
    const active = control.dataset.zone === key;
    control.classList.toggle("is-active", active);
    if (control.matches("button")) control.setAttribute("aria-pressed", String(active));
  }

  if (!reduction.matches && typeof zoneImage.animate === "function") {
    previousMotion = [
      zoneImage.animate(
        [{ opacity: 0.48, transform: "scale(1.022)" }, { opacity: 1, transform: "none" }],
        { duration: 380, easing: "cubic-bezier(.16, 1, .3, 1)" },
      ),
      zoneStory.animate(
        [{ opacity: 0.6, transform: "translateY(7px)" }, { opacity: 1, transform: "none" }],
        { duration: 290, easing: "cubic-bezier(.16, 1, .3, 1)" },
      ),
    ];
  }
}

for (const control of zoneControls) {
  control.addEventListener("click", () => selectZone(control.dataset.zone));
}
document.querySelector(".zone-options").hidden = false;

const filters = document.querySelectorAll("[data-filter]");
const products = document.querySelectorAll(".products [data-category]");
const counter = document.querySelector(".catalog-count");
const pluralRules = new Intl.PluralRules("ru");
const productNoun = { one: "товар", few: "товара", many: "товаров", other: "товара" };

for (const filter of filters) {
  filter.addEventListener("click", () => {
    const key = filter.dataset.filter;
    let visible = 0;
    for (const product of products) {
      product.hidden = key !== "all" && product.dataset.category !== key;
      if (!product.hidden) visible++;
    }
    for (const option of filters) {
      option.setAttribute("aria-pressed", String(option === filter));
    }
    counter.textContent = `${visible} ${productNoun[pluralRules.select(visible)]}`;
  });
}
document.querySelector(".catalog-controls").hidden = false;
