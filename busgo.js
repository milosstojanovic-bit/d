(function () {
  "use strict";

  const STORE = {
    settings: "busgo.settings.v2",
    favorites: "busgo.favorites.v2",
    profile: "busgo.profile.v2",
    reports: "busgo.reports.v2",
    tickets: "busgo.tickets.v2",
    notices: "busgo.notices.v3",
    routeSearch: "busgo.routeSearch.v2"
  };

  const LEGACY_FAVORITES = "busgo.favorites.v1";

  const DEFAULT_SETTINGS = {
    theme: "light",
    language: "bs",
    switches: {
      push: true,
      sound: true,
      vibration: false,
      delays: true,
      routeChanges: true,
      location: true
    }
  };

  const LINES = {
    "rv-autoprevoz-10": { badge: "10", route: "Autobuska stanica - Obilićevo", operator: "Autoprevoz GS", accent: "#dc2626" },
    "rv-autoprevoz-13": { badge: "13", route: "Lazarevo - Obilićevo", operator: "Autoprevoz GS", accent: "#dc2626" },
    "rv-autoprevoz-13a": { badge: "13A", route: "Nova bolnica - Centar - Zalužani", operator: "Autoprevoz GS", accent: "#dc2626" },
    "rv-autoprevoz-17": { badge: "17", route: "Obilićevo - Nova bolnica", operator: "Autoprevoz GS", accent: "#dc2626" },
    "rv-bocac-3": { badge: "3", route: "ETF/Vodovod - Vrbanja - Zeleni Vir", operator: "Bočac Tours", accent: "#16a34a" },
    "rv-bocac-6": { badge: "6", route: "Autobuska stanica - Lauš - Saračica", operator: "Bočac Tours", accent: "#7c3aed" },
    "rv-bocac-7": { badge: "7", route: "Lauš - Paprikovac - Centar - Obilićevo", operator: "Bočac Tours", accent: "#dc2626" },
    "rv-bocac-8": { badge: "8", route: "Autobuska stanica - Podgora", operator: "Bočac Tours", accent: "#ea580c" },
    "rv-bocac-9b": { badge: "9B", route: "Česma - Medeno polje - Centar", operator: "Bočac Tours", accent: "#0ea5e9" },
    "rv-pavlovic-1": { badge: "1", route: "Mađir - Nova bolnica", operator: "Pavlović Tours", accent: "#2563eb" },
    "rv-pavlovic-9": { badge: "9", route: "Centar - Kumsale", operator: "Pavlović Tours", accent: "#ea580c" },
    "rv-pavlovic-12": { badge: "12", route: "Centar - Paprikovac", operator: "Pavlović Tours", accent: "#2563eb" },
    "rv-pavlovic-13p": { badge: "13P", route: "Lazarevo - Centar", operator: "Pavlović Tours", accent: "#16a34a" },
    "rv-pavlovic-14": { badge: "14", route: "Starčevica - Centar - Paprikovac", operator: "Pavlović Tours", accent: "#ea580c" },
    "rv-pavlovic-14b": { badge: "14B", route: "Starčevica - Borik - Paprikovac", operator: "Pavlović Tours", accent: "#7c3aed" },
    "rv-pavlovic-17a": { badge: "17A", route: "Starčevica - Nova bolnica", operator: "Pavlović Tours", accent: "#ea580c" },
    "rv-pavlovic-19": { badge: "19", route: "Centar - Motike", operator: "Pavlović Tours", accent: "#0ea5e9" },
    "rv-pavlovic-20": { badge: "20", route: "Centar - Trapisti", operator: "Pavlović Tours", accent: "#16a34a" },
    "rv-pavlovic-39": { badge: "39", route: "Centar - Drakulić", operator: "Pavlović Tours", accent: "#2563eb" },
    "rv-pavlovic-39a": { badge: "39A", route: "Centar - Drakulić A", operator: "Pavlović Tours", accent: "#7c3aed" },
    "rv-aldemo-3b": { badge: "3B", route: "Centar - Vrbanja", operator: "Aldemo Tours", accent: "#16a34a" },
    "rv-aldemo-13b": { badge: "13B", route: "Centar - Zalužani", operator: "Aldemo Tours", accent: "#16a34a" }
  };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function migrate() {
    if (!localStorage.getItem(STORE.favorites)) {
      const legacy = read(LEGACY_FAVORITES, null);
      if (legacy) write(STORE.favorites, legacy);
    }
  }

  function settings() {
    const saved = read(STORE.settings, {});
    return { ...DEFAULT_SETTINGS, ...saved, switches: { ...DEFAULT_SETTINGS.switches, ...(saved.switches || {}) } };
  }

  function saveSettings(next) {
    write(STORE.settings, { ...settings(), ...next });
    applySettings();
  }

  function favoriteMap() {
    return read(STORE.favorites, {});
  }

  function favoriteList() {
    return Object.keys(favoriteMap())
      .map((id) => ({ id, ...(favoriteMap()[id] || {}), ...(LINES[id] || {}) }))
      .filter((line) => line.id && line.badge)
      .sort((a, b) => a.badge.localeCompare(b.badge, undefined, { numeric: true }));
  }

  function lineIdFromControl(input) {
    if (!input) return "";
    if (input.id && input.id.endsWith("-fav")) return input.id.replace(/-fav$/, "");
    return input.closest("[id^='rv-']")?.id || "";
  }

  function lineMeta(id, input) {
    const scope = input?.closest("[id^='rv-']") || document.getElementById(id);
    return {
      ...(LINES[id] || {}),
      badge: $(".line17-badge, .schedule-card header > span, .line-badge", scope)?.textContent.trim() || LINES[id]?.badge || id,
      route: $(".line17-route-h1, .schedule-card h3, .title", scope)?.textContent.trim() || LINES[id]?.route || "BusGo linija",
      operator: $(".line17-kicker, .schedule-card header p", scope)?.textContent.trim() || LINES[id]?.operator || "BusGo",
      accent: scope?.style?.getPropertyValue("--line-accent") || LINES[id]?.accent || "#2563eb"
    };
  }

  function setFavorite(id, meta, active) {
    const favorites = favoriteMap();
    if (active) favorites[id] = { ...meta, savedAt: new Date().toISOString() };
    else delete favorites[id];
    write(STORE.favorites, favorites);
    syncFavoriteControls();
    renderFavoritesPage();
  }

  function syncFavoriteControls() {
    const favorites = favoriteMap();
    $$(".line-fav-cb, .schedule-fav-cb").forEach((input) => {
      const id = lineIdFromControl(input);
      input.checked = Boolean(favorites[id]);
      const text = input.closest("label")?.querySelector("span:last-child");
      if (text && !text.classList.contains("schedule-fav__star")) {
        text.textContent = input.checked ? "Ukloni iz omiljenih" : "Dodaj u omiljene";
      }
    });
  }

  function bindFavorites() {
    $$(".line-fav-cb, .schedule-fav-cb").forEach((input) => {
      input.addEventListener("change", () => {
        const id = lineIdFromControl(input);
        if (!id) return;
        setFavorite(id, lineMeta(id, input), input.checked);
        toast(input.checked ? "Linija je sačuvana." : "Linija je uklonjena.");
      });
    });
    syncFavoriteControls();
  }

  function nextDeparture(id) {
    const node = document.getElementById(id);
    return $(".line17-next-time, .rv-time", node)?.textContent.trim() || "uskoro";
  }

  function renderFavoritesPage() {
    const list = $(".fav-page__list");
    if (!list) return;
    const favorites = favoriteList();
    const empty = $("#fav-empty");
    if (empty) empty.hidden = favorites.length > 0;
    list.innerHTML = favorites.map((line) => `
      <article class="fav-card" data-line-id="${line.id}">
        <input type="checkbox" class="visually-hidden fav-remove" id="fav-cb-${line.id}" checked />
        <div class="fav-card__inner">
          <a class="fav-card__main" href="linija.html#${line.id}">
            <span class="fav-card__badge" style="--fav-accent:${line.accent}">${line.badge}</span>
            <span class="fav-card__text">
              <span class="fav-card__route">${line.route}</span>
              <span class="fav-card__op">${line.operator}</span>
              <span class="fav-card__meta">Sljedeći polazak: ${nextDeparture(line.id)} · red vožnje</span>
            </span>
            <span class="fav-card__chev" aria-hidden="true">&rsaquo;</span>
          </a>
          <label class="fav-card__star-lbl" for="fav-cb-${line.id}"><span class="visually-hidden">Ukloni iz omiljenih</span><span aria-hidden="true">&#9733;</span></label>
        </div>
      </article>
    `).join("");
    $$(".fav-remove", list).forEach((input) => {
      input.addEventListener("change", () => {
        const id = input.closest(".fav-card")?.dataset.lineId;
        if (id && !input.checked) setFavorite(id, {}, false);
      });
    });
  }

  function renderFavoritesRail() {
    $$(".busgo-fav-rail").forEach((node) => node.remove());
  }

  function applySettings() {
    const current = settings();
    document.documentElement.lang = current.language === "en" ? "en" : "sr-Latn";
    document.body.classList.toggle("busgo-theme-dark", current.theme === "dark");
    document.body.classList.toggle("busgo-lang-en", current.language === "en");
    document.body.classList.toggle("busgo-lang-bs", current.language !== "en");
    const themeInput = $(`#theme-${current.theme}`);
    const langInput = $(`#lang-${current.language}`);
    if (themeInput) themeInput.checked = true;
    if (langInput) langInput.checked = true;
    $$(".lang-bs").forEach((node) => { node.style.display = current.language === "en" ? "none" : ""; });
    $$(".lang-en").forEach((node) => { node.style.display = current.language === "en" ? "" : "none"; });
  }

  function bindSettings() {
    $$("input[name='theme']").forEach((input) => input.addEventListener("change", () => {
      saveSettings({ theme: input.value });
      toast(input.value === "dark" ? "Tamni mod je uključen." : "Svijetli mod je uključen.");
    }));
    $$("input[name='language']").forEach((input) => input.addEventListener("change", () => {
      saveSettings({ language: input.value });
      toast(input.value === "en" ? "Language changed." : "Jezik je promijenjen.");
    }));
    const keys = ["push", "sound", "vibration", "delays", "routeChanges", "location"];
    $$(".settings-panel .switch-row input[type='checkbox']").forEach((input, index) => {
      const key = keys[index];
      input.checked = Boolean(settings().switches[key]);
      input.addEventListener("change", () => {
        const next = settings();
        next.switches[key] = input.checked;
        write(STORE.settings, next);
        toast("Postavke su sačuvane.");
      });
    });
  }

  function renderQuickbar() {
    $$(".busgo-quickbar").forEach((node) => node.remove());
  }

  const PROFILE_PAGES = ["profil.html", "profil-podaci.html", "profil-podesavanja.html", "profil-slika.html", "profil-nivoi.html", "profil-obavjestenja.html", "profil-kvar.html", "profil-kasnjenje.html", "profil-odjava.html"];

  function currentPageName() {
    const p = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    return p === "" ? "index.html" : p;
  }

  function renderTopNav() {
    if (document.body.classList.contains("busgo-no-topnav")) return;
    $$(".busgo-topnav, body > header.site-header, .busgo-navbar, .busgo-subnav").forEach((node) => node.remove());
    $$(".site-shell > nav.site-nav").forEach((node) => node.remove());

    const page = currentPageName();
    const isIndex = page === "index.html";
    const hash = (location.hash || "").toLowerCase().replace("#", "");

    let loggedIn = false;
    let authLabel = "Gost";
    try {
      loggedIn = localStorage.getItem("busgo.auth.v1") === "1";
      authLabel = localStorage.getItem("busgo.auth.label") || "Korisnik";
    } catch (_) {}

    const items = [
      { key: "home",     href: "./index.html#home",     label: "Po\u010detna" },
      { key: "tickets",  href: "./index.html#tickets",  label: "Karte" },
      { key: "map",      href: "./index.html#map",      label: "Mapa" },
      { key: "pretraga", href: "./pretraga-rute.html",  label: "Pronala\u017eenje rute" },
      { key: "redovi",   href: "./redovi-voznje.html",  label: "Red vo\u017enje" },
      { key: "omiljene", href: "./omiljene.html",       label: "Omiljene" },
      { key: "topup",    href: "./index.html#topup",    label: "Dopuna" },
      { key: "profil",   href: "./profil.html",         label: "Profil" }
    ];

    let activeKey = "";
    if (page === "pretraga-rute.html") activeKey = "pretraga";
    else if (page === "redovi-voznje.html") activeKey = "redovi";
    else if (page === "omiljene.html") activeKey = "omiljene";
    else if (PROFILE_PAGES.includes(page)) activeKey = "profil";
    else if (isIndex) {
      const spaMap = { tickets: "tickets", map: "map", topup: "topup" };
      activeKey = spaMap[hash] || "home";
    }

    const authHtml = loggedIn
      ? `<span class="busgo-topnav__user">${authLabel}</span>`
      : `<a class="busgo-topnav__auth-btn busgo-topnav__auth-btn--primary" href="./Login1.html">Prijava</a>` +
        `<a class="busgo-topnav__auth-btn" href="./Login1.html">Registracija</a>`;

    const bellHtml =
      `<a class="busgo-topnav__bell" href="./profil-obavjestenja.html" aria-label="Obavje\u0161tenja">` +
      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>` +
      `</svg><span class="busgo-topnav__bell-dot"></span></a>`;

    const header = document.createElement("header");
    header.className = "busgo-topnav";
    header.innerHTML =
      `<div class="busgo-topnav__left">` +
        `<a class="busgo-topnav__brand" href="./index.html"><span class="busgo-topnav__mark">B</span><strong>BusGo</strong></a>` +
        authHtml +
      `</div>` +
      `<nav class="busgo-topnav__links" aria-label="Glavna navigacija">` +
      items.map((it) => {
        const cls = it.key === activeKey ? ' class="is-active"' : "";
        return `<a href="${it.href}" data-busgo-nav="${it.key}"${cls}>${it.label}</a>`;
      }).join("") +
      `</nav>` +
      `<div class="busgo-topnav__right">${bellHtml}</div>`;

    document.body.insertBefore(header, document.body.firstChild);

    header.querySelectorAll("a[data-busgo-nav]").forEach((a) => {
      a.addEventListener("click", (e) => {
        const key = a.dataset.busgoNav;
        const spaTargets = { home: "home", tickets: "tickets", map: "map", topup: "topup" };
        if (isIndex && spaTargets[key] && typeof window.showPage === "function") {
          e.preventDefault();
          history.replaceState(null, "", "#" + spaTargets[key]);
          window.showPage(spaTargets[key]);
          header.querySelectorAll("a[data-busgo-nav]").forEach((x) => x.classList.toggle("is-active", x === a));
        }
      });
    });

    if (isIndex && !renderTopNav._hashBound) {
      renderTopNav._hashBound = true;
      window.addEventListener("hashchange", () => {
        const h = (location.hash || "").replace("#", "") || "home";
        if (typeof window.showPage === "function") window.showPage(h);
        header.querySelectorAll("a[data-busgo-nav]").forEach((x) => {
          const k = x.dataset.busgoNav;
          x.classList.toggle("is-active", (h === "home" && k === "home") || h === k);
        });
      });
    }
  }

  function renderProfileSubNav() {}

  function bindLineFilters() {
    $$(".busgo-line-filter").forEach((node) => node.remove());
  }

  function bindRouteSearch() {
    const form = $(".search-card");
    if (!form) return;
    const saved = read(STORE.routeSearch, null);
    if (saved) {
      Object.entries(saved).forEach(([name, value]) => {
        const field = form.elements[name];
        if (!field) return;
        if (typeof RadioNodeList !== "undefined" && field instanceof RadioNodeList) {
          const option = Array.from(field).find((radio) => radio.value === value);
          if (option) option.checked = true;
        } else {
          field.value = value;
        }
      });
      updateRouteSummary(saved);
    }
    updateSearchReadiness(form);
    form.addEventListener("submit", (event) => {
      const data = Object.fromEntries(new FormData(form).entries());
      if (!data.vrijeme) {
        event.preventDefault();
        $("#vrijeme")?.setAttribute("open", "");
        updateSearchReadiness(form);
        toast("Prvo izaberi vrijeme polaska.");
        return;
      }
      write(STORE.routeSearch, data);
      updateRouteSummary(data);
    });
    ["input", "change"].forEach((eventName) => {
      form.addEventListener(eventName, () => {
        const data = Object.fromEntries(new FormData(form).entries());
        updateRouteSummary(data);
        updateSearchReadiness(form);
      });
    });
  }

  function updateRouteSummary(data) {
    const blocks = $$(".query-summary div strong");
    if (blocks[0]) blocks[0].textContent = data.odakle || "Moja lokacija";
    if (blocks[1]) blocks[1].textContent = data.dokle || "Centar";
    if (blocks[2]) blocks[2].textContent = `${capitalize(data["vrijeme-tip"] || "polazak")} ${data.vrijeme || ""}`.trim();
    const summary = $(".time-picker summary strong");
    if (summary) summary.textContent = data.vrijeme ? `${capitalize(data["vrijeme-tip"] || "polazak")} · ${data.vrijeme}` : "Odaberi polazak ili dolazak";
  }

  function updateSearchReadiness(form) {
    const data = Object.fromEntries(new FormData(form).entries());
    const ready = Boolean(data.odakle && data.dokle && data.vrijeme);
    const button = $("button[type='submit']", form);
    const status = $(".route-status", form);
    if (button) button.disabled = !ready;
    if (status) {
      status.textContent = ready
        ? `Spremno: ${data.odakle} → ${data.dokle}, ${data.vrijeme}.`
        : "Izaberi vrijeme polaska da bi pretraga bila spremna.";
    }
    form.classList.toggle("is-ready", ready);
  }

  function redirectEmptyLinePage() {
    if (!document.body.classList.contains("line-schedule-page-body") || location.hash) return;
    location.replace("./redovi-voznje.html");
  }

  function bindProfile() {
    const saved = read(STORE.profile, {});
    const form = $(".edit-form");
    if (form) {
      const isProfileForm = Boolean(form.elements.ime || form.elements.prezime || form.elements.email || form.elements.telefon);
      if (isProfileForm) {
        Object.entries(saved).forEach(([name, value]) => { if (form.elements[name]) form.elements[name].value = value; });
        form.addEventListener("submit", (event) => {
          event.preventDefault();
          const data = Object.fromEntries(new FormData(form).entries());
          write(STORE.profile, { ...saved, ...data });
          updateProfile(data);
          toast("Podaci su sačuvani.");
        });
      }
    }
    updateProfile(saved);
    bindProfilePhoto(saved);
  }

  function updateProfile(data) {
    const fullName = [data.ime, data.prezime].filter(Boolean).join(" ");
    if (fullName) $$(".profile-card h2, .profile-hero h1").forEach((node) => { node.textContent = fullName; });
    if (data.username) $$(".profile-card p, .identity-panel strong").forEach((node) => { node.textContent = data.username; });
    const fields = $$(".account-panel .data-list dd");
    if (fields[0] && fullName) fields[0].textContent = fullName;
    if (fields[1] && data.email) fields[1].textContent = data.email;
    if (fields[2] && data.telefon) fields[2].textContent = data.telefon;
    if (fields[3] && data.tip) fields[3].textContent = data.tip;
    if (data.photo) $$("img[src$='avatar.png'], .photo-preview").forEach((img) => { img.src = data.photo; });
  }

  function bindProfilePhoto(saved) {
    const form = $(".photo-actions");
    if (!form) return;
    $$("input[type='file']", form).forEach((input) => {
      input.addEventListener("change", () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.addEventListener("load", () => {
          write(STORE.profile, { ...read(STORE.profile, {}), photo: reader.result });
          $(".photo-preview").src = reader.result;
          toast("Profilna slika je promijenjena.");
        });
        reader.readAsDataURL(file);
      });
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const next = { ...saved, ...read(STORE.profile, {}) };
      if (form.elements["remove-photo"]?.checked) delete next.photo;
      write(STORE.profile, next);
      location.href = "./profil-podaci.html";
    });
  }

  function bindForms() {
    $$("form").forEach((form) => {
      const isProfileForm = Boolean(form.elements.ime || form.elements.prezime || form.elements.email || form.elements.telefon);
      if (form.classList.contains("search-card") || form.classList.contains("photo-actions") || isProfileForm) return;
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const reports = read(STORE.reports, []);
        reports.unshift({ page: location.pathname.split("/").pop(), data: Object.fromEntries(new FormData(form).entries()), createdAt: new Date().toISOString() });
        write(STORE.reports, reports.slice(0, 50));
        form.reset();
        const page = location.pathname.split("/").pop() || "";
        const message = page.includes("kasnjenje")
          ? "Prijava kašnjenja je uspješno poslana."
          : page.includes("kvar")
            ? "Prijava kvara je uspješno poslana."
            : "Prijava je uspješno poslana.";
        toast(message);
      });
    });
  }

  function bindTicketsAndNotices() {
    $$(".ticket-button").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        const line = $(".selected-line span", button.closest(".route-detail"))?.textContent.trim() || "BUS";
        const tickets = read(STORE.tickets, []);
        tickets.unshift({ line, price: "2.30 KM", boughtAt: new Date().toISOString() });
        write(STORE.tickets, tickets.slice(0, 20));
        toast(`Karta za liniju ${line} je kupljena.`);
      });
    });
    const notices = read(STORE.notices, {});
    $$(".notice-card input").forEach((input, index) => {
      input.checked = Boolean(notices[index]);
      input.addEventListener("change", () => {
        const next = read(STORE.notices, {});
        next[index] = input.checked;
        write(STORE.notices, next);
        updateNoticeCount();
      });
    });
    updateNoticeCount();
  }

  function enhanceLineDepartures() {
    $$(".line-schedule-scope").forEach((scope) => {
      const nextCard = $(".line17-next-card", scope);
      const grid = $(".line17-time-grid", scope);
      if (!nextCard || !grid || $(".busgo-departure-summary", nextCard)) return;
      const times = $$(".time-pill", grid).map((node) => node.textContent.trim()).filter(Boolean);
      if (!times.length) return;
      const summary = document.createElement("div");
      summary.className = "busgo-departure-summary";
      summary.innerHTML = `
        <span><small>Zadnji</small><strong>${times[times.length - 1]}</strong></span>
        <span><small>Polazaka</small><strong>${times.length}</strong></span>
      `;
      nextCard.appendChild(summary);
    });
  }

  function bindLineAccordionSync() {
    $$(".line-schedule-scope").forEach((scope) => {
      const accordions = $$(".line17-acc", scope);
      accordions.forEach((input) => {
        input.addEventListener("change", () => {
          accordions.forEach((other) => {
            if (other !== input) other.checked = input.checked;
          });
        });
      });
    });
  }

  function bindStationSheets() {
    $$(".line-stanice-open").forEach((input) => {
      input.addEventListener("change", () => {
        if (!input.checked) return;
        const sheet = $(".stanice-sheet", input.closest(".line-schedule-scope"));
        const body = $(".stanice-sheet__body", sheet);
        if (body) body.scrollTop = 0;
      });
    });
  }

  function updateNoticeCount() {
    const unread = $$(".notice-card.unread input").filter((input) => !input.checked).length;
    $$(".notice-count, .nav-alert span").forEach((node) => {
      node.textContent = String(unread);
      node.hidden = unread === 0;
      node.style.display = unread === 0 ? "none" : "";
    });
  }

  function toast(message) {
    let node = $(".busgo-toast");
    if (!node) {
      node = document.createElement("div");
      node.className = "busgo-toast";
      node.setAttribute("role", "status");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => node.classList.remove("is-visible"), 2200);
  }

  function capitalize(value) {
    return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
  }

  document.addEventListener("DOMContentLoaded", () => {
    redirectEmptyLinePage();
    migrate();
    applySettings();
    renderTopNav();
    renderProfileSubNav();
    renderQuickbar();
    bindSettings();
    bindFavorites();
    renderFavoritesPage();
    renderFavoritesRail();
    bindLineFilters();
    bindRouteSearch();
    bindProfile();
    bindForms();
    bindTicketsAndNotices();
    enhanceLineDepartures();
    bindLineAccordionSync();
    bindStationSheets();
  });
})();
