/* Pietro Store · Pietro Labs
   Loja estática: tudo vem de apps/apps.json. Para publicar um app, edite só o catálogo. */
const Store = (() => {
  "use strict";

  const CATALOG = "apps/apps.json";
  const SYMBOL = "assets/brand/pietro-labs-symbol.svg";

  /* ------------------------------------------------------------------ utilidades */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const fmtDate = (iso) => {
    if (!iso) return "";
    const d = new Date(`${iso}T12:00:00`);
    return isNaN(d) ? iso : d.toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
  };
  const fmtSize = (bytes) => {
    if (!bytes) return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 1
      ? `${mb.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} MB`
      : `${Math.ceil(bytes / 1024)} KB`;
  };
  const appUrl = (app) => `app.html?id=${encodeURIComponent(app.id)}`;
  const catUrl = (cat) => `./?cat=${encodeURIComponent(cat)}`;
  const vtName = (app) => `icon-${String(app.id).replace(/[^a-zA-Z0-9_-]/g, "_")}`;
  const abs = (path) => new URL(path, location.href).href;

  /* Ícones (Material Symbols, traçados simples) */
  const I = {
    search: '<path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>',
    close: '<path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
    menu: '<path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/>',
    download: '<path d="M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z"/>',
    check: '<path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>',
    info: '<path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>',
    help: '<path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/>',
    shield: '<path d="M12 1 3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"/>',
    person: '<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>',
    lock: '<path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>',
    left: '<path d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>',
    right: '<path d="M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>',
    open: '<path d="M19 19H5V5h7V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>',
    android: '<path d="M17.6 9.48l1.84-3.18c.16-.31.04-.69-.26-.85a.637.637 0 0 0-.83.22l-1.88 3.24a11.43 11.43 0 0 0-8.94 0L5.65 5.67a.643.643 0 0 0-.87-.2c-.28.18-.37.54-.22.83L6.4 9.48A10.78 10.78 0 0 0 1 18h22a10.78 10.78 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z"/>',
    heart: '<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.6 1.2 5.4 3.2 1.8-2 3.3-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/>',
    // permissões
    wifi: '<path d="m1 9 2 2c4.97-4.97 13.03-4.97 18 0l2-2C16.93 2.93 7.08 2.93 1 9zm8 8 3 3 3-3a4.237 4.237 0 0 0-6 0zm-4-4 2 2a7.074 7.074 0 0 1 10 0l2-2C15.14 9.14 8.87 9.14 5 13z"/>',
    mic: '<path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>',
    bell: '<path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    sync: '<path d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z"/>',
    finger: '<path d="M17.81 4.47c-.08 0-.16-.02-.23-.06C15.66 3.42 14 3 12.01 3c-1.98 0-3.86.47-5.57 1.41-.24.13-.54.04-.68-.2a.506.506 0 0 1 .2-.68C7.82 2.52 9.86 2 12.01 2c2.13 0 3.99.47 6.03 1.52.25.13.34.43.21.67a.49.49 0 0 1-.44.28zM3.5 9.72a.499.499 0 0 1-.41-.79c.99-1.4 2.25-2.5 3.75-3.27C9.98 4.04 14 4.03 17.15 5.65c1.5.77 2.76 1.86 3.75 3.25a.5.5 0 0 1-.12.7c-.23.16-.54.11-.7-.12a9.388 9.388 0 0 0-3.39-2.94c-2.87-1.47-6.54-1.47-9.4.01-1.36.7-2.5 1.7-3.4 2.96-.08.14-.23.21-.39.21zm6.25 12.07a.47.47 0 0 1-.35-.15c-.87-.87-1.34-1.43-2.01-2.64-.69-1.23-1.05-2.73-1.05-4.34 0-2.97 2.54-5.39 5.66-5.39s5.66 2.42 5.66 5.39c0 .28-.22.5-.5.5s-.5-.22-.5-.5c0-2.42-2.09-4.39-4.66-4.39-2.57 0-4.66 1.97-4.66 4.39 0 1.44.32 2.77.93 3.85.64 1.15 1.08 1.64 1.85 2.42.19.2.19.51 0 .71-.11.1-.24.15-.37.15z"/>',
    power: '<path d="M13 3h-2v10h2V3zm4.83 2.17-1.42 1.42A6.92 6.92 0 0 1 19 12c0 3.87-3.13 7-7 7A6.995 6.995 0 0 1 7.58 6.58L6.17 5.17A8.932 8.932 0 0 0 3 12a9 9 0 0 0 18 0c0-2.74-1.23-5.18-3.17-6.83z"/>',
    gear: '<path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/>',
  };
  const svg = (name, cls = "") => `<svg ${cls ? `class="${cls}" ` : ""}viewBox="0 0 24 24" aria-hidden="true" focusable="false">${I[name]}</svg>`;

  /* Permissões Android → texto em pt-BR. Desconhecidas aparecem pelo nome técnico. */
  const PERMISSIONS = {
    INTERNET: ["wifi", "Acesso à internet", "Pode enviar e receber dados pela rede."],
    RECORD_AUDIO: ["mic", "Microfone", "Pode gravar áudio pelo microfone enquanto você usa a função."],
    POST_NOTIFICATIONS: ["bell", "Notificações", "Pode mostrar notificações (o Android pede sua autorização)."],
    FOREGROUND_SERVICE: ["sync", "Funcionar em primeiro plano", "Pode continuar ativo mostrando uma notificação fixa."],
    FOREGROUND_SERVICE_MEDIA_PLAYBACK: ["play", "Tocar mídia em segundo plano", "Pode continuar tocando áudio com a tela apagada ou em outro app."],
    WAKE_LOCK: ["power", "Manter o aparelho ativo", "Pode impedir que o aparelho entre em repouso enquanto trabalha."],
    USE_BIOMETRIC: ["finger", "Biometria", "Pode pedir sua digital, rosto ou bloqueio de tela para confirmar que é você."],
    USE_FINGERPRINT: ["finger", "Biometria", "Pode pedir sua digital, rosto ou bloqueio de tela para confirmar que é você."],
    RECEIVE_BOOT_COMPLETED: ["power", "Iniciar com o aparelho", "Pode executar uma tarefa quando o aparelho é ligado (por exemplo, reagendar lembretes)."],
    BLUETOOTH_CONNECT: ["sync", "Bluetooth", "Pode se conectar a aparelhos Bluetooth pareados."],
    CAMERA: ["gear", "Câmera", "Pode tirar fotos e gravar vídeos."],
  };

  /* ------------------------------------------------------------------ dados */
  let cache;
  function load() {
    cache ??= fetch(CATALOG, { cache: "no-cache" })
      .then((res) => { if (!res.ok) throw new Error(`Não foi possível carregar o catálogo (${res.status}).`); return res.json(); })
      .then((data) => {
        const store = data.store || {};
        const apps = (data.apps || []).filter((a) => !a.hidden).map((a) => ({
          ...a,
          developer: a.developer || store.developer || "",
          developerUrl: a.developerUrl || store.developerUrl || "",
          permissions: a.permissions,
        }));
        apps.sort((a, b) => String(b.updated || "").localeCompare(String(a.updated || "")));
        const cats = [...new Set(apps.map((a) => a.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
        return { store, apps, cats };
      });
    return cache;
  }

  async function apkSize(app) {
    if (app.size) return app.size;
    if (!app.apk) return "";
    try {
      const res = await fetch(app.apk, { method: "HEAD" });
      return fmtSize(Number(res.headers.get("content-length")));
    } catch { return ""; }
  }

  /* ------------------------------------------------------------------ SEO */
  function setMeta({ title, description, url, image, type = "website" }) {
    document.title = title;
    const set = (sel, attr, key, val) => {
      let el = document.head.querySelector(sel);
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
      el.setAttribute("content", val);
    };
    set('meta[name="description"]', "name", "description", description);
    set('meta[property="og:title"]', "property", "og:title", title);
    set('meta[property="og:description"]', "property", "og:description", description);
    set('meta[property="og:type"]', "property", "og:type", type);
    if (url) {
      set('meta[property="og:url"]', "property", "og:url", url);
      let link = document.head.querySelector('link[rel="canonical"]');
      if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
      link.href = url;
    }
    if (image) set('meta[property="og:image"]', "property", "og:image", image);
  }

  function jsonLd(obj) {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  }

  /* ------------------------------------------------------------------ estrutura comum */
  function logo() {
    return `<a class="logo" href="./" aria-label="Pietro Labs, Pietro Store: página inicial">
        <img src="${SYMBOL}" alt="" width="28" height="28">
        <span class="logo-word" aria-hidden="true"><b>Pietro</b> <span>Labs</span></span>
      </a>`;
  }

  function renderChrome({ query = "", activeCat = null, home = false } = {}) {
    const header = document.getElementById("site-header");
    header.innerHTML = `
      <div class="header-row">
        <button class="icon-btn menu-btn" type="button" id="menu-open" aria-label="Abrir menu" aria-controls="drawer">${svg("menu")}</button>
        ${logo()}
        <span class="logo-product" aria-hidden="true">Store</span>
        <form class="search" role="search" action="./" id="search-form">
          ${svg("search")}
          <label class="sr-only" for="q">Pesquisar apps</label>
          <input id="q" name="q" type="search" placeholder="Pesquisar apps" autocomplete="off" enterkeyhint="search" value="${esc(query)}">
          <button class="search-clear" type="button" id="q-clear" aria-label="Limpar busca" ${query ? "" : "hidden"}>${svg("close")}</button>
        </form>
        <button class="header-link" type="button" data-install-help>${svg("help")}Como instalar</button>
      </div>
      <nav class="cat-nav" id="cat-nav" aria-label="Categorias"></nav>`;

    document.getElementById("site-footer").innerHTML = `
      <div class="footer-inner">
        <div>
          ${logo()}
          <p>Pietro Store é a loja de apps independentes da Pietro Labs. Os apps são distribuídos como APK, diretamente deste site, fora da Google Play.</p>
        </div>
        <div>
          <h2>Loja</h2>
          <ul id="footer-cats"><li><a href="./">Todos os apps</a></li></ul>
        </div>
        <div>
          <h2>Ajuda</h2>
          <ul>
            <li><button type="button" data-install-help>Como instalar um APK</button></li>
            <li><a href="https://github.com/pietrobs/pietro-store" rel="noopener">Código da loja no GitHub</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} Pietro Labs · Independent apps &amp; software</span>
        <span class="made">Feito com <svg class="heart" viewBox="0 0 24 24" role="img" aria-label="amor">${I.heart}</svg> por Pietro</span>
      </div>`;

    document.body.insertAdjacentHTML("beforeend", `
      <dialog class="drawer" id="drawer" aria-label="Menu">
        <div class="drawer-head">
          ${logo()}
          <button class="icon-btn" type="button" id="menu-close" aria-label="Fechar menu">${svg("close")}</button>
        </div>
        <nav aria-label="Menu principal">
          <a href="./" ${home && !activeCat && !query ? 'aria-current="page"' : ""}>Início</a>
          <h2>Categorias</h2>
          <div id="drawer-cats"></div>
          <h2>Ajuda</h2>
          <button class="drawer-item" type="button" data-install-help>Como instalar um APK</button>
        </nav>
      </dialog>
      <dialog class="dialog" id="install-help" aria-labelledby="install-title">
        <h2 id="install-title">Como instalar um APK</h2>
        <ol>
          <li>Na página do app, toque em <b>Baixar APK</b>. O arquivo vem direto deste site.</li>
          <li>Abra o arquivo baixado. Na primeira vez, o Android pede para <b>permitir a instalação de apps desta fonte</b> (o navegador): autorize.</li>
          <li>Confirme em <b>Instalar</b>. O app aparece na sua tela inicial.</li>
          <li>Para atualizar, baixe a versão nova e instale por cima: seus dados continuam no aparelho.</li>
        </ol>
        <form method="dialog" class="dialog-actions"><button class="btn btn-ghost">Entendi</button></form>
      </dialog>
      <div class="toast" id="toast" role="status" aria-live="polite"></div>`);

    const drawer = $("#drawer");
    $("#menu-open").addEventListener("click", () => drawer.showModal());
    $("#menu-close").addEventListener("click", () => drawer.close());
    drawer.addEventListener("click", (e) => { if (e.target === drawer) drawer.close(); });
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-install-help]")) { drawer.close(); $("#install-help").showModal(); }
    });

    const input = $("#q");
    const clear = $("#q-clear");
    input.addEventListener("input", () => { clear.hidden = !input.value; });
    clear.addEventListener("click", () => { input.value = ""; clear.hidden = true; input.dispatchEvent(new Event("input")); input.focus(); });
    if (!home) {
      $("#search-form").addEventListener("submit", (e) => { if (!input.value.trim()) e.preventDefault(); });
    }
  }

  function fillCategories(cats, apps, activeCat, isHome) {
    const count = (c) => apps.filter((a) => a.category === c).length;
    $("#cat-nav").innerHTML =
      `<a class="cat-link" href="./" ${isHome && !activeCat ? 'aria-current="page"' : ""}>Todos</a>` +
      cats.map((c) => `<a class="cat-link" href="${catUrl(c)}" ${c === activeCat ? 'aria-current="page"' : ""}>${esc(c)}</a>`).join("");
    $("#drawer-cats").innerHTML = cats.map((c) =>
      `<a href="${catUrl(c)}" ${c === activeCat ? 'aria-current="page"' : ""}>${esc(c)}<span class="count">${count(c)}</span></a>`).join("");
    $("#footer-cats").insertAdjacentHTML("beforeend", cats.map((c) => `<li><a href="${catUrl(c)}">${esc(c)}</a></li>`).join(""));
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }

  /* ------------------------------------------------------------------ componentes */
  const metaLine = (app) => {
    const parts = [
      app.category && `<span>${esc(app.category)}</span>`,
      app.version && `<span>v${esc(app.version)}</span>`,
      app.minAndroid && `<span class="android">${svg("android")}Android ${esc(app.minAndroid)}+</span>`,
    ].filter(Boolean);
    return parts.length ? `<div class="meta">${parts.join("")}</div>` : "";
  };

  function appCard(app, i = 0, named = true) {
    return `
      <a class="app-card ripple rise" style="--i:${i}" href="${appUrl(app)}">
        <img class="app-icon" src="${esc(app.icon)}" alt="" width="72" height="72" ${named ? `style="view-transition-name:${vtName(app)}"` : ""} loading="lazy">
        <div class="body">
          <span class="name">${esc(app.name)}</span>
          ${app.shortDescription ? `<span class="desc">${esc(app.shortDescription)}</span>` : ""}
          ${metaLine(app)}
        </div>
      </a>`;
  }

  function featureCard(app, i) {
    const media = app.banner
      ? `<div class="feature-media"><img src="${esc(app.banner)}" alt="" loading="lazy"></div>`
      : `<div class="feature-media solo"><img src="${esc(app.icon)}" alt="" loading="lazy"></div>`;
    return `
      <a class="feature ripple rise" style="--i:${i};${app.color ? `--app:${esc(app.color)}` : ""}" href="${appUrl(app)}" aria-label="${esc(app.name)}: ${esc(app.shortDescription || app.category || "")}">
        ${media}
        <div class="feature-body">
          <img class="app-icon" src="${esc(app.icon)}" alt="" width="48" height="48">
          <div>
            <div class="name">${esc(app.name)}</div>
            <div class="sub">${esc(app.shortDescription || app.category || "")}</div>
          </div>
        </div>
      </a>`;
  }

  function catTile(cat, apps, i) {
    const list = apps.filter((a) => a.category === cat);
    return `
      <a class="cat-tile ripple rise" style="--i:${i}" href="${catUrl(cat)}">
        <div><b>${esc(cat)}</b><span>${list.length} ${list.length === 1 ? "app" : "apps"}</span></div>
        <div class="stack" aria-hidden="true">${list.slice(0, 3).map((a) => `<img src="${esc(a.icon)}" alt="">`).join("")}</div>
      </a>`;
  }

  function emptyState(title, text, action = "") {
    return `<div class="empty">
        <img src="${SYMBOL}" alt="">
        <h2>${title}</h2>
        <p>${text}</p>
        ${action}
      </div>`;
  }

  const skeleton = (n = 3) => `<div class="skeleton" aria-hidden="true">${"<div></div>".repeat(n)}</div>`;

  /* ------------------------------------------------------------------ vitrine */
  async function renderHome() {
    const params = new URLSearchParams(location.search);
    let query = params.get("q") || "";
    let cat = params.get("cat") || null;
    renderChrome({ query, activeCat: cat, home: true });

    const main = $("#main");
    main.innerHTML = skeleton(3);

    let data;
    try { data = await load(); }
    catch (e) { main.innerHTML = emptyState("Não foi possível abrir a loja", esc(e.message), `<a class="btn btn-outline" href="./">Tentar de novo</a>`); return; }
    const { store, apps, cats } = data;
    if (cat && !cats.includes(cat)) cat = null;
    fillCategories(cats, apps, cat, true);

    const input = $("#q");
    $("#search-form").addEventListener("submit", (e) => { e.preventDefault(); input.blur(); });
    input.addEventListener("input", () => {
      query = input.value;
      const url = new URL(location.href);
      query.trim() ? url.searchParams.set("q", query.trim()) : url.searchParams.delete("q");
      history.replaceState(null, "", url);
      draw();
    });

    function draw() {
      const q = norm(query.trim());
      if (q) {
        const results = apps.filter((a) =>
          norm([a.name, a.shortDescription, a.description, a.category, a.developer, ...(a.tags || [])].join(" ")).includes(q));
        main.innerHTML = `
          <section class="section">
            <div class="section-head"><div><h1>Resultados para “${esc(query.trim())}”</h1>
              <p>${results.length} ${results.length === 1 ? "app encontrado" : "apps encontrados"}</p></div></div>
            ${results.length
              ? `<div class="app-grid">${results.map((a, i) => appCard(a, i)).join("")}</div>`
              : emptyState("Nenhum app encontrado", "Tente outro termo, como o nome do app, uma categoria ou o que ele faz.",
                  `<button class="btn btn-outline" type="button" id="clear-search">Limpar busca</button>`)}
          </section>`;
        $("#clear-search")?.addEventListener("click", () => $("#q-clear").click());
        setMeta({ title: `Busca: ${query.trim()} · Pietro Store`, description: `Resultados da busca na Pietro Store.` });
        return;
      }

      if (cat) {
        const list = apps.filter((a) => a.category === cat);
        main.innerHTML = `
          <section class="section">
            <div class="section-head"><div><h1>${esc(cat)}</h1><p>${list.length} ${list.length === 1 ? "app" : "apps"} nesta categoria</p></div></div>
            <div class="app-grid">${list.map((a, i) => appCard(a, i)).join("")}</div>
          </section>`;
        setMeta({
          title: `${cat} · Pietro Store`,
          description: `Apps de ${cat} da Pietro Labs para baixar e instalar no Android.`,
          url: abs(catUrl(cat)),
        });
        return;
      }

      if (!apps.length) {
        main.innerHTML = emptyState("Nenhum app publicado ainda", "Os apps da Pietro Labs vão aparecer aqui assim que forem publicados.");
        return;
      }

      const feats = apps.filter((a) => a.featured);
      main.innerHTML = `
        <h1 class="sr-only">Pietro Store: apps Android da Pietro Labs</h1>
        ${feats.length ? `
        <section class="section" aria-labelledby="h-feat">
          <div class="section-head"><div><h2 id="h-feat">Em destaque</h2><p>Escolhidos pela Pietro Labs</p></div></div>
          <div class="featured">${feats.map((a, i) => featureCard(a, i)).join("")}</div>
        </section>` : ""}
        <section class="section" aria-labelledby="h-all">
          <div class="section-head"><div><h2 id="h-all">Todos os apps</h2><p>Atualizados recentemente primeiro</p></div></div>
          <div class="app-grid">${apps.map((a, i) => appCard(a, i)).join("")}</div>
        </section>
        ${cats.length > 1 ? `
        <section class="section" aria-labelledby="h-cats">
          <div class="section-head"><div><h2 id="h-cats">Categorias</h2></div></div>
          <div class="cat-grid">${cats.map((c, i) => catTile(c, apps, i)).join("")}</div>
        </section>` : ""}`;
      setMeta({
        title: "Pietro Store · Apps Android da Pietro Labs",
        description: "Baixe os apps Android independentes da Pietro Labs: APKs oficiais com versão, tamanho, permissões e SHA-256 de cada arquivo.",
        url: store.siteUrl || abs("./"),
      });
    }

    draw();
  }

  /* ------------------------------------------------------------------ página do app */
  async function renderDetail() {
    renderChrome();
    const main = $("#main");
    main.innerHTML = skeleton(2);

    let data;
    try { data = await load(); }
    catch (e) { main.innerHTML = emptyState("Não foi possível abrir a loja", esc(e.message), `<a class="btn btn-outline" href="./">Voltar à loja</a>`); return; }
    const { store, apps, cats } = data;
    const id = new URLSearchParams(location.search).get("id");
    const app = apps.find((a) => a.id === id);
    fillCategories(cats, apps, app?.category, false);

    if (!app) {
      main.innerHTML = emptyState("App não encontrado", "Esse endereço não corresponde a nenhum app da loja. Ele pode ter sido removido ou renomeado.",
        `<a class="btn btn-primary" href="./">Ver todos os apps</a>`);
      setMeta({ title: "App não encontrado · Pietro Store", description: "App não encontrado na Pietro Store." });
      return;
    }

    const size = await apkSize(app);
    const fileName = app.apk ? app.apk.split("/").pop() : "";
    const perms = app.permissions;
    const asksInternet = Array.isArray(perms) && perms.includes("INTERNET");

    const stats = [
      app.version && [`v${app.version}`, "Versão"],
      size && [size, "Tamanho"],
      app.minAndroid && [`${app.minAndroid}+`, "Android"],
      app.updated && [fmtDate(app.updated), "Atualizado"],
    ].filter(Boolean);

    const fileFacts = [
      ["Versão", app.version && `${app.version}${app.versionCode ? ` (build ${app.versionCode})` : ""}`],
      ["Publicado em", fmtDate(app.updated)],
      ["Tamanho do APK", size],
      ["Requer", app.minAndroid && `Android ${app.minAndroid} ou mais recente`],
      ["Pacote", app.packageName],
      ["Arquivo", fileName],
    ].filter(([, v]) => v);

    const releases = [
      { version: app.version, date: app.updated, notes: app.whatsNew, current: true },
      ...(app.versions || []).map((v) => ({ ...v, current: false })),
    ].filter((v) => v.version);

    const others = apps.filter((a) => a.id !== app.id);
    const shots = app.screenshots || [];

    // Permissões (deduplicadas pelo rótulo: digital + biometria viram um item só)
    let permHtml = "";
    if (Array.isArray(perms)) {
      const seen = new Set();
      const items = perms.map((p) => {
        const [icon, label, text] = PERMISSIONS[p] || ["gear", p.replace(/_/g, " ").toLowerCase(), "Permissão declarada pelo app."];
        if (seen.has(label)) return "";
        seen.add(label);
        const codes = perms.filter((q) => (PERMISSIONS[q] || [])[1] === label);
        return `<li>${svg(icon)}<div><b>${esc(label)}</b><span>${esc(text)}</span><code>${esc((codes.length ? codes : [p]).join(", "))}</code></div></li>`;
      }).join("");
      permHtml = `
        <section class="block" aria-labelledby="h-perm">
          <h2 id="h-perm">Permissões</h2>
          <p class="sub">Lidas do próprio APK. O Android pede sua autorização para as permissões sensíveis.</p>
          ${perms.length
            ? `<ul class="perm-list">${items}</ul>`
            : `<ul class="perm-list"><li>${svg("check")}<div><b>Nenhuma permissão especial</b><span>O app não pede acesso a internet, microfone, câmera, localização, contatos ou arquivos.</span></div></li></ul>`}
        </section>`;
    }

    main.innerHTML = `
      <nav class="crumbs" aria-label="Você está em">
        <a href="./">Início</a><span aria-hidden="true">›</span>
        ${app.category ? `<a href="${catUrl(app.category)}">${esc(app.category)}</a><span aria-hidden="true">›</span>` : ""}
        <span aria-current="page">${esc(app.name)}</span>
      </nav>

      <section class="app-hero">
        <img class="app-icon" src="${esc(app.icon)}" alt="Ícone do ${esc(app.name)}" width="128" height="128" style="view-transition-name:${vtName(app)}">
        <div class="hero-head">
          <h1>${esc(app.name)}</h1>
          ${app.developerUrl ? `<a class="dev" href="${esc(app.developerUrl)}" rel="noopener">${esc(app.developer)}</a>` : `<span class="dev">${esc(app.developer)}</span>`}
          ${app.shortDescription ? `<p class="tagline">${esc(app.shortDescription)}</p>` : ""}
        </div>
        <div class="hero-rest">
          ${stats.length ? `<div class="stats">${stats.map(([b, s]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>` : ""}
          <div class="actions">
            ${app.apk
              ? `<a class="btn btn-primary btn-download ripple" id="download" href="${esc(app.apk)}" download="${esc(fileName)}">
                   <span class="bar"></span><span class="label">${svg("download")}<span class="txt">Baixar APK</span>${size ? `<span class="size">· ${esc(size)}</span>` : ""}</span>
                 </a>`
              : `<button class="btn btn-primary" disabled>Em breve</button>`}
            ${shots.length ? `<a class="btn btn-outline ripple" href="#capturas">Ver capturas</a>` : ""}
          </div>
          <div class="notice" role="note">
            ${svg("info")}
            <p><b>Instalação fora da Google Play.</b> O APK é baixado diretamente deste site e o Android vai pedir que você permita a instalação de apps desta fonte. <button type="button" data-install-help>Como instalar</button></p>
          </div>
        </div>
      </section>

      ${shots.length ? `
      <div class="shots-wrap" id="capturas">
        <h2 class="sr-only">Capturas de tela</h2>
        <button class="shots-nav prev" type="button" aria-label="Capturas anteriores" disabled>${svg("left")}</button>
        <div class="shots" tabindex="0" aria-label="Capturas de tela do ${esc(app.name)}">
          ${shots.map((s, i) => `<button type="button" aria-label="Ampliar captura ${i + 1} de ${shots.length}"><img src="${esc(s)}" alt="Captura de tela ${i + 1} do ${esc(app.name)}" loading="lazy"></button>`).join("")}
        </div>
        <button class="shots-nav next" type="button" aria-label="Próximas capturas">${svg("right")}</button>
      </div>` : ""}

      <div class="detail-grid">
        <div>
          ${app.description || app.shortDescription ? `
          <section class="block" aria-labelledby="h-about">
            <h2 id="h-about">Sobre este app</h2>
            <p class="text">${esc(app.description || app.shortDescription)}</p>
            ${(app.tags || []).length ? `<div class="chips">${app.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : ""}
          </section>` : ""}

          ${releases.length ? `
          <section class="block" aria-labelledby="h-news">
            <h2 id="h-news">Novidades e versões</h2>
            <ol class="changelog">${releases.map((v) => `
              <li class="${v.current ? "current" : ""}">
                <div class="head"><b>Versão ${esc(v.version)}</b>${v.current ? `<span class="badge">Atual</span>` : ""}${v.date ? `<time datetime="${esc(v.date)}">${esc(fmtDate(v.date))}</time>` : ""}</div>
                ${v.notes ? `<p>${esc(v.notes)}</p>` : ""}
                ${!v.current && v.apk ? `<a class="btn btn-ghost btn-sm" href="${esc(v.apk)}" download>${svg("download")}Baixar esta versão</a>` : ""}
              </li>`).join("")}
            </ol>
          </section>` : ""}

          ${permHtml}
        </div>

        <aside aria-label="Detalhes do arquivo e do desenvolvedor">
          <section class="side-card" aria-labelledby="h-file">
            <h2 id="h-file">${svg("shield")}Arquivo de instalação</h2>
            <dl class="facts">
              ${fileFacts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}
              ${app.sha256 ? `
              <div><dt>SHA-256</dt><dd>
                <div class="hash"><code id="sha">${esc(app.sha256)}</code>
                  <button class="btn btn-outline" type="button" id="copy-sha" aria-label="Copiar SHA-256">Copiar</button></div>
              </dd></div>` : ""}
            </dl>
            ${app.sha256 ? `<p class="hint">Para conferir o arquivo baixado, compare com o resultado de <code>certutil -hashfile ${esc(fileName)} SHA256</code> (Windows) ou <code>sha256sum ${esc(fileName)}</code> (Linux/macOS).</p>` : ""}
          </section>

          ${Array.isArray(perms) || app.privacyPolicy ? `
          <section class="side-card" aria-labelledby="h-priv">
            <h2 id="h-priv">${svg("lock")}Privacidade</h2>
            <ul class="check-list">
              ${Array.isArray(perms) ? (asksInternet
                ? `<li class="info">${svg("info")}<span>Pede acesso à internet. Veja em Permissões o que mais ele usa.</span></li>`
                : `<li class="yes">${svg("check")}<span>Não pede acesso à internet: sem essa permissão, o app não consegue enviar dados pela rede.</span></li>`) : ""}
              ${Array.isArray(perms) ? `<li class="info">${svg("info")}<span>${perms.length ? `Declara ${perms.length} ${perms.length === 1 ? "permissão" : "permissões"} no Android.` : "Não declara permissões especiais no Android."}</span></li>` : ""}
            </ul>
            ${app.privacyPolicy ? `<a class="link" href="${esc(app.privacyPolicy)}" rel="noopener">Política de privacidade ${svg("open")}</a>` : ""}
          </section>` : ""}

          <section class="side-card" aria-labelledby="h-dev">
            <h2 id="h-dev">${svg("person")}Desenvolvedor</h2>
            <p><b>${esc(app.developer || store.brand || "Pietro Labs")}</b></p>
            <p>${esc(store.brand || "Pietro Labs")} · ${esc(store.tagline || "Independent apps & software")}</p>
            ${app.developerUrl ? `<a class="link" href="${esc(app.developerUrl)}" rel="noopener">${/github\.com/.test(app.developerUrl) ? "Perfil no GitHub" : "Site do desenvolvedor"} ${svg("open")}</a>` : ""}
          </section>
        </aside>
      </div>

      ${others.length ? `
      <section class="section" aria-labelledby="h-more">
        <div class="section-head"><div><h2 id="h-more">Mais apps da Pietro Labs</h2></div></div>
        <div class="app-grid">${others.map((a, i) => appCard(a, i, false)).join("")}</div>
      </section>` : ""}`;

    // SEO
    const url = abs(appUrl(app));
    setMeta({
      title: `${app.name} · Baixar APK · Pietro Store`,
      description: app.shortDescription || `${app.name}, app Android da Pietro Labs.`,
      url,
      image: abs(app.banner || app.icon),
      type: "website",
    });
    jsonLd({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: app.name,
      description: app.shortDescription || app.description,
      applicationCategory: app.category,
      operatingSystem: app.minAndroid ? `Android ${app.minAndroid}+` : "Android",
      softwareVersion: app.version,
      datePublished: app.updated,
      fileSize: size || undefined,
      downloadUrl: app.apk ? abs(app.apk) : undefined,
      image: abs(app.icon),
      screenshot: shots.map(abs),
      url,
      author: { "@type": "Person", name: app.developer, url: app.developerUrl || undefined },
      publisher: { "@type": "Organization", name: store.brand || "Pietro Labs" },
      offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
    });

    // Interações
    const dl = $("#download");
    if (dl) dl.addEventListener("click", () => downloadFx(dl, fileName));

    $("#copy-sha")?.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(app.sha256); toast("SHA-256 copiado"); }
      catch { getSelection().selectAllChildren($("#sha")); toast("Selecionado: use Ctrl+C para copiar"); }
    });

    if (shots.length) setupShots();
  }

  function setupShots() {
    const strip = $(".shots");
    const prev = $(".shots-nav.prev");
    const next = $(".shots-nav.next");
    const update = () => {
      prev.disabled = strip.scrollLeft < 8;
      next.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 8;
    };
    prev.addEventListener("click", () => strip.scrollBy({ left: -strip.clientWidth * .8 }));
    next.addEventListener("click", () => strip.scrollBy({ left: strip.clientWidth * .8 }));
    strip.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    strip.querySelectorAll("img").forEach((img) => img.complete || img.addEventListener("load", update, { once: true }));
    update();

    // Ampliar: a captura cresce a partir da miniatura (View Transitions).
    strip.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      const box = document.createElement("button");
      box.type = "button";
      box.className = "lightbox";
      box.setAttribute("aria-label", "Fechar captura ampliada");
      box.innerHTML = `<img src="${img.src}" alt="${esc(img.alt)}">`;
      const close = () => withTransition(() => { box.remove(); img.style.viewTransitionName = "shot"; })
        .then(() => { img.style.viewTransitionName = ""; btn.focus(); });
      img.style.viewTransitionName = "shot";
      withTransition(() => { img.style.viewTransitionName = ""; box.firstChild.style.viewTransitionName = "shot"; document.body.appendChild(box); })
        .then(() => box.focus());
      box.addEventListener("click", close);
      box.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    }));
  }

  function downloadFx(btn, fileName) {
    if (btn.classList.contains("loading")) return;
    const txt = btn.querySelector(".txt");
    btn.classList.add("loading");
    setTimeout(() => {
      btn.classList.remove("loading");
      txt.textContent = "Download iniciado";
      toast(`Baixando ${fileName}`);
      setTimeout(() => { txt.textContent = "Baixar APK"; }, 3000);
    }, reduced() ? 0 : 1100);
  }

  /* ------------------------------------------------------------------ efeitos globais */
  function withTransition(update) {
    if (!document.startViewTransition || reduced()) { update(); return Promise.resolve(); }
    return document.startViewTransition(update).finished.catch(() => {});
  }

  document.addEventListener("pointerdown", (ev) => {
    const el = ev.target.closest(".ripple");
    if (!el || reduced()) return;
    const r = el.getBoundingClientRect();
    const size = Math.hypot(r.width, r.height) * 2;
    const wave = document.createElement("span");
    wave.className = "ripple-wave";
    wave.style.cssText = `width:${size}px;height:${size}px;left:${ev.clientX - r.left - size / 2}px;top:${ev.clientY - r.top - size / 2}px`;
    el.appendChild(wave);
    wave.addEventListener("animationend", () => wave.remove());
  });

  return { renderHome, renderDetail, renderChrome };
})();
