const DRIVE_VIDEO = "https://cdn.pixabay.com/video/2021/09/13/88481-606110665_large.mp4";
const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1600&q=80";
const STORAGE_KEY = "astra-motors-cars-v1";
const LIKES_KEY = "astra-motors-likes-v1";
const ADMIN_KEY = "astra-motors-admin-v1";
const DATABASE_KEY = "astra-motors-database-v1";
const API_BASE_URL = window.SHOWROOM_API_BASE || "http://127.0.0.1:8001";
const DEFAULT_ADMIN_DETAILS = window.DEFAULT_ADMIN_DETAILS || {
  id: "admin-01",
  name: "Astra Motors Admin",
  username: "admin",
  password: "neon@123",
  email: "admin@astramotors.in",
  phone: "+91 98765 43210",
  role: "Showroom Director"
};
const DEFAULT_CARS = Array.isArray(window.DEFAULT_PRODUCTS) && window.DEFAULT_PRODUCTS.length
  ? window.DEFAULT_PRODUCTS
  : [
    {
      id: "bmw-m4",
      name: "BMW M4 Competition",
      priceLabel: "₹1.20 Cr",
      price: 12000000,
      horsepower: 503,
      topSpeed: 290,
      fuel: "Petrol",
      mileageValue: 10.2,
      mileageLabel: "10.2 km/l",
      engine: "3.0L Twin-turbo inline-6",
      torque: "650 Nm",
      transmission: "8-speed M Steptronic",
      acceleration: "0-100 km/h in 3.8 sec",
      bodyType: "Coupe",
      category: "Performance",
      images: [
        "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1800&q=80",
        "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1800&q=80",
        "https://images.unsplash.com/photo-1556189250-72ba954cfc2b?auto=format&fit=crop&w=1800&q=80"
      ],
      interiors: [
        "https://images.unsplash.com/photo-1549924231-f129b911e442?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1502161254066-6c74afbf07aa?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80"
      ],
      features: ["M carbon bucket cockpit", "Adaptive M suspension", "Laser light signature", "Track telemetry mode"],
      video: DRIVE_VIDEO
    }
  ];

function createDefaultDatabaseState() {
  return {
    products: cloneCars(DEFAULT_CARS),
    admin: { ...DEFAULT_ADMIN_DETAILS },
    createdAt: new Date().toISOString()
  };
}

function ensureDatabase() {
  try {
    const stored = localStorage.getItem(DATABASE_KEY);
    if (!stored) {
      const fresh = createDefaultDatabaseState();
      localStorage.setItem(DATABASE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    const parsed = JSON.parse(stored);
    if (!parsed || !Array.isArray(parsed.products) || !parsed.admin) {
      const fresh = createDefaultDatabaseState();
      localStorage.setItem(DATABASE_KEY, JSON.stringify(fresh));
      return fresh;
    }

    return parsed;
  } catch {
    const fresh = createDefaultDatabaseState();
    localStorage.setItem(DATABASE_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

function saveDatabaseState(state) {
  localStorage.setItem(DATABASE_KEY, JSON.stringify(state));
}

async function apiRequest(endpoint, options = {}) {
  try {
    const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        Accept: "application/json",
        ...(options.headers || {})
      },
      ...options
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    return contentType.includes("application/json") ? response.json() : response.text();
  } catch (error) {
    console.warn("Backend sync unavailable:", error.message);
    return null;
  }
}

async function syncDatabaseFromApi() {
  try {
    const [cars, admin] = await Promise.all([
      apiRequest("/api/cars"),
      apiRequest("/api/admin")
    ]);

    if (Array.isArray(cars)) {
      const state = ensureDatabase();
      const nextState = {
        ...state,
        products: cloneCars(cars),
        createdAt: new Date().toISOString()
      };
      if (admin && admin.username) {
        nextState.admin = { ...DEFAULT_ADMIN_DETAILS, ...(admin || {}) };
      }
      saveDatabaseState(nextState);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState.products));
    }

    if (admin && admin.username) {
      const state = ensureDatabase();
      state.admin = { ...DEFAULT_ADMIN_DETAILS, ...(state.admin || {}), ...(admin || {}) };
      saveDatabaseState(state);
    }
  } catch (error) {
    console.warn("Unable to sync showroom database from API:", error.message);
  }
}

window.syncDatabaseFromApi = syncDatabaseFromApi;

function getAdminProfile() {
  const state = ensureDatabase();
  return { ...DEFAULT_ADMIN_DETAILS, ...(state.admin || {}) };
}

function saveAdminProfile(profile) {
  const state = ensureDatabase();
  state.admin = { ...DEFAULT_ADMIN_DETAILS, ...(state.admin || {}), ...(profile || {}) };
  saveDatabaseState(state);
  apiRequest("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ admin: state.admin })
  });
}

function resetShowroomDatabase() {
  const state = createDefaultDatabaseState();
  saveDatabaseState(state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.products));
  apiRequest("/api/admin/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reset: true })
  });
  return state;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function cloneCars(cars) {
  return JSON.parse(JSON.stringify(cars));
}

function normalizeCarData(car, index = 0) {
  if (!car || typeof car !== "object") return car;

  const price = Number(car.price || 0);
  const fuel = car.fuel || "Petrol";
  const bodyType = car.bodyType || "SUV";
  const mileageValue = Number(car.mileageValue || 0);

  const normalized = {
    ...car,
    id: car.id || slugify(`${car.brand || "car"}-${car.name || `model-${index + 1}`}`),
    name: car.name || `Car ${index + 1}`,
    price: Number.isFinite(price) ? price : 0,
    horsepower: Number(car.horsepower || 0),
    topSpeed: Number(car.topSpeed || 0),
    fuel,
    bodyType,
    category: car.category || bodyType,
    mileageValue: Number.isFinite(mileageValue) ? mileageValue : 0,
    images: Array.isArray(car.images) && car.images.length ? car.images : [FALLBACK_IMAGE],
    interiors: Array.isArray(car.interiors) && car.interiors.length ? car.interiors : DEFAULT_INTERIORS,
    features: Array.isArray(car.features) && car.features.length ? car.features : ["Premium cabin", "Adaptive drive", "Driver assistance"],
    priceLabel: typeof car.priceLabel === "string" && car.priceLabel.includes("₹") && !/[âÃ�]/.test(car.priceLabel)
      ? car.priceLabel
      : formatPriceLabel(Number(car.price || 0)),
    mileageLabel: typeof car.mileageLabel === "string" && !/[âÃ�]/.test(car.mileageLabel)
      ? car.mileageLabel
      : buildMileageLabel(Number(car.mileageValue || 0), fuel)
  };

  return normalized;
}

function getCars() {
  const state = ensureDatabase();
  const cars = Array.isArray(state.products) ? state.products : cloneCars(DEFAULT_CARS);
  const normalizedCars = cars.map((car, index) => normalizeCarData(car, index));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizedCars));
  state.products = normalizedCars;
  saveDatabaseState(state);
  return cloneCars(normalizedCars);
}

function saveCars(cars) {
  const state = ensureDatabase();
  state.products = cloneCars(cars);
  saveDatabaseState(state);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.products));
}

function getLikes() {
  try {
    return JSON.parse(localStorage.getItem(LIKES_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLikes(likes) {
  localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
}

function formatRupees(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(Math.max(0, Number(value) || 0));
}

function carImage(car) {
  return car.images && car.images.length ? car.images[0] : FALLBACK_IMAGE;
}

function initTheme() {
  const savedTheme = localStorage.getItem("astra-theme") || "dark";
  document.body.classList.toggle("light-theme", savedTheme === "light");

  const button = document.getElementById("themeToggle");
  if (!button) return;

  button.addEventListener("click", () => {
    const light = document.body.classList.toggle("light-theme");
    localStorage.setItem("astra-theme", light ? "light" : "dark");
  });
}

function initLoader() {
  const loader = document.getElementById("loader");
  if (!loader) return;
  window.setTimeout(() => loader.classList.add("hidden"), 650);
}

function initCursor() {
  const dot = document.querySelector(".cursor-dot");
  const ring = document.querySelector(".cursor-ring");
  if (!dot || !ring || window.matchMedia("(pointer: coarse)").matches) return;

  let ringX = 0;
  let ringY = 0;
  let mouseX = 0;
  let mouseY = 0;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });

  function animateRing() {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(animateRing);
  }
  animateRing();
}

function initNav() {
  const header = document.getElementById("siteHeader");
  const nav = document.getElementById("siteNav");
  const navToggle = document.getElementById("navToggle");
  const current = location.pathname.split("/").pop() || "index.html";

  document.querySelectorAll(".site-nav a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === current || (current === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });

  window.addEventListener("scroll", () => {
    header?.classList.toggle("scrolled", window.scrollY > 16);
  }, { passive: true });

  navToggle?.addEventListener("click", () => {
    nav?.classList.toggle("open");
    document.body.classList.toggle("menu-open", nav?.classList.contains("open"));
  });

  nav?.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      nav.classList.remove("open");
      document.body.classList.remove("menu-open");
    }
  });
}

function initReveal() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!revealItems.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach((item) => observer.observe(item));
}

document.addEventListener("DOMContentLoaded", async () => {
  initTheme();
  initLoader();
  initCursor();
  initNav();
  initReveal();
  await syncDatabaseFromApi();

  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "cars") initCarsPage();
  if (page === "details") initDetailsPage();
  if (page === "compare") initComparePage();
  if (page === "emi") initEmiPage();
  if (page === "admin") initAdminPage();
});

function createCarCard(car, options = {}) {
  const likes = getLikes();
  const liked = likes.includes(car.id);
  const card = document.createElement("article");
  card.className = "car-card tilt-card";
  card.innerHTML = `
    <div class="card-media">
      <img src="${carImage(car)}" alt="${car.name}" loading="lazy">
      <span class="price-pill">${car.priceLabel}</span>
      <button class="like-btn ${liked ? "liked" : ""}" type="button" aria-label="Like ${car.name}">${liked ? "Liked" : "Like"}</button>
    </div>
    <div class="card-body">
      <h3>${car.name}</h3>
      <div class="card-specs">
        <span>Horsepower<strong>${car.horsepower} HP</strong></span>
        <span>Top speed<strong>${car.topSpeed} km/h</strong></span>
        <span>Fuel<strong>${car.fuel}</strong></span>
        <span>Mileage<strong>${car.mileageLabel}</strong></span>
      </div>
      <div class="card-actions">
        <a class="btn btn-primary" href="details.html?car=${encodeURIComponent(car.id)}">Details</a>
        <a class="btn btn-ghost" href="emi.html?car=${encodeURIComponent(car.id)}">EMI</a>
      </div>
    </div>
  `;

  card.querySelector(".like-btn").addEventListener("click", (event) => {
    event.preventDefault();
    const nextLikes = getLikes();
    const index = nextLikes.indexOf(car.id);
    if (index >= 0) {
      nextLikes.splice(index, 1);
    } else {
      nextLikes.push(car.id);
    }
    saveLikes(nextLikes);
    const button = event.currentTarget;
    const nowLiked = nextLikes.includes(car.id);
    button.classList.toggle("liked", nowLiked);
    button.textContent = nowLiked ? "Liked" : "Like";
  });

  if (options.compact) card.classList.add("compact-card");
  return card;
}

function applyTilt(container = document) {
  container.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const ry = ((x / rect.width) - 0.5) * 9;
      const rx = ((0.5 - y / rect.height)) * 9;
      card.style.setProperty("--rx", `${rx}deg`);
      card.style.setProperty("--ry", `${ry}deg`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

function initHome() {
  const cars = getCars();
  const featuredGrid = document.getElementById("featuredGrid");
  const heroRail = document.getElementById("heroRail");
  const totalStat = document.getElementById("heroStatTotal");
  const electricStat = document.getElementById("heroStatElectric");
  const powerStat = document.getElementById("heroStatPower");
  const featured = cars.slice(0, 3);

  if (totalStat) totalStat.textContent = `${cars.length}+`;
  if (electricStat) electricStat.textContent = `${cars.filter((car) => car.fuel === "Electric").length}+`;
  if (powerStat) powerStat.textContent = `${Math.max(...cars.map((car) => car.horsepower), 0)} HP`;

  if (!cars.length) {
    if (featuredGrid) featuredGrid.innerHTML = `<p class="empty-state glass-panel">No cars are available right now.</p>`;
    if (heroRail) heroRail.innerHTML = `<div class="rail-info"><h3>No cars available</h3><p>Use the admin panel to add showroom cars.</p></div>`;
    return;
  }

  featured.forEach((car) => featuredGrid?.appendChild(createCarCard(car, { compact: true })));
  applyTilt(featuredGrid || document);

  if (heroRail) {
    let index = 0;
    const renderRail = () => {
      const car = cars[index % cars.length];
      heroRail.innerHTML = `
        <div class="rail-card">
          <img src="${carImage(car)}" alt="${car.name}">
          <div class="rail-info">
            <span>${car.priceLabel}</span>
            <h3>${car.name}</h3>
            <p>${car.horsepower} HP / ${car.topSpeed} km/h / ${car.fuel}</p>
          </div>
        </div>
      `;
      index += 1;
    };
    renderRail();
    window.setInterval(renderRail, 4200);
  }
}

function initCarsPage() {
  const grid = document.getElementById("carGrid");
  const empty = document.getElementById("emptyState");
  const search = document.getElementById("searchInput");
  const fuelFilter = document.getElementById("fuelFilter");
  const bodyFilter = document.getElementById("bodyFilter");
  const sortSelect = document.getElementById("sortSelect");
  const cars = getCars();

  [...new Set(cars.map((car) => car.fuel))].sort().forEach((fuel) => {
    const option = document.createElement("option");
    option.value = fuel;
    option.textContent = fuel;
    fuelFilter?.appendChild(option);
  });

  [...new Set(cars.map((car) => car.bodyType || "SUV"))].sort().forEach((bodyType) => {
    const option = document.createElement("option");
    option.value = bodyType;
    option.textContent = bodyType;
    bodyFilter?.appendChild(option);
  });

  const render = () => {
    let filtered = [...cars];
    const term = search?.value.trim().toLowerCase() || "";
    const fuel = fuelFilter?.value || "all";
    const body = bodyFilter?.value || "all";
    const sort = sortSelect?.value || "featured";

    if (term) filtered = filtered.filter((car) => car.name.toLowerCase().includes(term));
    if (fuel !== "all") filtered = filtered.filter((car) => car.fuel === fuel);
    if (body !== "all") filtered = filtered.filter((car) => (car.bodyType || "SUV") === body);

    filtered.sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "power-high") return b.horsepower - a.horsepower;
      if (sort === "speed-high") return b.topSpeed - a.topSpeed;
      return cars.indexOf(a) - cars.indexOf(b);
    });

    if (!grid) return;
    grid.innerHTML = "";
    filtered.forEach((car) => grid.appendChild(createCarCard(car)));
    applyTilt(grid);
    if (empty) empty.hidden = filtered.length > 0;
  };

  [search, fuelFilter, bodyFilter, sortSelect].forEach((control) => {
    control?.addEventListener("input", render);
    control?.addEventListener("change", render);
  });

  render();
}

function initDetailsPage() {
  const cars = getCars();
  const params = new URLSearchParams(location.search);
  const id = params.get("car") || cars[0]?.id;
  const car = cars.find((item) => item.id === id) || cars[0];
  if (!car) {
    const panel = document.querySelector(".detail-panel");
    if (panel) {
      panel.innerHTML = `
        <p class="eyebrow">Unavailable</p>
        <h1>No car found</h1>
        <p class="hero-copy">Add cars from the admin panel or reset the inventory.</p>
        <a class="btn btn-primary" href="admin.html">Open Admin</a>
      `;
    }
    return;
  }

  document.title = `${car.name} | Astra Motors`;
  const images = car.images?.length ? car.images : [FALLBACK_IMAGE];
  let currentImage = 0;

  const mainImage = document.getElementById("detailMainImage");
  const name = document.getElementById("detailName");
  const price = document.getElementById("detailPrice");
  const fuel = document.getElementById("detailFuel");
  const miniSpecs = document.getElementById("detailMiniSpecs");
  const specList = document.getElementById("specList");
  const featureList = document.getElementById("featureList");
  const interiorGrid = document.getElementById("interiorGrid");
  const bookButton = document.getElementById("bookButton");

  const paintImage = () => {
    if (!mainImage) return;
    mainImage.src = images[currentImage];
    mainImage.alt = `${car.name} image ${currentImage + 1}`;
  };

  paintImage();
  if (name) name.textContent = car.name;
  if (price) price.textContent = car.priceLabel;
  if (fuel) fuel.textContent = car.fuel;
  if (bookButton) bookButton.href = `emi.html?car=${encodeURIComponent(car.id)}`;

  if (miniSpecs) {
    miniSpecs.innerHTML = `
      <span>Power<strong>${car.horsepower} HP</strong></span>
      <span>Top speed<strong>${car.topSpeed} km/h</strong></span>
      <span>Mileage<strong>${car.mileageLabel}</strong></span>
      <span>Engine<strong>${car.engine}</strong></span>
    `;
  }

  const specs = [
    ["Price", car.priceLabel],
    ["Horsepower", `${car.horsepower} HP`],
    ["Top Speed", `${car.topSpeed} km/h`],
    ["Fuel", car.fuel],
    ["Mileage / Range", car.mileageLabel],
    ["Engine", car.engine],
    ["Torque", car.torque || "Performance tuned"],
    ["Transmission", car.transmission || "Automatic"],
    ["Acceleration", car.acceleration || "Track ready"]
  ];

  if (specList) {
    specList.innerHTML = specs.map(([label, value]) => `
      <div>
        <dt>${label}</dt>
        <dd>${value}</dd>
      </div>
    `).join("");
  }

  if (featureList) {
    featureList.innerHTML = (car.features || []).map((feature) => `<li>${feature}</li>`).join("");
  }

  if (interiorGrid) {
    const interiors = car.interiors?.length ? car.interiors : DEFAULT_INTERIORS;
    interiorGrid.innerHTML = interiors.map((image, index) => `
      <img src="${image}" alt="${car.name} interior ${index + 1}" loading="lazy">
    `).join("");
  }

  document.getElementById("prevImage")?.addEventListener("click", () => {
    currentImage = (currentImage - 1 + images.length) % images.length;
    paintImage();
  });

  document.getElementById("nextImage")?.addEventListener("click", () => {
    currentImage = (currentImage + 1) % images.length;
    paintImage();
  });

  document.getElementById("engineButton")?.addEventListener("click", playEngineSound);
}

function playEngineSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const context = new AudioContext();
  const master = context.createGain();
  const growl = context.createOscillator();
  const rumble = context.createOscillator();
  const filter = context.createBiquadFilter();

  growl.type = "sawtooth";
  rumble.type = "square";
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(820, context.currentTime);
  master.gain.setValueAtTime(0.0001, context.currentTime);
  master.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.08);
  master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.35);

  growl.frequency.setValueAtTime(90, context.currentTime);
  growl.frequency.exponentialRampToValueAtTime(520, context.currentTime + 0.64);
  growl.frequency.exponentialRampToValueAtTime(140, context.currentTime + 1.25);
  rumble.frequency.setValueAtTime(45, context.currentTime);
  rumble.frequency.exponentialRampToValueAtTime(92, context.currentTime + 0.45);

  growl.connect(filter);
  rumble.connect(filter);
  filter.connect(master);
  master.connect(context.destination);
  growl.start();
  rumble.start();
  growl.stop(context.currentTime + 1.4);
  rumble.stop(context.currentTime + 1.4);
}

function initComparePage() {
  const cars = getCars();
  const aSelect = document.getElementById("compareA");
  const bSelect = document.getElementById("compareB");
  const cSelect = document.getElementById("compareC");

  if (!cars.length) {
    const table = document.getElementById("compareTable");
    if (table) table.innerHTML = `<p class="empty-state">No cars are available for comparison.</p>`;
    return;
  }

  [aSelect, bSelect, cSelect].forEach((select) => {
    if (!select) return;
    select.innerHTML = "";
    cars.forEach((car) => select.appendChild(new Option(car.name, car.id)));
  });

  if (aSelect && cars[0]) aSelect.value = cars[0].id;
  if (bSelect && cars[1]) bSelect.value = cars[1].id;
  if (cSelect && cars[2]) cSelect.value = cars[2].id;

  const render = () => {
    const selectedCars = [aSelect, bSelect, cSelect]
      .map((select) => cars.find((car) => car.id === select?.value))
      .filter(Boolean);

    const carA = selectedCars[0] || cars[0];
    const carB = selectedCars[1] || cars[1] || cars[0];
    const carC = selectedCars[2] || null;

    renderCompareCards(carA, carB, carC);
    renderCompareTable(carA, carB, carC);
  };

  [aSelect, bSelect, cSelect].forEach((select) => select?.addEventListener("change", render));
  render();
}

function renderCompareCards(carA, carB, carC) {
  const target = document.getElementById("compareCards");
  const cars = [carA, carB, carC].filter(Boolean);
  if (!target || !cars.length) return;

  target.innerHTML = cars.map((car) => `
    <article class="compare-card" style="background-image: url('${carImage(car)}')">
      <h2>${car.name}</h2>
      <p>${car.priceLabel}</p>
    </article>
  `).join("");
}

function renderCompareTable(carA, carB, carC) {
  const target = document.getElementById("compareTable");
  const cars = [carA, carB, carC].filter(Boolean);
  if (!target || cars.length < 2) return;

  const columns = cars;
  const metrics = [
    { name: "Speed", key: "topSpeed", suffix: " km/h", format: (val) => `${val} km/h`, max: Math.max(...cars.map((car) => car.topSpeed), 1) },
    { name: "Mileage", key: "mileageValue", suffix: cars.some((car) => car.fuel === "Electric") ? "" : " km/l", format: (val, car) => `${val}${car.fuel === "Electric" ? "" : " km/l"}`, max: Math.max(...cars.map((car) => car.mileageValue), 1) },
    { name: "Price", key: "price", format: (val) => formatRupees(val), max: Math.max(...cars.map((car) => car.price), 1) },
    { name: "Engine Power", key: "horsepower", suffix: " HP", format: (val) => `${val} HP`, max: Math.max(...cars.map((car) => car.horsepower), 1) }
  ];

  target.innerHTML = metrics.map((metric) => {
    const cells = columns.map((car) => {
      const value = car[metric.key];
      const text = metric.format ? metric.format(value, car) : `${value}${metric.suffix || ""}`;
      const width = metric.max ? (value / metric.max) * 100 : 0;
      return `
        <div class="metric-cell">
          <strong>${text}</strong>
          <div class="bar"><span style="width: ${width}%"></span></div>
        </div>
      `;
    }).join("");

    return `
      <div class="metric-row">
        <div class="metric-name">${metric.name}</div>
        ${cells}
      </div>
    `;
  }).join("");
}

function initEmiPage() {
  const cars = getCars();
  const carSelect = document.getElementById("emiCar");
  const priceInput = document.getElementById("emiPrice");
  const downPayment = document.getElementById("downPayment");
  const monthsRange = document.getElementById("monthsRange");
  const monthLabel = document.getElementById("monthLabel");
  const interestRate = document.getElementById("interestRate");
  const emiAmount = document.getElementById("emiAmount");
  const breakdown = document.getElementById("emiBreakdown");
  const params = new URLSearchParams(location.search);

  if (!cars.length) {
    if (emiAmount) emiAmount.textContent = "No cars";
    if (breakdown) breakdown.innerHTML = `<div><span>Status</span><strong>Add a car in admin</strong></div>`;
    return;
  }

  cars.forEach((car) => carSelect?.appendChild(new Option(car.name, car.id)));
  const requested = params.get("car");
  if (requested && cars.some((car) => car.id === requested) && carSelect) {
    carSelect.value = requested;
  }

  const calculate = () => {
    const car = cars.find((item) => item.id === carSelect?.value) || cars[0];
    if (!car) return;

    const defaultDown = Math.round(car.price * 0.2);
    if (downPayment && !downPayment.value) downPayment.value = defaultDown;
    const down = Math.min(Number(downPayment?.value || 0), car.price - 1);
    const principal = Math.max(0, car.price - down);
    const months = Number(monthsRange?.value || 36);
    const annualRate = Number(interestRate?.value || 9.5);
    const monthlyRate = annualRate / 12 / 100;
    const emi = monthlyRate
      ? principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1)
      : principal / months;
    const totalPayable = emi * months + down;
    const interest = totalPayable - car.price;

    if (priceInput) priceInput.value = car.priceLabel;
    if (monthLabel) monthLabel.textContent = `${months} months`;
    if (emiAmount) emiAmount.textContent = formatRupees(emi);
    if (breakdown) {
      breakdown.innerHTML = `
        <div><span>Loan amount</span><strong>${formatRupees(principal)}</strong></div>
        <div><span>Down payment</span><strong>${formatRupees(down)}</strong></div>
        <div><span>Total interest</span><strong>${formatRupees(interest)}</strong></div>
        <div><span>Total payable</span><strong>${formatRupees(totalPayable)}</strong></div>
      `;
    }
  };

  [carSelect, downPayment, monthsRange, interestRate].forEach((input) => {
    input?.addEventListener("input", calculate);
    input?.addEventListener("change", calculate);
  });

  carSelect?.addEventListener("change", () => {
    const car = cars.find((item) => item.id === carSelect.value);
    if (downPayment && car) downPayment.value = Math.round(car.price * 0.2);
    calculate();
  });

  calculate();
}

function initAdminPage() {
  const loginPanel = document.getElementById("loginPanel");
  const workspace = document.getElementById("adminWorkspace");
  const loginForm = document.getElementById("loginForm");
  const logoutButton = document.getElementById("logoutButton");
  const carForm = document.getElementById("carForm");
  const resetForm = document.getElementById("resetForm");
  const resetInventory = document.getElementById("resetInventory");
  const upload = document.getElementById("imageUpload");
  let uploadedImage = "";

  const setUnlocked = (unlocked) => {
    localStorage.setItem(ADMIN_KEY, unlocked ? "true" : "false");
    if (loginPanel) loginPanel.hidden = unlocked;
    if (workspace) workspace.hidden = !unlocked;
    if (unlocked) renderAdminCars();
  };

  setUnlocked(localStorage.getItem(ADMIN_KEY) === "true");

  loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const user = document.getElementById("adminUser")?.value.trim();
    const pass = document.getElementById("adminPass")?.value;
    const admin = getAdminProfile();
    if (user === admin.username && pass === admin.password) {
      setUnlocked(true);
      loginForm.reset();
    } else {
      alert("Invalid admin credentials.");
    }
  });

  logoutButton?.addEventListener("click", () => setUnlocked(false));
  resetForm?.addEventListener("click", () => clearAdminForm());

  upload?.addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      uploadedImage = String(reader.result || "");
      const imageInput = document.getElementById("imageUrl");
      if (imageInput) imageInput.value = "";
    };
    reader.readAsDataURL(file);
  });

  carForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const cars = getCars();
    const editId = document.getElementById("editId")?.value;
    const name = document.getElementById("carName")?.value.trim() || "Untitled Car";
    const imageUrl = document.getElementById("imageUrl")?.value.trim();
    const existing = cars.find((car) => car.id === editId);
    const id = editId || slugify(`${name}-${Date.now()}`);
    const cover = uploadedImage || imageUrl || carImage(existing || {});
    const features = (document.getElementById("featuresInput")?.value || "")
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    const car = {
      id,
      name,
      priceLabel: document.getElementById("priceLabel")?.value.trim() || "₹0",
      price: Number(document.getElementById("priceValue")?.value || 0),
      horsepower: Number(document.getElementById("horsepower")?.value || 0),
      topSpeed: Number(document.getElementById("topSpeed")?.value || 0),
      fuel: document.getElementById("fuelType")?.value || "Petrol",
      mileageValue: Number(document.getElementById("mileageValue")?.value || 0),
      mileageLabel: `${document.getElementById("mileageValue")?.value || 0} ${document.getElementById("fuelType")?.value === "Electric" ? "km range" : "km/l"}`,
      engine: document.getElementById("engine")?.value.trim() || "Performance tuned",
      torque: existing?.torque || "Performance tuned",
      transmission: existing?.transmission || "Automatic",
      acceleration: existing?.acceleration || "Track ready",
      images: [cover, ...(existing?.images || []).filter((image) => image !== cover).slice(0, 2)],
      interiors: existing?.interiors || DEFAULT_INTERIORS,
      features: features.length ? features : ["Premium cockpit", "Performance brakes", "Adaptive drive modes"],
      video: DRIVE_VIDEO
    };

    const index = cars.findIndex((item) => item.id === id);
    if (index >= 0) {
      cars[index] = car;
    } else {
      cars.push(car);
    }

    saveCars(cars);
    uploadedImage = "";
    clearAdminForm();
    renderAdminCars();
  });

  resetInventory?.addEventListener("click", () => {
    if (!confirm("Reset inventory to the original showroom cars and default admin profile?")) return;
    resetShowroomDatabase();
    saveAdminProfile(DEFAULT_ADMIN_DETAILS);
    clearAdminForm();
    renderAdminCars();
  });
}

function renderAdminCars() {
  const target = document.getElementById("adminCars");
  if (!target) return;
  const cars = getCars();
  target.innerHTML = "";

  cars.forEach((car) => {
    const row = document.createElement("article");
    row.className = "admin-row";
    row.innerHTML = `
      <img src="${carImage(car)}" alt="${car.name}">
      <div>
        <h3>${car.name}</h3>
        <p>${car.priceLabel} / ${car.horsepower} HP / ${car.topSpeed} km/h</p>
        <div class="admin-row-actions">
          <button class="btn btn-ghost" type="button" data-edit="${car.id}">Edit</button>
          <button class="btn btn-danger" type="button" data-delete="${car.id}">Delete</button>
        </div>
      </div>
    `;
    target.appendChild(row);
  });

  target.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => fillAdminForm(button.dataset.edit));
  });

  target.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.delete;
      const car = getCars().find((item) => item.id === id);
      if (!confirm(`Delete ${car?.name || "this car"}?`)) return;
      saveCars(getCars().filter((item) => item.id !== id));
      renderAdminCars();
      clearAdminForm();
    });
  });
}

function fillAdminForm(id) {
  const car = getCars().find((item) => item.id === id);
  if (!car) return;
  document.getElementById("formTitle").textContent = "Edit car";
  document.getElementById("editId").value = car.id;
  document.getElementById("carName").value = car.name;
  document.getElementById("priceLabel").value = car.priceLabel;
  document.getElementById("priceValue").value = car.price;
  document.getElementById("horsepower").value = car.horsepower;
  document.getElementById("topSpeed").value = car.topSpeed;
  document.getElementById("mileageValue").value = car.mileageValue;
  document.getElementById("fuelType").value = car.fuel;
  document.getElementById("engine").value = car.engine;
  document.getElementById("imageUrl").value = carImage(car);
  document.getElementById("featuresInput").value = (car.features || []).join("\n");
  window.scrollTo({ top: document.getElementById("carForm").offsetTop - 120, behavior: "smooth" });
}

function clearAdminForm() {
  const form = document.getElementById("carForm");
  form?.reset();
  document.getElementById("formTitle").textContent = "Add a car";
  document.getElementById("editId").value = "";
}
