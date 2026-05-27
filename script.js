const pages = document.querySelectorAll("[data-page]");
const navLinks = document.querySelectorAll("[data-page-target]");
const themeOptions = document.querySelectorAll("[data-theme]");
const languageOptions = document.querySelectorAll("[data-language]");
const authTabs = document.querySelectorAll("[data-login-method]");
const authForm = document.querySelector("#auth-form");
const authSubmit = document.querySelector("#auth-submit");
const authMessage = document.querySelector("#auth-message");
const profileStatus = document.querySelector("#profile-status");
const loginFields = document.querySelector("#login-fields");
const openLogin = document.querySelector("#open-login");
const loginModal = document.querySelector("#login-modal");
const closeLogin = document.querySelector("#close-login");
const openRegister = document.querySelector("#open-register");
const registerModal = document.querySelector("#register-modal");
const closeRegister = document.querySelector("#close-register");
const registerForm = document.querySelector("#register-form");
const registerMessage = document.querySelector("#register-message");
const balanceLabels = document.querySelectorAll("[data-balance-label]");
const heroBalance = document.querySelector("#hero-balance");
const amountButtons = document.querySelectorAll(".amount-option");
const paymentMethods = document.querySelectorAll(".payment-method");
const selectedPayment = document.querySelector("#selected-payment");
const paymentDetails = document.querySelector("#payment-details");
const customAmount = document.querySelector("#custom-amount");
const selectedAmount = document.querySelector("#selected-amount");
const newBalance = document.querySelector("#new-balance");
const topupForm = document.querySelector("#topup-form");
const topupMessage = document.querySelector("#topup-message");
const transactionList = document.querySelector("#transaction-list");
const activeTicketList = document.querySelector("#active-ticket-list");
const ticketPageActiveList = document.querySelector("#ticket-page-active-list");
const ticketTabs = document.querySelectorAll("[data-ticket-plan]");
const ticketShop = document.querySelector("#ticket-shop");
const carrierSelect = document.querySelector("#carrier-select");
const ticketTypeSelect = document.querySelector("#ticket-type-select");
const chosenTicket = document.querySelector("#chosen-ticket");
const chosenPrice = document.querySelector("#chosen-price");
const buyTicket = document.querySelector("#buy-ticket");
const ticketMessage = document.querySelector("#ticket-message");
const qrModal = document.querySelector("#qr-modal");
const closeQr = document.querySelector("#close-qr");
const qrCode = document.querySelector("#qr-code");
const qrDetails = document.querySelector("#qr-details");
const routeSelect = document.querySelector("#route-select");
const routeTitle = document.querySelector("#route-title");
const routeTime = document.querySelector("#route-time");
const routeDescription = document.querySelector("#route-description");
const stationList = document.querySelector("#station-list");
const mapOverlayRoute = document.querySelector("#map-overlay-route");
const mapOverlayStation = document.querySelector("#map-overlay-station");
const mapOverlayTime = document.querySelector("#map-overlay-time");
const homeStop = document.querySelector("#home-stop");
const routeTrack = document.querySelector("#route-track");
const routeProgressLabel = document.querySelector("#route-progress-label");

function lsRead(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
}
function lsWrite(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}

let balance = lsRead("busgo.balance.v1", 12.5);
let activeAmount = 5;
let activePayment = "Kartica";
let loginMethod = "email";
let activeLanguage = "sr";
let isLoggedIn = (function () {
  try { return localStorage.getItem("busgo.auth.v1") === "1"; } catch (_) { return false; }
})();
let activeTicketPlan = "single";
let selectedTicket = { name: "Jednosmjerna", price: 2.3, carrier: "Pavlovic Turs" };
let activeTickets = lsRead("busgo.activeTickets.v1", [
  { name: "Jednosmjerna", carrier: "Pavlovic Turs", valid: "Danas 23:59", price: 2.3 },
]);
let transactions = lsRead("busgo.transactions.v1", [
  { type: "Dopuna", title: "Pocetno stanje", amount: 12.5, detail: "BusGo kartica" },
  { type: "Karta", title: "Jednosmjerna", amount: -2.3, detail: "Pavlovic Turs" },
]);

// Toast helper (uses busgo.css .busgo-toast styling)
function showToast(message) {
  let node = document.querySelector(".busgo-toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "busgo-toast";
    node.setAttribute("role", "status");
    document.body.appendChild(node);
  }
  node.textContent = message;
  node.classList.add("is-visible");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => node.classList.remove("is-visible"), 2600);
}

const ticketCatalog = {
  single: {
    label: "Jedan prevoznik",
    multiplier: 1,
    note: "Vazi za odabranog prevoznika",
  },
  shared: {
    label: "Zajednicka",
    multiplier: 1.35,
    note: "Vazi kod vise prevoznika",
  },
  personal: {
    label: "Za tebe",
    multiplier: 0.82,
    note: "Personalizovana ponuda",
  },
};

const ticketTypes = {
  oneway: { name: "Jednosmjerna", basePrice: 2.3, valid: "Danas do 23:59" },
  daily: { name: "Dnevna", basePrice: 5, valid: "Neograniceno danas" },
  weekly: { name: "Sedmicna", basePrice: 18, valid: "7 dana od kupovine" },
};

const routeData = {
  1: {
    title: "Linija 1",
    time: "7 min",
    description: "Najblizi bus stize kod stanice Centar.",
    stations: ["Lazarevo", "Centar", "Starčevica"],
  },
  2: {
    title: "Linija 2",
    time: "9 min",
    description: "Ruta povezuje Laus, Centar i Borik.",
    stations: ["Laus", "Centar", "Borik"],
  },
  3: {
    title: "Linija 3",
    time: "6 min",
    description: "Kampus i Obilićevo su povezani preko centra grada.",
    stations: ["Kampus", "Centar", "Obilićevo"],
  },
};

const formatMoney = (value) =>
  `${value.toLocaleString("bs-BA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} KM`;

const translations = {
  sr: {
    heroEyebrow: "Gradski prevoz bez cekanja i saltera",
    heroLead: "Prati linije u Banja Luci, kupi kartu, dopuni racun i provjeri stanje saobracaja kroz web aplikaciju po uzoru na mobilni Figma dizajn.",
    themeLabel: "Tema",
    lightTheme: "Bijela",
    darkTheme: "Crna",
    languageLabel: "Jezik",
    openMenu: "Otvori meni",
    viewMap: "Pogledaj mapu",
    cardBalance: "stanje na kartici",
    mainActions: "glavne akcije",
    trafficStatus: "status saobracaja",
    nextStop: "Sljedeca stanica",
    navHome: "Pocetna",
    navMenu: "Meni",
    navTopup: "Dopuna",
    navTickets: "Karte",
    navMap: "Mapa",
    buyTicket: "Kupi kartu",
    history: "Istorija",
  },
  en: {
    heroEyebrow: "City transit without waiting in line",
    heroLead: "Track Banja Luka routes, buy tickets, top up your balance, and check traffic status in a BusGo web app inspired by the mobile design.",
    themeLabel: "Theme",
    lightTheme: "Light",
    darkTheme: "Dark",
    languageLabel: "Language",
    openMenu: "Open menu",
    viewMap: "View map",
    cardBalance: "card balance",
    mainActions: "main actions",
    trafficStatus: "traffic status",
    nextStop: "Next stop",
    navHome: "Home",
    navMenu: "Menu",
    navTopup: "Top up",
    navTickets: "Tickets",
    navMap: "Map",
    buyTicket: "Buy ticket",
    history: "History",
  },
};

function applyLanguage() {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    const value = translations[activeLanguage][node.dataset.i18n];
    if (value) {
      node.textContent = value;
    }
  });
  document.documentElement.lang = activeLanguage === "en" ? "en" : "sr";
}

const loginTemplates = {
  email: `
    <label for="auth-email">Email</label>
    <input id="auth-email" type="email" value="andrej@busgo.ba" autocomplete="email" />
    <label for="auth-password">Lozinka</label>
    <input id="auth-password" type="password" value="busgo123" autocomplete="current-password" />
  `,
  google: `
    <div class="provider-box">
      <strong>Google prijava</strong>
      <span>Koristi Google nalog za brzu prijavu bez dodatnog unosa lozinke.</span>
    </div>
  `,
  phone: `
    <label for="auth-phone">Broj telefona</label>
    <input id="auth-phone" type="tel" value="+387 65 123 456" autocomplete="tel" />
    <label for="auth-code">SMS kod</label>
    <input id="auth-code" type="text" value="2041" inputmode="numeric" />
  `,
};

const paymentTemplates = {
  Kartica: `
    <div class="card-preview" aria-label="Pregled platne kartice">
      <span>BusGo Pay</span>
      <strong>4242 4242 4242 4242</strong>
      <small>Andrej Radivojac · 08/29</small>
    </div>
    <label for="card-number">Broj kartice</label>
    <input id="card-number" type="text" value="4242 4242 4242 4242" inputmode="numeric" />
    <div class="inline-fields">
      <div>
        <label for="card-expiry">Datum isteka</label>
        <input id="card-expiry" type="text" value="08/29" />
      </div>
      <div>
        <label for="card-cvv">CVV</label>
        <input id="card-cvv" type="password" value="123" inputmode="numeric" />
      </div>
    </div>
  `,
  "Mobilni racun": `
    <label for="mobile-provider">Mobilni operater</label>
    <select id="mobile-provider">
      <option>m:tel</option>
      <option>BH Telecom</option>
      <option>HT Eronet</option>
    </select>
    <label for="mobile-phone">Broj telefona</label>
    <input id="mobile-phone" type="tel" value="+387 65 123 456" />
  `,
  "Bankovni transfer": `
    <label for="bank-select">Odabir banke</label>
    <select id="bank-select">
      <option>NLB Banka</option>
      <option>UniCredit Bank</option>
      <option>Nova banka</option>
      <option>Raiffeisen Bank</option>
      <option>Intesa Sanpaolo Banka</option>
    </select>
    <div class="provider-box">
      <strong>Primaoc: BusGo d.o.o.</strong>
      <span>Racun: 555-000-20417742-11</span>
      <span>Poziv na broj: BG-2041-7742</span>
    </div>
    <label for="bank-reference">Potvrda / broj naloga</label>
    <input id="bank-reference" type="text" placeholder="npr. NLB-88421" />
  `,
};

function showPage(pageName) {
  if (!Array.from(pages).some((p) => p.dataset.page === pageName)) pageName = "home";
  pages.forEach((page) => page.classList.toggle("active", page.dataset.page === pageName));
  navLinks.forEach((link) => link.classList.toggle("active", link.dataset.pageTarget === pageName));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function requireLogin(message = "Za ovu akciju je neophodna prijava.") {
  if (isLoggedIn) {
    return true;
  }
  authMessage.textContent = message;
  showPage("home");
  const authEntry = document.querySelector(".auth-entry");
  authEntry.classList.add("attention");
  setTimeout(() => authEntry.classList.remove("attention"), 900);
  return false;
}

function setLoggedIn(label = "Andrej") {
  isLoggedIn = true;
  try {
    localStorage.setItem("busgo.auth.v1", "1");
    if (label) localStorage.setItem("busgo.auth.label", label);
  } catch (_) {}
  if (profileStatus) profileStatus.textContent = label;
  const authEntry = document.querySelector(".auth-entry");
  if (authEntry) authEntry.style.display = "none";
}

function logoutUser() {
  isLoggedIn = false;
  try {
    localStorage.removeItem("busgo.auth.v1");
    localStorage.removeItem("busgo.auth.label");
  } catch (_) {}
  if (profileStatus) profileStatus.textContent = "Gost";
  const authEntry = document.querySelector(".auth-entry");
  if (authEntry) authEntry.style.display = "";
}

window.setLoggedIn = setLoggedIn;
window.logoutUser = logoutUser;

// Restore UI based on persisted auth state
(function restoreAuthUi() {
  if (isLoggedIn) {
    let label = "Andrej";
    try { label = localStorage.getItem("busgo.auth.label") || label; } catch (_) {}
    if (profileStatus) profileStatus.textContent = label;
    const authEntry = document.querySelector(".auth-entry");
    if (authEntry) authEntry.style.display = "none";
  }
})();

function syncBalance() {
  balanceLabels.forEach((label) => {
    label.textContent = formatMoney(balance).replace(" KM", "KM");
  });
  heroBalance.textContent = formatMoney(balance);
  newBalance.textContent = formatMoney(balance + activeAmount);
}

function syncAmount(amount) {
  activeAmount = amount;
  selectedAmount.textContent = formatMoney(activeAmount);
  newBalance.textContent = formatMoney(balance + activeAmount);
}

function renderLoginFields() {
  loginFields.innerHTML = loginTemplates[loginMethod];
  authSubmit.textContent =
    loginMethod === "google" ? "Nastavi sa Google nalogom" : loginMethod === "phone" ? "Prijavi se telefonom" : "Prijavi se";
  authMessage.textContent =
    loginMethod === "google"
      ? "Google prijava je spremna za povezivanje."
      : loginMethod === "phone"
        ? "Unesi broj telefona i SMS kod za prijavu."
        : "Spreman si za voznju kroz Banja Luku.";
}

function renderPaymentDetails() {
  paymentDetails.innerHTML = paymentTemplates[activePayment];
}

function addTransaction(type, title, amount, detail) {
  transactions = [{ type, title, amount, detail }, ...transactions].slice(0, 8);
  lsWrite("busgo.transactions.v1", transactions);
  renderTransactions();
}

function renderTransactions() {
  transactionList.innerHTML = transactions
    .map((item) => {
      const amountClass = item.amount >= 0 ? "positive" : "negative";
      const prefix = item.amount >= 0 ? "+" : "";
      return `<li>
        <div><strong>${item.title}</strong><span>${item.type} · ${item.detail}</span></div>
        <b class="${amountClass}">${prefix}${formatMoney(item.amount)}</b>
      </li>`;
    })
    .join("");
}

function renderActiveTickets() {
  const empty = `<article class="active-ticket empty"><strong>Nema aktivnih karata</strong><span>Kupi kartu za prikaz QR koda.</span></article>`;
  const markup = activeTickets.length
    ? activeTickets
        .map(
          (ticket, index) => `<button class="active-ticket active-ticket--button" type="button" data-active-ticket="${index}" aria-label="Prikaži QR kod za kartu ${ticket.name}">
            <div>
              <span>AKTIVNA</span>
              <strong>${ticket.name}</strong>
              <small>${ticket.carrier} · važi do ${ticket.valid}</small>
            </div>
            <b>${formatMoney(ticket.price)}</b>
          </button>`,
        )
        .join("")
    : empty;
  activeTicketList.innerHTML = markup;
  ticketPageActiveList.innerHTML = markup;
  document.querySelectorAll("[data-active-ticket]").forEach((ticketButton) => {
    ticketButton.addEventListener("click", () => {
      const ticket = activeTickets[Number(ticketButton.dataset.activeTicket)];
      if (ticket) openQrModal(ticket);
    });
  });
}

function renderTickets() {
  const plan = ticketCatalog[activeTicketPlan];
  const type = ticketTypes[ticketTypeSelect.value];
  const carrier = carrierSelect.value;
  const basePrice = type.basePrice * plan.multiplier;
  const offers = [
    {
      badge: plan.label.toUpperCase(),
      name: type.name,
      price: basePrice,
      detail: `${carrier} · ${type.valid}`,
    },
    {
      badge: "BRZA KUPOVINA",
      name: `${type.name} + prioritet`,
      price: basePrice + 1.2,
      detail: `${carrier} · ukljucen podsjetnik`,
    },
    {
      badge: "USTEDA",
      name: activeTicketPlan === "personal" ? "Student Paket" : `${type.name} paket`,
      price: Math.max(basePrice * 0.9, 1.5),
      detail: plan.note,
    },
  ];

  ticketShop.innerHTML = offers
    .map(
      (offer, index) => `<article class="ticket-card ${index === 0 ? "selected" : ""}" data-ticket-card data-ticket="${offer.name}" data-price="${offer.price.toFixed(2)}" data-carrier="${carrier}">
        <span>${offer.badge}</span>
        <h3>${offer.name}</h3>
        <p>${offer.detail}</p>
        <strong>${formatMoney(offer.price)}</strong>
        <button type="button">Odaberi</button>
      </article>`,
    )
    .join("");

  document.querySelectorAll("[data-ticket-card]").forEach((card) => {
    card.addEventListener("click", () => selectTicket(card));
  });

  selectTicket(document.querySelector("[data-ticket-card]"));
}

function selectTicket(card) {
  document.querySelectorAll("[data-ticket-card]").forEach((item) => item.classList.remove("selected"));
  card.classList.add("selected");
  selectedTicket = {
    name: card.dataset.ticket,
    price: Number(card.dataset.price),
    carrier: card.dataset.carrier,
  };
  chosenTicket.textContent = selectedTicket.name;
  chosenPrice.textContent = formatMoney(selectedTicket.price);
}

function generateQr(seed) {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  const cells = Array.from({ length: 121 }, (_, index) => {
    const x = index % 11;
    const y = Math.floor(index / 11);
    const finder =
      (x < 3 && y < 3) ||
      (x > 7 && y < 3) ||
      (x < 3 && y > 7);
    const filled = finder || ((hash + x * 17 + y * 29 + x * y) % 5 < 2);
    return `<span class="${filled ? "filled" : ""}"></span>`;
  });
  qrCode.innerHTML = cells.join("");
}

function openQrModal(ticket = selectedTicket) {
  const payload = `BusGo|${ticket.name}|${ticket.carrier}|${ticket.purchasedAt || Date.now()}`;
  generateQr(payload);
  qrDetails.textContent = `${ticket.name} · ${ticket.carrier} · ${formatMoney(ticket.price)}`;
  qrModal.hidden = false;
}

function renderRoute(routeId) {
  const route = routeData[routeId];
  routeTitle.textContent = route.title;
  routeTime.textContent = route.time;
  routeDescription.textContent = route.description;
  mapOverlayRoute.textContent = route.title;
  mapOverlayStation.textContent = route.stations[1];
  mapOverlayTime.textContent = `Dolazak za ${route.time}`;
  homeStop.textContent = route.stations[1];
  routeProgressLabel.textContent = `${route.stations[1]} za ${route.time}`;
  routeTrack.innerHTML = route.stations
    .map(
      (station, index) => `<div class="route-step ${index === 1 ? "current" : ""}">
        <span>${index + 1}</span>
        <strong>${station}</strong>
      </div>`,
    )
    .join("");
  stationList.innerHTML = route.stations
    .map((station, index) => `<li><span>${index + 1}</span>${station}</li>`)
    .join("");
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (link.dataset.requiresAuth === "true" && !requireLogin("Za dopunu i karte prvo se prijavi ili registruj.")) {
      return;
    }
    showPage(link.dataset.pageTarget);
  });
});

themeOptions.forEach((button) => {
  button.addEventListener("click", () => {
    themeOptions.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    document.body.dataset.theme = button.dataset.theme;
  });
});

languageOptions.forEach((button) => {
  button.addEventListener("click", () => {
    languageOptions.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeLanguage = button.dataset.language;
    applyLanguage();
    authMessage.textContent = activeLanguage === "en" ? "Language set to English." : "Jezik je postavljen na srpski.";
  });
});

authTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    loginMethod = tab.dataset.loginMethod;
    authTabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    renderLoginFields();
  });
});

authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  setLoggedIn(loginMethod === "phone" ? "Telefon" : loginMethod === "google" ? "Google" : "Andrej");
  loginModal.hidden = true;
  authMessage.textContent =
    loginMethod === "google"
      ? "Google nalog je povezan. Dobro dosli nazad."
      : loginMethod === "phone"
        ? "Telefonska prijava je uspjesna."
        : "Uspjesna prijava. Dobro dosli nazad.";
});

openLogin.addEventListener("click", () => {
  loginModal.hidden = false;
});

closeLogin.addEventListener("click", () => {
  loginModal.hidden = true;
});

loginModal.addEventListener("click", (event) => {
  if (event.target === loginModal) {
    loginModal.hidden = true;
  }
});

openRegister.addEventListener("click", () => {
  registerModal.hidden = false;
});

closeRegister.addEventListener("click", () => {
  registerModal.hidden = true;
});

registerModal.addEventListener("click", (event) => {
  if (event.target === registerModal) {
    registerModal.hidden = true;
  }
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const firstName = document.querySelector("#register-first-name").value.trim() || "Korisnik";
  const userType = document.querySelector("#register-user-type").value === "djacka" ? "djacka" : "gradjanska";
  registerMessage.textContent = `${firstName}, ${userType} registracija je uspjesno poslana.`;
  setLoggedIn(firstName);
  authMessage.textContent = "Registracija je zavrsena. Mozes se prijaviti izabranom metodom.";
});

amountButtons.forEach((button) => {
  button.addEventListener("click", () => {
    amountButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    customAmount.value = "";
    syncAmount(Number(button.dataset.amount));
  });
});

paymentMethods.forEach((method) => {
  method.addEventListener("click", () => {
    paymentMethods.forEach((item) => item.classList.remove("active"));
    method.classList.add("active");
    activePayment = method.dataset.paymentMethod;
    selectedPayment.textContent = activePayment;
    renderPaymentDetails();
  });
});

customAmount.addEventListener("input", () => {
  const value = Number(customAmount.value);
  if (value > 0) {
    amountButtons.forEach((item) => item.classList.remove("active"));
    syncAmount(value);
  }
});

topupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!requireLogin("Za dopunu računa je neophodna prijava.")) {
    return;
  }
  balance += activeAmount;
  lsWrite("busgo.balance.v1", balance);
  syncBalance();
  const msg = `Uspješno dopunjeno ${formatMoney(activeAmount)} putem opcije ${activePayment}.`;
  topupMessage.textContent = msg;
  addTransaction("Dopuna", "Dopuna računa", activeAmount, activePayment);
  showToast("✓ " + msg);
});

ticketTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    ticketTabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    activeTicketPlan = tab.dataset.ticketPlan;
    renderTickets();
  });
});

carrierSelect.addEventListener("change", renderTickets);
ticketTypeSelect.addEventListener("change", renderTickets);

buyTicket.addEventListener("click", () => {
  if (!requireLogin("Za kupovinu karte je neophodna prijava.")) {
    return;
  }
  if (balance < selectedTicket.price) {
    const warn = "Nemate dovoljno sredstava. Otvorite Dopuna i dopunite račun.";
    ticketMessage.textContent = warn;
    showToast("⚠ " + warn);
    return;
  }
  balance -= selectedTicket.price;
  lsWrite("busgo.balance.v1", balance);
  syncBalance();
  ticketMessage.textContent = `${selectedTicket.name} je aktivna. QR kod je spreman za prikaz.`;
  activeTickets = [
    {
      name: selectedTicket.name,
      carrier: selectedTicket.carrier,
      valid: "Danas 23:59",
      price: selectedTicket.price,
      purchasedAt: new Date().toISOString(),
    },
    ...activeTickets,
  ].slice(0, 8);
  lsWrite("busgo.activeTickets.v1", activeTickets);
  renderActiveTickets();
  addTransaction("Karta", selectedTicket.name, -selectedTicket.price, selectedTicket.carrier);
  showToast(`✓ Karta kupljena: ${selectedTicket.name} (${formatMoney(selectedTicket.price)})`);
});

closeQr.addEventListener("click", () => {
  qrModal.hidden = true;
});

qrModal.addEventListener("click", (event) => {
  if (event.target === qrModal) {
    qrModal.hidden = true;
  }
});

routeSelect.addEventListener("change", () => renderRoute(routeSelect.value));

document.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", () => {
    button.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-2px)" },
        { transform: "translateY(0)" },
      ],
      { duration: 180, easing: "ease-out" },
    );
  });
});

syncBalance();
syncAmount(activeAmount);
renderLoginFields();
renderPaymentDetails();
applyLanguage();
renderTransactions();
renderActiveTickets();
renderTickets();

// Expose for unified BusGo nav (busgo.js) and respect deep-link hash
window.showPage = showPage;
(function initFromHash() {
  const h = (location.hash || "").replace("#", "");
  if (h) showPage(h);
})();
renderRoute("1");
