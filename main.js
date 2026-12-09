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
const heroPins = document.querySelectorAll(".hotspot");
const zoneImage = document.querySelector("#zone-image");
const zoneBadge = document.querySelector("#zone-badge");
const zoneTitle = document.querySelector("#zone-title");
const zoneDescription = document.querySelector("#zone-description");
const zoneLink = document.querySelector("#zone-link");
const zoneLinkLabel = zoneLink.querySelector("span");
const zoneStory = document.querySelector(".zone-story");
const reduction = window.matchMedia("(prefers-reduced-motion: reduce)");
const catalogCards = document.querySelectorAll(".products [data-category]");
const deck = document.querySelector(".hero-deck");
const modeButtons = deck.querySelectorAll("[data-mode]");
const tripButtons = deck.querySelectorAll("[data-trip]");
const tripOptions = deck.querySelector(".trip-options");
const deckHint = deck.querySelector(".deck-hint");
const deckTitle = deck.querySelector("#deck-title");
const deckProducts = deck.querySelector(".deck-products");
const beacon = document.querySelector(".zone-beacon");
const motionEase = "cubic-bezier(.16, 1, .3, 1)";

const offers = {
  dashboard: ["dashboard-modules", "avatar"],
  console: ["console", "cup", "tray"],
  seats: ["seat", "tablet"],
  cargo: ["cargo-modules"],
};

const trips = {
  daily: { label: "На каждый день", zones: ["console", "dashboard"], products: ["cup", "dashboard-modules", "console"] },
  family: { label: "С детьми", zones: ["seats", "console"], products: ["seat", "tablet", "tray"] },
  travel: { label: "В поездку", zones: ["cargo", "dashboard"], products: ["cargo-modules", "dashboard-modules", "mats"] },
};

const productInfo = new Map(Array.from(catalogCards, card => {
  const link = card.querySelector("a");
  const slug = new URL(link.href).pathname.split("/").filter(Boolean).at(-1);
  return [slug, {
    href: link.href,
    image: card.querySelector("img").getAttribute("src"),
    name: card.querySelector("h3").textContent,
    price: card.querySelector(".card-label span").textContent,
  }];
}));

let activeZone = "console";
let activeTrip = "daily";
let mode = "zone";
let previousMotion = [];
let deckMotion = [];

function selectZone(key, animate) {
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
    if (control.matches("button")) control.setAttribute("aria-pressed", String(control.dataset.zone === key));
  }

  if (animate && !reduction.matches && typeof zoneImage.animate === "function") {
    previousMotion = [
      zoneImage.animate(
        [{ opacity: 0.48, transform: "scale(1.022)" }, { opacity: 1, transform: "none" }],
        { duration: 260, easing: motionEase },
      ),
      zoneStory.animate(
        [{ opacity: 0.6, transform: "translateY(7px)" }, { opacity: 1, transform: "none" }],
        { duration: 220, easing: motionEase },
      ),
    ];
  }
}

function makePreview(product) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  const photo = document.createElement("img");
  const copy = document.createElement("span");
  const name = document.createElement("strong");
  const price = document.createElement("small");

  link.href = product.href;
  photo.src = product.image;
  photo.alt = "";
  photo.width = 52;
  photo.height = 46;
  name.textContent = product.name;
  price.textContent = product.price;
  copy.append(name, price);
  link.append(photo, copy);
  item.append(link);
  return item;
}

function renderDeck(animate = false) {
  const scenario = mode === "trip";
  const selection = scenario ? trips[activeTrip] : {
    label: zones[activeZone].label,
    zones: [activeZone],
    products: offers[activeZone],
  };
  for (const button of modeButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
  }
  for (const button of tripButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.trip === activeTrip));
  }
  tripOptions.hidden = !scenario;
  deckHint.hidden = scenario;

  for (const pin of heroPins) {
    pin.classList.toggle("is-active", selection.zones.includes(pin.dataset.zone));
    if (!scenario && pin.dataset.zone === activeZone) pin.setAttribute("aria-current", "true");
    else pin.removeAttribute("aria-current");
  }
  const focused = Array.from(heroPins).find(pin => pin.dataset.zone === selection.zones[0]);
  beacon.style.left = focused.style.getPropertyValue("--x");
  beacon.style.top = focused.style.getPropertyValue("--y");
  deckTitle.textContent = selection.label;
  deckProducts.replaceChildren(...selection.products.map(slug => makePreview(productInfo.get(slug))));

  deckMotion.forEach(animation => animation.cancel());
  deckMotion = [];
  if (animate && !reduction.matches && typeof deckProducts.animate === "function") {
    deckMotion = [
      beacon.animate(
        [{ opacity: 0.9, transform: "scale(.78)" }, { opacity: 0.55, transform: "scale(1)" }],
        { duration: 270, easing: motionEase },
      ),
      deckProducts.animate(
        [{ opacity: 0.66, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }],
        { duration: 190, easing: motionEase },
      ),
    ];
  }
}

for (const control of zoneControls) {
  control.addEventListener("click", event => {
    const fromHero = control.matches("a");
    if (fromHero) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
    }
    if (mode !== "zone" || activeZone !== control.dataset.zone) {
      mode = "zone";
      selectZone(control.dataset.zone, event.detail > 0);
      renderDeck(event.detail > 0);
    }
    if (fromHero && deckProducts.getBoundingClientRect().top + 36 > window.innerHeight) {
      deck.scrollIntoView({ block: "nearest", behavior: reduction.matches || event.detail === 0 ? "instant" : "smooth" });
    }
  });
}
for (const button of modeButtons) {
  button.addEventListener("click", event => {
    if (mode === button.dataset.mode) return;
    mode = button.dataset.mode;
    renderDeck(event.detail > 0);
  });
}
for (const button of tripButtons) {
  button.addEventListener("click", event => {
    if (activeTrip === button.dataset.trip) return;
    activeTrip = button.dataset.trip;
    renderDeck(event.detail > 0);
  });
}
renderDeck();
deck.hidden = false;
beacon.hidden = false;
document.querySelector(".zone-options").hidden = false;

const filters = document.querySelectorAll("[data-filter]");
const counter = document.querySelector(".catalog-count");
const pluralRules = new Intl.PluralRules("ru");
const productNoun = { one: "товар", few: "товара", many: "товаров", other: "товара" };

for (const filter of filters) {
  filter.addEventListener("click", () => {
    const key = filter.dataset.filter;
    let visible = 0;
    for (const product of catalogCards) {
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
