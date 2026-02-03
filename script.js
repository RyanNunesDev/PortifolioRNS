// ===== Helpers =====
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

$("#year") && ($("#year").textContent = new Date().getFullYear());

// ===== Mobile menu =====
const menuBtn = $("#menuBtn");
const nav = $("#nav");

menuBtn?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(isOpen));
});

$$(".nav-link").forEach((a) => {
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
  });
});

// ===== Theme toggle =====
const themeBtn = $("#themeBtn");
const savedTheme = localStorage.getItem("theme");
if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);

const refreshThemeIcon = () => {
  const t = document.documentElement.getAttribute("data-theme");
  themeBtn && (themeBtn.textContent = t === "light" ? "🌞" : "🌙");
};
refreshThemeIcon();

themeBtn?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme");
  const next = current === "light" ? "" : "light";

  if (next) document.documentElement.setAttribute("data-theme", next);
  else document.documentElement.removeAttribute("data-theme");

  localStorage.setItem("theme", next || "");
  refreshThemeIcon();
});

// ===== Typing effect =====
const typingEl = $("#typing");
if (typingEl) {
  const words = ["interfaces.", "projetos.", "criativos.", "experiências."];
  let w = 0, i = 0, deleting = false;

  function tick() {
    const word = words[w];
    if (!deleting) {
      i++;
      typingEl.textContent = word.slice(0, i);
      if (i === word.length) {
        deleting = true;
        setTimeout(tick, 900);
        return;
      }
    } else {
      i--;
      typingEl.textContent = word.slice(0, i);
      if (i === 0) {
        deleting = false;
        w = (w + 1) % words.length;
      }
    }
    setTimeout(tick, deleting ? 45 : 70);
  }
  tick();
}

// ===== Fake contact submit =====
const form = $("#contactForm");
const statusEl = $("#formStatus");
form?.addEventListener("submit", (e) => {
  e.preventDefault();
  if (statusEl) statusEl.textContent = "Mensagem enviada! (exemplo — conecte com backend depois)";
  form.reset();
  setTimeout(() => (statusEl ? (statusEl.textContent = "") : null), 2500);
});

// ===== TOP BAR muda conforme a seção =====
const topKicker = $("#topKicker");
const topTitle = $("#topTitle");
const topSub = $("#topSub");

const allSections = $$("section.section");
let currentId = allSections[0]?.id || "home";

const applyTop = (section) => {
  if (!section) return;
  topKicker && (topKicker.textContent = section.dataset.kicker || "Seção");
  topTitle && (topTitle.textContent = section.dataset.title || "Ryan — Portfólio");
  topSub && (topSub.textContent = section.dataset.sub || "");
  const id = section.id;

  if (id && id !== currentId) {
    currentId = id;
    $$(".nav-link").forEach((l) =>
      l.classList.toggle("active", l.getAttribute("href") === "#" + id)
    );
  }
};

const obs = new IntersectionObserver((entries) => {
  const candidates = entries
    .filter((e) => e.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
  if (!candidates.length) return;
  applyTop(candidates[0].target);
}, {
  threshold: [0.55, 0.7, 0.85],
  rootMargin: "-10% 0px -35% 0px"
});

allSections.forEach((s) => obs.observe(s));
applyTop(allSections[0]);

// =======================================================
// =============== GitHub Projects (clean list) ===========
// =======================================================
const GITHUB_USER = "RyanNunesDev";
const grid = $("#projectGrid");
const filterRoot = $("#projectFilters");

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (m) => ({
    "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"
  }[m]));
}

function normLang(lang) {
  const l = (lang || "").toLowerCase();
  if (l.includes("javascript")) return "js";
  if (l.includes("typescript")) return "js";
  if (l.includes("java")) return "java";
  if (l.includes("kotlin")) return "kotlin";
  if (l.includes("html") || l.includes("css")) return "web";
  return "web";
}

function typesForRepo(repo) {
  const types = new Set();
  const lang = normLang(repo.language);
  types.add(lang);

  const txt = `${repo.name || ""} ${repo.description || ""}`.toLowerCase();
  const looksWeb = ["site", "portfolio", "landing", "web", "frontend", "html", "css", "js"]
    .some(k => txt.includes(k));
  if (looksWeb) types.add("web");
  if (lang === "js") types.add("web");

  return [...types].join(" ");
}

// ===== Thumbs com nomes EXATOS do seu assets/ =====
const THUMB_MAP = {
  // Caba da Peste
  "caba da peste": "./assets/caba-da-peste.jpeg",
  "caba-da-peste": "./assets/caba-da-peste.jpeg",
  "cabadapeste": "./assets/caba-da-peste.jpeg",

  // Studyapp
  "studyapp": "./assets/Studyapp.png",
  "study app": "./assets/Studyapp.png",
   "projeto mobile": "./assets/Studyapp.png",
  "projeto-mobile": "./assets/Studyapp.png",
  "projeto mobile study": "./assets/Studyapp.png",

  // SoftSkillHub
  "softskillhub": "./assets/Softskillhub.png",
  "soft skill hub": "./assets/Softskillhub.png",
  "soft-skill-hub": "./assets/Softskillhub.png",

  // Neon Snake
  "neon snake": "./assets/neon-snake.png",
  "neon-snake": "./assets/neon-snake.png",
  "Medusa": "./assets/neon-snake.png",

  // ProjetoBuscaqui
  "projetobuscaqui": "./assets/projetobuscaqui.png",
  "projeto buscaqui": "./assets/projetobuscaqui.png",
  "projeto-buscaqui": "./assets/projetobuscaqui.png",
};

function normalizeRepoKey(name = "") {
  return name
    .toLowerCase()
    .trim()
    .replace(/[_]/g, " ")
    .replace(/[-]/g, " ")
    .replace(/\s+/g, " ");
}

function getThumb(repoName = "") {
  const key = normalizeRepoKey(repoName);
  if (THUMB_MAP[key]) return THUMB_MAP[key];

  for (const k of Object.keys(THUMB_MAP)) {
    const nk = normalizeRepoKey(k);
    if (key.includes(nk)) return THUMB_MAP[k];
  }
  return null;
}

function repoCard(repo) {
  const langLabel = repo.language || "Projeto";
  const types = typesForRepo(repo);

  const desc = repo.description
    ? repo.description
    : "Sem descrição — vale atualizar no GitHub pra ficar mais profissional.";

  const homepageBtn = repo.homepage
    ? `<a class="btn proj demo" href="${repo.homepage}" target="_blank" rel="noreferrer"><span>DEMO</span></a>`
    : "";

  const thumb = getThumb(repo.name);

  return `
    <article class="card project" data-type="${types}">
      <div class="thumb">
        ${thumb ? `<img class="thumb-img" src="${thumb}" alt="${esc(repo.name)}" />` : ``}
        ${thumb ? `<span class="thumb-overlay"></span>` : ``}
        <div class="thumb-badge">${esc(langLabel)}</div>
        <div class="thumb-icon">${thumb ? "" : "💻"}</div>
      </div>

      <h3>${esc(repo.name)}</h3>
      <p class="muted">${esc(desc)}</p>

      <div class="tags">
        ${repo.fork ? `<span class="tag">Fork</span>` : ""}
        ${repo.stargazers_count ? `<span class="tag">★ ${repo.stargazers_count}</span>` : ""}
      </div>

      <div class="project-actions">
        ${homepageBtn}
        <a class="btn proj code" href="${repo.html_url}" target="_blank" rel="noreferrer"><span>CÓDIGO</span></a>
      </div>
    </article>
  `;
}

async function ghFetch(url) {
  const res = await fetch(url, { headers: { "Accept": "application/vnd.github+json" } });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`GitHub error ${res.status}: ${text.slice(0, 140)}`);
  }
  return res.json();
}

async function fetchUserRepos() {
  return ghFetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&type=all`);
}

async function fetchReposFromEvents() {
  const events = await ghFetch(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=100`);
  const names = new Set();
  for (const ev of events) {
    if (ev?.repo?.name) names.add(ev.repo.name);
  }

  const repos = [];
  for (const full of names) {
    try {
      const repo = await ghFetch(`https://api.github.com/repos/${full}`);
      repos.push(repo);
    } catch {}
  }
  return repos;
}

function dedupe(repos) {
  const map = new Map();
  for (const r of repos) {
    if (!r?.html_url) continue;
    map.set(r.html_url, r);
  }
  return [...map.values()];
}

function sortRepos(repos) {
  return repos.sort((a, b) => {
    const ad = new Date(a.pushed_at || a.updated_at || 0).getTime();
    const bd = new Date(b.pushed_at || b.updated_at || 0).getTime();
    return bd - ad;
  });
}

function wireFilters() {
  if (!filterRoot || !grid) return;
  const chips = $$(".chip", filterRoot);

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");

      const filter = chip.dataset.filter || "all";
      const cards = $$(".project", grid);

      cards.forEach((p) => {
        const types = (p.dataset.type || "").split(" ");
        const show = filter === "all" || types.includes(filter);
        p.style.display = show ? "" : "none";
      });
    });
  });
}

async function loadProjects() {
  if (!grid) return;

  try {
    const [userRepos, eventRepos] = await Promise.all([
      fetchUserRepos(),
      fetchReposFromEvents()
    ]);

    let repos = dedupe([...(userRepos || []), ...(eventRepos || [])])
      .filter(r => !r.archived && !r.disabled);

    repos = sortRepos(repos);

    // remove "Buscaqui" (mantém apenas ProjetoBuscaqui)
    repos = repos.filter(r => normalizeRepoKey(r.name) !== "buscaqui");

    $("#loadingCard")?.remove();

    if (!repos.length) {
      grid.insertAdjacentHTML("beforeend", `
        <article class="card project ghost-card">
          <div class="thumb">
            <div class="thumb-badge">GitHub</div>
            <div class="thumb-icon">⚠️</div>
          </div>
          <h3>Nenhum repositório encontrado</h3>
          <p class="muted">Se for rate limit, recarregue e tente de novo.</p>
        </article>
      `);
      wireFilters();
      return;
    }

    grid.insertAdjacentHTML("beforeend", repos.map(repoCard).join(""));
    wireFilters();
  } catch (err) {
    $("#loadingCard")?.remove();
    grid.insertAdjacentHTML("beforeend", `
      <article class="card project ghost-card">
        <div class="thumb">
          <div class="thumb-badge">Erro</div>
          <div class="thumb-icon">🧯</div>
        </div>
        <h3>Não consegui carregar do GitHub</h3>
        <p class="muted">Pode ser limite de requisições. Recarregue ou tente mais tarde.</p>
      </article>
    `);
    console.error(err);
    wireFilters();
  }
}

loadProjects();
