const answers = {};
let currentIndex = 0;
let errorMessage = "";

const DISCLAIMER_TEXT =
  "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";

const SET_TITLES = {
  1: "Рутина 1: Нега за масна кожа со пори, црнки и црвени акни (под 14 год.)",
  2: "Рутина 2: Нега за масна кожа со пори и црнки (под 14 год.)",
  3: "Рутина 3: Кратка рутина за масна кожа со акни и дамки (14+ год.)",
  4: "Рутина 4: Целосна рутина за масна кожа со пори и дамки (14+ год.)",
  5: "Рутина 5: Кратка нежна рутина за сува и чувствителна кожа (20+ год.)",
  6: "Рутина 6: Рутина за сува кожа со дамки и акни (20+ год.)",
  basic: "Основна рутина за нега",
};

const PRODUCT_REASONS = {
  1: "Серум за сува и нормална кожа со јојоба и невен за хидратација и здрав сјај.",
  2: "Серум за масна и проблематична кожа со арганово масло, чајно дрво и лаванда.",
  3: "Серум со стабилна форма на витамин Ц и хијалуронска киселина за посјаен тен.",
  4: "Серум со нежна форма на витамин Ц за изедначување на тенот и хидратација.",
  14: "Маска со зелена глина за длабинско чистење на порите кај масна кожа.",
  15: "Пилинг со зелена глина за чистење на пори и помека кожа.",
  16: "Маска со бела глина за сува и чувствителна кожа за хидратација и нега.",
  17: "Пилинг со бела глина за нежно чистење на пори и хидратација.",
  21: "Сапун за лице со активен јаглен за масна кожа и длабинско чистење на пори.",
  23: "Хијалуронска крема со 10% нијацинамид за масна, проблематична или чувствителна кожа.",
  24: "Хијалуронска крема за сува, нормална или чувствителна кожа.",
  39: "Маслен отстранувач што нежно ја чисти нечистотијата и ја остава кожата мека.",
};

// Render the welcome screen with a heading, short intro, and start button.
function start() {
  const app = document.getElementById("app");
  app.replaceChildren();

  const panel = document.createElement("section");
  panel.className = "panel";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Природна козметика · Скопје";

  const heading = document.createElement("h1");
  heading.className = "title";
  heading.textContent = "Советник за нега на кожа";

  const intro = document.createElement("p");
  intro.className = "lead";
  intro.textContent =
    "Одговорете на кратките прашања за да добиете предлог рутина од производи на Pura Perla.";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "btn btn-full";
  button.textContent = "Започни";
  button.addEventListener("click", () => {
    currentIndex = 0;
    errorMessage = "";
    renderQuestion();
  });

  panel.append(eyebrow, heading, intro, button);
  app.appendChild(panel);
}

// Check whether the given question already has a saved answer.
function hasAnswer(question) {
  const value = answers[question.id];
  if (question.multiple) {
    return Array.isArray(value) && value.length > 0;
  }
  return Boolean(value);
}

// Validate the current answer and move forward, or stop early for normal skin.
function goNext(question) {
  if (!hasAnswer(question)) {
    errorMessage = "Изберете барем еден одговор пред да продолжите.";
    renderQuestion();
    return;
  }

  errorMessage = "";

  if (question.id === "skinType" && answers.skinType === "normal") {
    showResult(answers);
    return;
  }

  if (currentIndex + 1 < QUESTIONS.length) {
    currentIndex += 1;
    renderQuestion();
  } else {
    showResult(answers);
  }
}

// Toggle or select an answer value for the given question.
function handleOptionClick(question, value) {
  errorMessage = "";

  if (question.multiple) {
    const existing = Array.isArray(answers[question.id]) ? answers[question.id] : [];
    answers[question.id] = existing.includes(value)
      ? existing.filter((item) => item !== value)
      : [...existing, value];
    renderQuestion();
    return;
  }

  answers[question.id] = value;
  goNext(question);
}

// Render one question screen with progress, Back navigation, and validation.
function renderQuestion() {
  const app = document.getElementById("app");
  const question = QUESTIONS[currentIndex];
  app.replaceChildren();

  const panel = document.createElement("section");
  panel.className = "panel";

  const progressRow = document.createElement("div");
  progressRow.className = "progress-row";

  const progress = document.createElement("p");
  progress.className = "progress-text";
  progress.textContent = `Прашање ${currentIndex + 1} од ${QUESTIONS.length}`;
  progressRow.appendChild(progress);

  const track = document.createElement("div");
  track.className = "progress-track";
  const fill = document.createElement("div");
  fill.className = "progress-fill";
  fill.style.width = `${Math.round(((currentIndex + 1) / QUESTIONS.length) * 100)}%`;
  track.appendChild(fill);

  const group = document.createElement("p");
  group.className = "eyebrow";
  group.textContent = question.group;

  const heading = document.createElement("h1");
  heading.className = "title";
  heading.textContent = question.text;

  panel.append(progressRow, track, group, heading);

  if (question.multiple) {
    const note = document.createElement("p");
    note.className = "helper-note";
    note.textContent = "Можете да изберете повеќе одговори.";
    panel.appendChild(note);
  }

  const list = document.createElement("div");
  list.className = "options";

  question.options.forEach((option) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn option-btn";
    btn.textContent = option.label;

    const current = answers[question.id];
    const isSelected = question.multiple
      ? Array.isArray(current) && current.includes(option.value)
      : current === option.value;
    btn.setAttribute("aria-pressed", String(isSelected));

    btn.addEventListener("click", () => handleOptionClick(question, option.value));
    list.appendChild(btn);
  });

  panel.appendChild(list);

  if (errorMessage) {
    const err = document.createElement("p");
    err.className = "error-message";
    err.setAttribute("role", "alert");
    err.textContent = errorMessage;
    panel.appendChild(err);
  }

  const controls = document.createElement("div");
  controls.className = "controls";

  if (currentIndex > 0) {
    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "btn btn-secondary";
    backBtn.textContent = "Назад";
    backBtn.addEventListener("click", () => {
      errorMessage = "";
      currentIndex -= 1;
      renderQuestion();
    });
    controls.appendChild(backBtn);
  }

  if (question.multiple) {
    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "btn";
    nextBtn.textContent = "Продолжи";
    nextBtn.addEventListener("click", () => goNext(question));
    controls.appendChild(nextBtn);
  }

  panel.appendChild(controls);
  app.appendChild(panel);
}

// Convert quiz answers into boolean flags matching FLAGS in rules.js.
function getFlags(userAnswers) {
  const safeAnswers = userAnswers || {};
  const problems = Array.isArray(safeAnswers.problems) ? safeAnswers.problems : [];

  return {
    oily: safeAnswers.skinType === "oily",
    dry: safeAnswers.skinType === "dry",
    tight: safeAnswers.afterWash === "tight" || safeAnswers.afterWash === "partly-tight",
    sensitive: safeAnswers.sensitivity === "often" || safeAnswers.sensitivity === "very",
    pores: problems.includes("pores"),
    peeling: problems.includes("dry-peeling"),
    spots: problems.includes("pigment-spots") || problems.includes("acne-marks"),
    blackheads: Boolean(safeAnswers.blackheads) && safeAnswers.blackheads !== "no",
    acneRed: safeAnswers.acne === "red",
    acneWhiteOrNone: safeAnswers.acne === "white" || safeAnswers.acne === "none",
    anyAcne:
      problems.includes("acne") ||
      (Boolean(safeAnswers.acne) && safeAnswers.acne !== "none"),
    under14: safeAnswers.age === "under-14",
    over20:
      Boolean(safeAnswers.age) &&
      safeAnswers.age !== "under-14" &&
      safeAnswers.age !== "14-20",
    shortRoutine: safeAnswers.routineTime === "2-3-min",
    longRoutine: safeAnswers.routineTime === "10-min",
  };
}

// Find a product record in PRODUCTS by its numeric or string id.
function findProductById(id) {
  if (typeof PRODUCTS === "undefined" || !Array.isArray(PRODUCTS)) {
    return null;
  }
  return PRODUCTS.find((item) => item.id === id) || null;
}

// Return a short Macedonian explanation based on real product data.
function buildReason(product) {
  if (product && PRODUCT_REASONS[product.id]) {
    return PRODUCT_REASONS[product.id];
  }
  return "Дел од препорачаната рутина за вашите одговори.";
}

// Convert a list of product IDs into full PRODUCTS objects with a short reason.
function hydrateProducts(productIds) {
  if (!Array.isArray(productIds)) {
    return [];
  }
  return productIds
    .map((id) => findProductById(id))
    .filter(Boolean)
    .map((product) => ({
      ...product,
      why: buildReason(product),
    }));
}

// Pick the matching routine from ROUTINE_SETS (order 1, 2, 3, 4, 6, 5) or BASIC_ROUTINE.
function getRoutine(userAnswers) {
  const safeAnswers = userAnswers || {};
  const flags = getFlags(safeAnswers);

  if (safeAnswers.skinType === "normal") {
    return {
      id: BASIC_ROUTINE.id,
      mode: "normal",
      title: "Основна рутина за нормална кожа",
      note: "Вашата кожа е нормална, затоа нема потреба од дополнителни прашања. Доволна е едноставна основна рутина за хидратација и нега.",
      flags,
      products: hydrateProducts(BASIC_ROUTINE.products),
      missing: Array.isArray(BASIC_ROUTINE.missing) ? BASIC_ROUTINE.missing : [],
    };
  }

  const matchedSet = ROUTINE_SETS.find((set) => {
    const needsMet = set.needs.every((flag) => flags[flag] === true);
    const hasBlockedFlag = set.mustNot.some((flag) => flags[flag] === true);
    return needsMet && !hasBlockedFlag;
  });

  const chosen = matchedSet || BASIC_ROUTINE;
  const note = matchedSet
    ? "Избраните производи одговараат на комбинацијата од вашите одговори."
    : "Оваа основна рутина е препорачан избор за вашите одговори.";

  return {
    id: chosen.id,
    mode: chosen.id === "basic" ? "basic" : "routine",
    title: SET_TITLES[chosen.id] || SET_TITLES.basic,
    note,
    flags,
    products: hydrateProducts(chosen.products),
    missing: Array.isArray(chosen.missing) ? chosen.missing : [],
  };
}

// Translate starter-kit missing product labels into Macedonian for display.
function translateMissingItem(text) {
  if (typeof text === "string" && text.toLowerCase().includes("lavender soap")) {
    return "Сапун од лаванда (моментално не е достапен во продавницата)";
  }
  return text;
}

// Create a safe fallback box when a product image is missing or fails to load.
function createImageFallback(productName) {
  const fallback = document.createElement("div");
  fallback.className = "image-fallback";
  fallback.textContent = productName || "Pura Perla";
  return fallback;
}

// Build one product card element using createElement and textContent only.
function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const media = document.createElement("div");
  media.className = "product-media";

  if (product.image) {
    const img = document.createElement("img");
    img.className = "product-image";
    img.src = product.image;
    img.alt = product.name;
    img.loading = "lazy";
    img.addEventListener("error", () => {
      media.replaceChildren(createImageFallback(product.name));
    });
    media.appendChild(img);
  } else {
    media.appendChild(createImageFallback(product.name));
  }

  const body = document.createElement("div");
  body.className = "product-body";

  const meta = document.createElement("div");
  meta.className = "product-meta";

  if (product.collection) {
    const collectionBadge = document.createElement("span");
    collectionBadge.className = "badge badge-collection";
    collectionBadge.textContent = product.collection;
    meta.appendChild(collectionBadge);
  }

  if (!product.inStock) {
    const stockBadge = document.createElement("span");
    stockBadge.className = "badge badge-stock-out";
    stockBadge.textContent = "Нема на залиха";
    meta.appendChild(stockBadge);
  }

  const title = document.createElement("h2");
  title.className = "product-title";
  title.textContent = product.name;

  const reason = document.createElement("p");
  reason.className = "product-reason";
  reason.textContent = product.why;

  body.append(meta, title, reason);

  if (typeof product.price === "number" && product.price > 0) {
    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `ориентациона цена: ${product.price} ден.`;
    body.appendChild(price);
  }

  if (product.url) {
    const actions = document.createElement("div");
    actions.className = "product-actions";

    const link = document.createElement("a");
    link.className = "btn product-link";
    link.href = product.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Види на puraperla.mk";

    actions.appendChild(link);
    body.appendChild(actions);
  }

  card.append(media, body);
  return card;
}

// Fetch live weather for a city via Open-Meteo, falling back to SAMPLE_WEATHER.
async function getWeather(cityName) {
  const cleanCity = cityName.trim();
  if (!cleanCity) {
    return { ...SAMPLE_WEATHER };
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1&language=mk`;
    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) {
      throw new Error(`Geocoding failed: ${geoResponse.status}`);
    }

    const geoData = await geoResponse.json();
    if (!Array.isArray(geoData.results) || geoData.results.length === 0) {
      throw new Error("City not found");
    }

    const place = geoData.results[0];
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m&daily=uv_index_max&timezone=auto`;
    const weatherResponse = await fetch(forecastUrl);
    if (!weatherResponse.ok) {
      throw new Error(`Forecast failed: ${weatherResponse.status}`);
    }

    const weatherData = await weatherResponse.json();
    const uvArray = weatherData.daily && Array.isArray(weatherData.daily.uv_index_max)
      ? weatherData.daily.uv_index_max
      : [];

    return {
      city: place.name || cleanCity,
      temperature: Math.round(weatherData.current.temperature_2m),
      humidity: Math.round(weatherData.current.relative_humidity_2m),
      uvIndexMax: typeof uvArray[0] === "number" ? Math.round(uvArray[0]) : 0,
      isSample: false,
    };
  } catch (error) {
    console.warn("Weather API fallback to SAMPLE_WEATHER:", error);
    return { ...SAMPLE_WEATHER };
  }
}

// Build one simple general-care skin tip based on weather values.
function getSkinTip(weather) {
  if (weather.uvIndexMax >= 6) {
    return "UV индексот е висок — не заборавајте дневна заштита од сонце и лесна хидратација.";
  }
  if (weather.temperature <= 5) {
    return "Студено време — фокусирајте се на богата хидратација за да ја заштитите кожата од сушење.";
  }
  if (weather.temperature >= 28) {
    return "Топло време — изберете лесно чистење и полесни текстури во текот на денот.";
  }
  if (weather.humidity < 40) {
    return "Воздухот е сув — нанесете хидратантна нега на благо влажна кожа.";
  }
  if (weather.humidity >= 75) {
    return "Влажноста е висока — темелното и нежно чистење помага кожата да остане свежа.";
  }
  return "Умерено време — одржувајте ја вашата редовна рутина за чистење и хидратација.";
}

// Fill the weather output area with stats, tip, and optional sample-data notice.
function renderWeatherOutput(container, weather) {
  container.replaceChildren();

  const stats = document.createElement("p");
  stats.className = "weather-stats";
  stats.textContent = `${weather.city}: ${weather.temperature}°C · Влажност ${weather.humidity}% · UV ${weather.uvIndexMax}`;

  const tip = document.createElement("p");
  tip.className = "weather-tip";
  tip.textContent = getSkinTip(weather);

  container.append(stats, tip);

  if (weather.isSample) {
    const sampleNote = document.createElement("p");
    sampleNote.className = "weather-note";
    sampleNote.textContent =
      "Прикажани се пример-податоци (sample data) за Скопје затоа што врската до сервисот не беше достапна.";
    container.appendChild(sampleNote);
  }
}

// Build the optional Open-Meteo skin-weather tip widget for the result screen.
function createWeatherWidget() {
  const section = document.createElement("section");
  section.className = "weather-card";

  const title = document.createElement("h2");
  title.className = "weather-title";
  title.textContent = "Совет според времето";

  const desc = document.createElement("p");
  desc.className = "product-reason";
  desc.textContent = "Внесете град за краток совет за нега според моменталното време.";

  const form = document.createElement("form");
  form.className = "weather-form";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "weather-input";
  input.placeholder = "пр. Скопје";
  input.value = "Скопје";
  input.setAttribute("aria-label", "Град за временска прогноза");

  const button = document.createElement("button");
  button.type = "submit";
  button.className = "btn btn-secondary";
  button.textContent = "Провери време";

  const output = document.createElement("div");
  output.className = "weather-output";
  output.hidden = true;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    output.hidden = false;
    output.replaceChildren();

    const loading = document.createElement("p");
    loading.className = "weather-tip";
    loading.textContent = "Се вчитува…";
    output.appendChild(loading);

    const weather = await getWeather(input.value);
    renderWeatherOutput(output, weather);
  });

  const credit = document.createElement("p");
  credit.className = "weather-credit";
  credit.textContent = "Weather data by Open-Meteo.com";

  form.append(input, button);
  section.append(title, desc, form, output, credit);
  return section;
}

// Clear quiz state and return to the welcome screen.
function resetAdvisor() {
  Object.keys(answers).forEach((key) => delete answers[key]);
  currentIndex = 0;
  errorMessage = "";
  start();
}

// Render the result screen with product cards, weather tip, disclaimer, and reset.
function showResult(userAnswers) {
  const routine = getRoutine(userAnswers);
  console.log("answers:", userAnswers);
  console.log("flags:", routine.flags);
  console.log("routine:", routine);

  const app = document.getElementById("app");
  app.replaceChildren();

  const header = document.createElement("section");
  header.className = "panel result-header";

  const eyebrow = document.createElement("p");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = "Ваша препорака";

  const heading = document.createElement("h1");
  heading.className = "title";
  heading.textContent = routine.title;

  const note = document.createElement("p");
  note.className = "lead";
  note.textContent = routine.note;

  header.append(eyebrow, heading, note);
  app.appendChild(header);

  const cards = document.createElement("div");
  cards.className = "routine-cards";
  routine.products.forEach((product) => {
    cards.appendChild(createProductCard(product));
  });
  app.appendChild(cards);

  if (Array.isArray(routine.missing) && routine.missing.length > 0) {
    const missingBox = document.createElement("p");
    missingBox.className = "missing-note";
    const missingLabels = routine.missing.map((item) => translateMissingItem(item)).join(", ");
    missingBox.textContent = `Забелешка: Овој сет вклучува и производ што сè уште го нема во продавницата — ${missingLabels}.`;
    app.appendChild(missingBox);
  }

  app.appendChild(createWeatherWidget());

  const disclaimer = document.createElement("p");
  disclaimer.className = "disclaimer";
  disclaimer.textContent = DISCLAIMER_TEXT;
  app.appendChild(disclaimer);

  const restartRow = document.createElement("div");
  restartRow.className = "restart-row";

  const restartBtn = document.createElement("button");
  restartBtn.type = "button";
  restartBtn.className = "btn";
  restartBtn.textContent = "Почни одново";
  restartBtn.addEventListener("click", resetAdvisor);

  restartRow.appendChild(restartBtn);
  app.appendChild(restartRow);
}

start();
