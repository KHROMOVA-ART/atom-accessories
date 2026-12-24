const zones = {
  dashboard: {
    label: "Приборная панель",
    title: "Управление под рукой",
    description: "Магнитный держатель фиксирует смартфон, а физическая шайба управляет медиа.",
    image: "concepts/phone-dock.jpg",
    crop: "left",
    alt: "Док в центральной консоли",
    product: "dashboard-modules",
    action: "Смотреть док и медиаконтроллер",
  },
  console: {
    label: "Центральная консоль",
    title: "Всё на своём месте",
    description: "Органайзер держит очки и ключи под рукой. Складной поднос даёт место для перекуса на стоянке.",
    image: "concepts/interior.jpg",
    alt: "Центральная консоль Атома с вкладышем в подстаканнике",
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
const deckStatus = deck.querySelector("#deck-title");
const deckProducts = deck.querySelector(".deck-products");
const beacon = document.querySelector(".zone-beacon");
const motionEase = "cubic-bezier(.16, 1, .3, 1)";

const offers = {
  dashboard: ["dashboard-modules", "avatar", "charging-station"],
  console: ["console", "cup", "tray"],
  seats: ["seat", "tablet", "bag-holder"],
  cargo: ["cargo-modules"],
};

const trips = {
  daily: { label: "На каждый день", zones: ["console", "dashboard"], products: ["cup", "dashboard-modules", "console"] },
  family: { label: "С детьми", zones: ["seats", "console"], products: ["seat", "tablet", "steering-toy"] },
  travel: { label: "В поездку", zones: ["cargo", "dashboard"], products: ["cargo-modules", "dashboard-modules", "mats"] },
};

function productSlug(href) {
  return new URL(href).pathname.split("/").filter(Boolean).at(-1);
}

const productInfo = new Map(Array.from(catalogCards, card => {
  const link = card.querySelector("a");
  const photo = card.querySelector("img");
  return [card.dataset.product || productSlug(link.href), {
    href: link.href,
    image: photo.getAttribute("src"),
    imageWidth: Number(photo.getAttribute("width")),
    imageHeight: Number(photo.getAttribute("height")),
    crop: photo.parentElement.dataset.crop,
    name: card.querySelector("h3").textContent,
    price: card.querySelector(".card-label span").textContent,
    description: card.dataset.description,
  }];
}));

let activeZone = "console";
let activeTrip = "daily";
let mode = "zone";
let previousMotion = [];
let deckMotion = [];

function setPhotoCrop(container, crop) {
  if (crop) container.dataset.crop = crop;
  else delete container.dataset.crop;
}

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
  setPhotoCrop(zoneImage.parentElement, zone.crop);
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
  const thumb = document.createElement("span");
  const photo = document.createElement("img");
  const copy = document.createElement("span");
  const name = document.createElement("strong");
  const price = document.createElement("small");

  link.href = product.href;
  thumb.className = "deck-thumb";
  setPhotoCrop(thumb, product.crop);
  photo.src = product.image;
  photo.alt = "";
  photo.width = product.imageWidth;
  photo.height = product.imageHeight;
  name.textContent = product.name;
  price.textContent = product.price;
  copy.append(name, price);
  thumb.append(photo);
  link.append(thumb, copy);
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
  deckStatus.textContent = `Подбор аксессуаров: ${selection.label}`;
  deckProducts.replaceChildren(...selection.products.map(slug => makePreview(productInfo.get(slug))));
  deckProducts.scrollLeft = 0;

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

function updateCatalogCount(count) {
  counter.textContent = `${count} ${productNoun[pluralRules.select(count)]}`;
}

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
    updateCatalogCount(visible);
  });
}
updateCatalogCount(catalogCards.length);
document.querySelector(".catalog-controls").hidden = false;

const kitRecommendations = {
  cup: ["console", "tray", "mats"],
  seat: ["tablet", "tray", "mats"],
  "dashboard-modules": ["avatar", "visor", "console"],
  "cargo-modules": ["mats", "console", "tray"],
  console: ["cup", "tray", "visor"],
  tablet: ["seat", "tray", "mats"],
  avatar: ["dashboard-modules", "visor", "cup"],
  mats: ["cargo-modules", "seat", "cup"],
  visor: ["console", "cup", "dashboard-modules"],
  tray: ["cup", "console", "mats"],
};

const kitReasons = {
  cup: "Чтобы стакан или бутылка держались в подстаканнике.",
  seat: "Чтобы игрушки и салфетки были рядом на заднем ряду.",
  "dashboard-modules": "Чтобы телефон был под рукой за рулём.",
  "cargo-modules": "Чтобы сумки и коробки оставались на месте в багажнике.",
  console: "Место для ключей, кабеля и других мелочей.",
  tablet: "Чтобы пассажиры могли смотреть видео, не держа экран в руках.",
  avatar: "Чтобы добавить свой аватар на экран Атома.",
  mats: "Чтобы вода и грязь с обуви не попадали на пол.",
  visor: "Чтобы очки и парковочная карта всегда были под рукой.",
  tray: "Поверхность для перекуса на стоянке.",
};

function installKitLinks() {
  for (const card of document.querySelectorAll(".featured .card, .products .card")) {
    const slug = productSlug(card.firstElementChild.href);
    if (!Object.hasOwn(kitRecommendations, slug)) continue;
    const link = document.createElement("a");
    link.className = "card-kit";
    link.href = `?kit=${encodeURIComponent(slug)}`;
    link.setAttribute("aria-label", `Дополнить комплект: ${productInfo.get(slug).name}`);
    link.innerHTML = 'Дополнить комплект <svg aria-hidden="true"><use href="#i-plus"/></svg>';
    card.classList.add("has-kit");
    card.append(link);
  }
}

function showStorePage(page) {
  document.querySelector(".skip").href = `#${page.id}`;
  for (const link of document.querySelectorAll('.navigation a, .footer a[href="#catalog"]')) {
    link.href = `./${link.hash}`;
  }
  document.getElementById("main").hidden = true;
  page.hidden = false;
}

function showProduct(product) {
  document.title = `${product.name} · Аксессуары Атома`;
  document.getElementById("product-title").textContent = product.name;
  document.getElementById("product-description").textContent = product.description;
  document.getElementById("product-price").textContent = product.price;
  const image = document.getElementById("product-image");
  image.width = product.imageWidth;
  image.height = product.imageHeight;
  image.src = product.image;
  image.alt = product.name;
  setPhotoCrop(image.parentElement, product.crop);
  showStorePage(document.getElementById("product-page"));
}

function showKit(slug, url) {
  const kit = document.getElementById("kit");
  const base = productInfo.get(slug);
  const recommendations = kitRecommendations[slug].filter(id => productInfo.has(id));
  const selected = new Set(url.searchParams.getAll("add").filter(id => recommendations.includes(id)));
  const offerList = document.getElementById("kit-offers");
  const template = document.getElementById("kit-offer-template");
  const summaryList = document.getElementById("kit-items");
  const total = document.getElementById("kit-total");
  const share = document.getElementById("kit-share");
  const shareField = document.getElementById("kit-share-field");
  const status = document.getElementById("kit-share-status");
  const numberFormat = new Intl.NumberFormat("ru-RU");

  const baseImage = document.getElementById("kit-base-image");
  baseImage.width = base.imageWidth;
  baseImage.height = base.imageHeight;
  baseImage.src = base.image;
  setPhotoCrop(baseImage.parentElement, base.crop);
  document.getElementById("kit-base-title").textContent = base.name;
  document.getElementById("kit-base-price").textContent = base.price;
  document.getElementById("kit-skip").href = base.href;

  function renderSummary() {
    const products = [base, ...recommendations.filter(id => selected.has(id)).map(id => productInfo.get(id))];
    summaryList.replaceChildren(...products.map(product => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = product.href;
      link.textContent = product.name;
      const price = document.createElement("span");
      price.textContent = product.price;
      item.append(link, price);
      return item;
    }));
    const sum = products.reduce((amount, product) => amount + Number(product.price.replace(/\D/g, "")), 0);
    total.textContent = `${numberFormat.format(sum)} ₽`;
  }

  function kitUrl() {
    const link = new URL(location.pathname, location.origin);
    link.searchParams.set("kit", slug);
    for (const id of recommendations) {
      if (selected.has(id)) link.searchParams.append("add", id);
    }
    return link;
  }

  for (const id of recommendations) {
    const product = productInfo.get(id);
    const offer = template.content.cloneNode(true);
    const title = offer.querySelector("h3");
    const checkbox = offer.querySelector("input");
    const buttonText = offer.querySelector(".kit-toggle-ui span");
    const icon = offer.querySelector("use");
    title.textContent = product.name;
    title.id = `kit-offer-${id}`;
    checkbox.setAttribute("aria-labelledby", title.id);
    const image = offer.querySelector("img");
    image.width = product.imageWidth;
    image.height = product.imageHeight;
    image.src = product.image;
    setPhotoCrop(image.parentElement, product.crop);
    offer.querySelector(".kit-reason").textContent = kitReasons[id];
    offer.querySelector(".kit-price").textContent = product.price;
    checkbox.checked = selected.has(id);

    function updateToggle() {
      buttonText.textContent = checkbox.checked ? "Добавлено" : "Добавить";
      icon.setAttribute("href", checkbox.checked ? "#i-check" : "#i-plus");
    }

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) selected.add(id);
      else selected.delete(id);
      updateToggle();
      renderSummary();
      history.replaceState(null, "", kitUrl());
      shareField.hidden = true;
      status.textContent = "";
    });
    updateToggle();
    offerList.append(offer);
  }

  share.addEventListener("click", async () => {
    const link = kitUrl().href;
    try {
      await navigator.clipboard.writeText(link);
      status.textContent = "Ссылка скопирована.";
      shareField.hidden = true;
    } catch {
      shareField.value = link;
      shareField.hidden = false;
      shareField.select();
      status.textContent = "Скопируйте ссылку из поля выше.";
    }
  });

  renderSummary();
  document.title = `Дополните комплект · ${base.name} · Атом`;
  showStorePage(kit);
}

const pageUrl = new URL(location.href);
const kitProduct = pageUrl.searchParams.get("kit");
const detailProduct = productInfo.get(pageUrl.searchParams.get("product"));
if (detailProduct?.description) showProduct(detailProduct);
else if (productInfo.has(kitProduct) && Object.hasOwn(kitRecommendations, kitProduct)) showKit(kitProduct, pageUrl);
else installKitLinks();
