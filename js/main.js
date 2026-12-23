/* =========================================================
   Intimate Shipping — page behaviour
   1. Client logos (edit CLIENTS below)
   2. Language switch TH / EN
   3. Hero slider
   ========================================================= */

/* ---------- 1. Client logos ----------
   To add a logo: put the file in images/clients/ and add
   { name, logo } to the list. Tiles alternate between the
   two rows (1st → top, 2nd → bottom, 3rd → top, ...).
   Leave logo empty ("") to show a placeholder tile.
   big: true gives a logo more room inside its tile.          */
const CLIENTS = [
  { name: "CJ Group",                 logo: "images/clients/cj-group.png" },
  { name: "Unicord PLC",              logo: "images/clients/unicord.png" , big: true },
  { name: "T.C.S.",                   logo: "images/clients/tcs.png" , big: true },
  { name: "BST Refractory",           logo: "images/clients/bst.png" },
  { name: "PYK Panyakarnyont",        logo: "images/clients/pyk.png" },
  { name: "Taisin",                   logo: "images/clients/taisin.png" },
  { name: "Seagull",                  logo: "images/clients/seagull.png" },
  { name: "Solimac Group",            logo: "images/clients/solimac-group.png" },
  { name: "Solimac Automation",       logo: "images/clients/solimac-automation.png" },
  { name: "Tool Box Zone",            logo: "images/clients/toolbox-zone.png" },
  { name: "Yongwon Global",           logo: "images/clients/yongwon-global.png" , big: true },
  { name: "N&N Project",              logo: "images/clients/nn-project.png" },
  { name: "45 Technology",            logo: "images/clients/45-technology.png" },
  { name: "CarcamStore",              logo: "images/clients/carcamstore.png" },
  { name: "Nordika",                  logo: "images/clients/nordika.png" },
  { name: "Daiki Aluminium Industry", logo: "images/clients/daiki-aluminium.png" },
  { name: "Saha Autopart Industry",   logo: "images/clients/saha-autopart.png" },
  // TODO: company names for the logos below are not known yet
  { name: "", logo: "images/clients/client-leaf.png" },
  { name: "", logo: "images/clients/client-swirl.png" },
  { name: "", logo: "images/clients/client-green-oval.png" },
  { name: "", logo: "images/clients/client-elephant.png" },
  { name: "", logo: "images/clients/client-sss.png" }
];

const SLIDE_INTERVAL = 6000; // ms
const DEFAULT_LANG = "th";

(function () {
  const dict = window.I18N;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let lang = DEFAULT_LANG;
  let current = 0;
  let timer = null;

  // An empty string is a real value (e.g. a paragraph that only exists in one language).
  const t = (key) => {
    if (dict[lang] && key in dict[lang]) return dict[lang][key];
    return key in dict.th ? dict.th[key] : key;
  };

  /* ---------- Clients ---------- */
  function tileHTML(c, i) {
    if (c.logo) {
      return `<div class="logo-tile${c.big ? " logo-tile-big" : ""}"><img src="${c.logo}" alt="${c.name}" loading="lazy"></div>`;
    }
    const n = String(i + 1).padStart(2, "0");
    return `<div class="logo-tile" aria-hidden="true"><span class="logo-placeholder">LOGO ${n}</span></div>`;
  }
  function renderClients() {
    const row1 = [], row2 = [];
    CLIENTS.forEach((c, i) => (i % 2 === 0 ? row1 : row2).push(tileHTML(c, i)));
    // Each row is repeated twice so the loop scrolls without a gap.
    document.getElementById("clients-row-1").innerHTML = row1.join("") + row1.join("");
    document.getElementById("clients-row-2").innerHTML = row2.join("") + row2.join("");
  }

  /* ---------- Language ---------- */
  function applyLanguage(next, fromUser) {
    lang = dict[next] ? next : DEFAULT_LANG;
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.getAttribute("data-i18n-attr").split(";").forEach((pair) => {
        const [attr, key] = pair.split(":").map((s) => s.trim());
        if (attr && key) el.setAttribute(attr, t(key));
      });
    });
    document.querySelectorAll(".lang-switch [data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });

    updateHeroText(false);
    try { localStorage.setItem("lang", lang); } catch (e) { /* storage unavailable */ }

    if (fromUser) {
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("lang", lang);
        history.replaceState(null, "", url);
      } catch (e) { /* not allowed when opened as a local file in some browsers */ }
    }
  }

  function initialLanguage() {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl && dict[fromUrl]) return fromUrl;
    try {
      const saved = localStorage.getItem("lang");
      if (saved && dict[saved]) return saved;
    } catch (e) { /* storage unavailable */ }
    return DEFAULT_LANG;
  }

  /* ---------- Hero slider ---------- */
  const slides = document.querySelectorAll(".hero-media .slide");
  const tabs = document.querySelectorAll(".hero-tab");
  const heroText = document.querySelector(".hero-text");

  function updateHeroText(animate) {
    const n = current + 1;
    const write = () => {
      document.getElementById("hero-title").textContent = t(`hero.s${n}.title`);
      // Optional sub-heading (only slides that have a hero.sN.sub key).
      const sub = document.getElementById("hero-sub");
      const subKey = `hero.s${n}.sub`;
      sub.textContent = subKey in dict.th ? t(subKey) : "";
      sub.hidden = !sub.textContent;
      heroText.classList.toggle("has-sub", !sub.hidden);
      document.getElementById("hero-body").textContent = t(`hero.s${n}.body`);
    };
    if (!animate || reduceMotion) { write(); return; }
    heroText.classList.add("is-changing");
    setTimeout(() => { write(); heroText.classList.remove("is-changing"); }, 300);
  }

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
    tabs.forEach((tab, i) => {
      const active = i === current;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      const bar = tab.querySelector(".tab-progress");
      if (bar) bar.remove();
      if (active && !reduceMotion) {
        const p = document.createElement("span");
        p.className = "tab-progress";
        p.setAttribute("aria-hidden", "true");
        tab.appendChild(p);
      }
    });
    updateHeroText(true);
    restartTimer();
  }

  function restartTimer() {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => goTo(current + 1), SLIDE_INTERVAL);
  }

  /* ---------- Wire up ---------- */
  tabs.forEach((tab) => tab.addEventListener("click", () => goTo(Number(tab.dataset.slide))));
  document.getElementById("hero-prev").addEventListener("click", () => goTo(current - 1));
  document.getElementById("hero-next").addEventListener("click", () => goTo(current + 1));
  document.querySelectorAll(".lang-switch [data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => applyLanguage(btn.dataset.lang, true));
  });

  renderClients();
  applyLanguage(initialLanguage());
  goTo(0);
})();
