/* Pietro Store: catálogo estático lido de apps/apps.json. */
const Store = (() => {
  const CATALOG = "apps/apps.json";
  const ALL = "Todos";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
  ));

  const fmtDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
  };

  const fmtSize = (bytes) => {
    if (!bytes) return "";
    const mb = bytes / (1024 * 1024);
    return mb >= 1 ? `${mb.toFixed(mb >= 100 ? 0 : 1)} MB` : `${Math.ceil(bytes / 1024)} KB`;
  };

  async function load() {
    const res = await fetch(CATALOG, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Não consegui ler ${CATALOG} (${res.status})`);
    const data = await res.json();
    const store = data.store || {};
    const apps = (data.apps || []).filter((a) => !a.hidden);
    apps.forEach((a) => { a.developer = a.developer || store.developer || ""; });
    return { store, apps };
  }

  // Tamanho do APK: usa o campo "size" ou pergunta ao servidor (HEAD).
  async function apkSize(app) {
    if (app.size) return app.size;
    if (!app.apk) return "";
    try {
      const res = await fetch(app.apk, { method: "HEAD" });
      return fmtSize(Number(res.headers.get("content-length")));
    } catch { return ""; }
  }

  function card(app) {
    return `
      <a class="card" href="app.html?id=${encodeURIComponent(app.id)}">
        <img class="icon" src="${esc(app.icon)}" alt="" loading="lazy">
        <div class="name">${esc(app.name)}</div>
        <div class="meta">${esc(app.category || "")}</div>
      </a>`;
  }

  function feature(app) {
    const bg = app.banner ? `background-image:url('${esc(app.banner)}')` : `background:${esc(app.color || "var(--accent)")}`;
    return `
      <a class="feature" href="app.html?id=${encodeURIComponent(app.id)}" style="${bg}">
        <div class="row">
          <img src="${esc(app.icon)}" alt="">
          <div>
            <div class="name">${esc(app.name)}</div>
            <div class="sub">${esc(app.shortDescription || app.category || "")}</div>
          </div>
        </div>
      </a>`;
  }

  async function renderHome() {
    const grid = document.getElementById("grid");
    const empty = document.getElementById("empty");
    const emptyText = document.getElementById("empty-text");
    const tabs = document.getElementById("tabs");
    const featured = document.getElementById("featured");
    const search = document.getElementById("search");
    const title = document.getElementById("list-title");

    let apps;
    try { ({ apps } = await load()); }
    catch (e) { empty.hidden = false; emptyText.textContent = e.message; return; }

    apps.sort((a, b) => String(b.updated || "").localeCompare(String(a.updated || "")));

    const feats = apps.filter((a) => a.featured);
    if (feats.length) { featured.innerHTML = feats.map(feature).join(""); featured.hidden = false; }

    const cats = [ALL, ...new Set(apps.map((a) => a.category).filter(Boolean))];
    let current = ALL;
    if (cats.length > 2) {
      tabs.innerHTML = cats.map((c) => `<button class="tab" data-cat="${esc(c)}" aria-pressed="${c === ALL}">${esc(c)}</button>`).join("");
      tabs.addEventListener("click", (ev) => {
        const btn = ev.target.closest(".tab");
        if (!btn) return;
        current = btn.dataset.cat;
        tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", t === btn));
        draw();
      });
    }

    function draw() {
      const q = search.value.trim().toLowerCase();
      const list = apps.filter((a) =>
        (current === ALL || a.category === current) &&
        (!q || [a.name, a.shortDescription, a.category, ...(a.tags || [])].join(" ").toLowerCase().includes(q)));
      title.textContent = q ? `Resultados para "${search.value.trim()}"` : (current === ALL ? "Todos os apps" : current);
      featured.hidden = !feats.length || !!q || current !== ALL;
      grid.innerHTML = list.map(card).join("");
      empty.hidden = list.length > 0;
      emptyText.textContent = apps.length ? "Nenhum app encontrado." : "Nenhum app publicado ainda.";
    }

    search.addEventListener("input", draw);
    draw();
  }

  async function renderDetail() {
    const root = document.getElementById("detail");
    const id = new URLSearchParams(location.search).get("id");
    let apps;
    try { ({ apps } = await load()); }
    catch (e) { root.innerHTML = `<div class="empty"><p>${esc(e.message)}</p></div>`; return; }

    const app = apps.find((a) => a.id === id);
    if (!app) {
      root.innerHTML = `<div class="empty"><p>App não encontrado.</p><a href="./">Voltar para a loja</a></div>`;
      return;
    }

    document.title = `${app.name} - Pietro Store`;
    const size = await apkSize(app);
    const fileName = app.apk ? app.apk.split("/").pop() : "";

    const stats = [
      app.version && [app.version, "Versão"],
      size && [size, "Tamanho"],
      app.minAndroid && [`Android ${app.minAndroid}+`, "Requer"],
      app.ageRating && [app.ageRating, "Classificação"],
    ].filter(Boolean);

    const info = [
      ["Versão", app.version && `${app.version}${app.versionCode ? ` (${app.versionCode})` : ""}`],
      ["Atualizado em", fmtDate(app.updated)],
      ["Requer Android", app.minAndroid && `${app.minAndroid} ou mais recente`],
      ["Tamanho", size],
      ["Pacote", app.packageName],
      ["Desenvolvedor", app.developer],
      ["SHA-256 do APK", app.sha256],
    ].filter(([, v]) => v);

    const versions = (app.versions || []).filter((v) => v.apk);

    root.innerHTML = `
      <section class="hero">
        <div>
          <h1>${esc(app.name)}</h1>
          <div class="dev">${esc(app.developer)}</div>
          ${app.category ? `<div class="cat">${esc(app.category)}</div>` : ""}
          ${stats.length ? `<div class="stats">${stats.map(([b, s]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("")}</div>` : ""}
          <div class="actions">
            ${app.apk
              ? `<a class="btn btn-primary" href="${esc(app.apk)}" download="${esc(fileName)}">Instalar</a>`
              : `<button class="btn btn-primary" disabled>Em breve</button>`}
            <button class="btn btn-text" id="how">Como instalar?</button>
          </div>
        </div>
        <img class="big-icon" src="${esc(app.icon)}" alt="">
      </section>

      ${(app.screenshots || []).length ? `<div class="shots">${app.screenshots.map((s) => `<img src="${esc(s)}" alt="Captura de tela" loading="lazy">`).join("")}</div>` : ""}

      ${app.description || app.shortDescription ? `
      <section class="block">
        <h2>Sobre este app</h2>
        <p>${esc(app.description || app.shortDescription)}</p>
        ${(app.tags || []).length ? `<div class="chips">${app.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>` : ""}
      </section>` : ""}

      ${app.whatsNew ? `
      <section class="block">
        <h2>Novidades</h2>
        <p>${esc(app.whatsNew)}</p>
      </section>` : ""}

      ${info.length ? `
      <section class="block">
        <h2>Informações do app</h2>
        <div class="info">${info.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("")}</div>
      </section>` : ""}

      ${versions.length ? `
      <section class="block">
        <h2>Versões anteriores</h2>
        <ul class="versions">${versions.map((v) => `
          <li>
            <span><b>${esc(v.version)}</b> · ${esc(fmtDate(v.date))}${v.notes ? `<br>${esc(v.notes)}` : ""}</span>
            <a class="btn btn-text" href="${esc(v.apk)}" download>Baixar</a>
          </li>`).join("")}
        </ul>
      </section>` : ""}
    `;

    document.getElementById("how").addEventListener("click", () => document.getElementById("install-help").showModal());

    root.querySelectorAll(".shots img").forEach((img) => img.addEventListener("click", () => {
      const box = document.createElement("div");
      box.className = "lightbox";
      box.innerHTML = `<img src="${img.src}" alt="">`;
      box.addEventListener("click", () => box.remove());
      document.body.appendChild(box);
    }));
  }

  return { renderHome, renderDetail };
})();
