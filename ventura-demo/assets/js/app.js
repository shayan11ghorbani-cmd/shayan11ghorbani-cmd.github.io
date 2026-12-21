import { LOGO_FULL, LOGO_MARK } from "./assets.js";
import { UI, SERVICES, PROJECTS, FOUNDER, TEAM_MEMBERS, INSIGHTS, INITIAL_DASHBOARD } from "./data.js";

const state = {
  lang: localStorage.getItem("vv_lang") === "en" ? "en" : "fa",
  projectFilter: "all",
  dashTab: "admin",
  approvals: structuredClone(INITIAL_DASHBOARD.approvals),
  consultations: structuredClone(INITIAL_DASHBOARD.consultations),
  memberNotice: "",
  supportMessages: [],
  formSubmittedTrack: null
};

const ICONS = {
  layout: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg>',
  layers: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
  sparkles: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3v4M21 5h-4M5 17v4M7 19H3"/></svg>',
  code: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  trending: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
  compass: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  shield: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>'
};

function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function projectArt(p) {
  const c = p.accent || "#3b82f6";
  if (p.id === "nova-capital") {
    return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p[state.lang].title)}">
      <defs>
        <linearGradient id="g-nova" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#07132e"/><stop offset="100%" stop-color="#030816"/></linearGradient>
        <linearGradient id="line-nova" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#2563eb"/></linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#g-nova)"/>
      <g stroke="rgba(148,163,184,0.12)" stroke-width="1">
        <line x1="0" y1="90" x2="640" y2="90"/><line x1="0" y1="180" x2="640" y2="180"/><line x1="0" y1="270" x2="640" y2="270"/>
        <line x1="160" y1="0" x2="160" y2="360"/><line x1="320" y1="0" x2="320" y2="360"/><line x1="480" y1="0" x2="480" y2="360"/>
      </g>
      <rect x="44" y="42" width="552" height="276" rx="16" fill="#060f24" stroke="rgba(148,163,184,0.22)"/>
      <rect x="68" y="68" width="140" height="14" rx="7" fill="rgba(203,213,225,0.22)"/>
      <rect x="470" y="66" width="102" height="20" rx="10" fill="rgba(37,99,235,0.25)" stroke="rgba(59,130,246,0.5)"/>
      <rect x="68" y="106" width="160" height="86" rx="12" fill="#0b1734" stroke="rgba(148,163,184,0.16)"/>
      <rect x="242" y="106" width="160" height="86" rx="12" fill="#0b1734" stroke="rgba(148,163,184,0.16)"/>
      <rect x="416" y="106" width="156" height="86" rx="12" fill="#0b1734" stroke="rgba(59,130,246,0.4)"/>
      <path d="M74 282 L152 246 L232 258 L322 214 L418 228 L564 176" fill="none" stroke="url(#line-nova)" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="322" cy="214" r="5" fill="#93c5fd"/><circle cx="564" cy="176" r="6" fill="#3b82f6"/>
    </svg>`;
  }
  if (p.id === "kora-fintech") {
    return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p[state.lang].title)}">
      <rect width="640" height="360" fill="#050d21"/>
      <circle cx="490" cy="80" r="160" fill="rgba(59,130,246,0.12)"/>
      <rect x="52" y="48" width="230" height="264" rx="18" fill="#091530" stroke="rgba(148,163,184,0.22)"/>
      <rect x="76" y="76" width="70" height="70" rx="16" fill="rgba(59,130,246,0.22)" stroke="#60a5fa"/>
      <rect x="76" y="168" width="180" height="14" rx="7" fill="rgba(248,250,252,0.75)"/>
      <rect x="76" y="196" width="142" height="10" rx="5" fill="rgba(148,163,184,0.35)"/>
      <rect x="76" y="238" width="84" height="34" rx="10" fill="#2563eb"/>
      <rect x="308" y="48" width="280" height="122" rx="18" fill="#0b1734" stroke="rgba(59,130,246,0.38)"/>
      <rect x="334" y="76" width="110" height="12" rx="6" fill="rgba(203,213,225,0.4)"/>
      <rect x="334" y="106" width="224" height="36" rx="10" fill="#060f24" stroke="rgba(148,163,184,0.18)"/>
      <rect x="308" y="190" width="132" height="122" rx="18" fill="#091530" stroke="rgba(148,163,184,0.2)"/>
      <rect x="456" y="190" width="132" height="122" rx="18" fill="#091530" stroke="rgba(148,163,184,0.2)"/>
      <circle cx="374" cy="251" r="28" fill="none" stroke="#60a5fa" stroke-width="5" stroke-dasharray="120 60"/>
      <rect x="482" y="226" width="80" height="12" rx="6" fill="rgba(203,213,225,0.45)"/>
      <rect x="482" y="252" width="54" height="12" rx="6" fill="#3b82f6"/>
    </svg>`;
  }
  if (p.id === "atelier-commerce") {
    return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p[state.lang].title)}">
      <rect width="640" height="360" fill="#040b1c"/>
      <rect x="48" y="40" width="544" height="44" rx="12" fill="#091530" stroke="rgba(148,163,184,0.18)"/>
      <rect x="70" y="56" width="90" height="12" rx="6" fill="rgba(248,250,252,0.7)"/>
      <rect x="480" y="52" width="90" height="20" rx="10" fill="rgba(56,189,248,0.2)" stroke="#38bdf8"/>
      <rect x="48" y="102" width="170" height="218" rx="16" fill="#0a1736" stroke="rgba(148,163,184,0.2)"/>
      <rect x="235" y="102" width="170" height="218" rx="16" fill="#0d1d42" stroke="rgba(56,189,248,0.45)"/>
      <rect x="422" y="102" width="170" height="218" rx="16" fill="#0a1736" stroke="rgba(148,163,184,0.2)"/>
      <rect x="66" y="122" width="134" height="118" rx="10" fill="rgba(148,163,184,0.08)"/>
      <rect x="253" y="122" width="134" height="118" rx="10" fill="rgba(56,189,248,0.14)"/>
      <rect x="440" y="122" width="134" height="118" rx="10" fill="rgba(148,163,184,0.08)"/>
      <rect x="66" y="258" width="96" height="10" rx="5" fill="rgba(203,213,225,0.45)"/>
      <rect x="253" y="258" width="110" height="10" rx="5" fill="rgba(248,250,252,0.78)"/>
      <rect x="253" y="280" width="76" height="20" rx="6" fill="#2563eb"/>
      <rect x="440" y="258" width="96" height="10" rx="5" fill="rgba(203,213,225,0.45)"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 640 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(p[state.lang].title)}">
    <rect width="640" height="360" fill="#040a1a"/>
    <rect x="52" y="44" width="536" height="272" rx="18" fill="#08132c" stroke="rgba(148,163,184,0.22)"/>
    <g fill="#0c1c3f" stroke="rgba(129,140,248,0.35)">
      <rect x="84" y="210" width="52" height="78" rx="8"/>
      <rect x="164" y="176" width="52" height="112" rx="8"/>
      <rect x="244" y="150" width="52" height="138" rx="8"/>
      <rect x="324" y="122" width="52" height="166" rx="8"/>
      <rect x="404" y="92" width="52" height="196" rx="8" fill="rgba(59,130,246,0.28)" stroke="#60a5fa"/>
      <rect x="484" y="72" width="52" height="216" rx="8" fill="rgba(37,99,235,0.45)" stroke="#93c5fd"/>
    </g>
    <rect x="84" y="72" width="168" height="14" rx="7" fill="rgba(203,213,225,0.32)"/>
    <rect x="84" y="98" width="110" height="10" rx="5" fill="rgba(148,163,184,0.22)"/>
  </svg>`;
}

function setDirectionAndTitle() {
  const isFa = state.lang === "fa";
  document.documentElement.lang = isFa ? "fa" : "en";
  document.documentElement.dir = isFa ? "rtl" : "ltr";
  document.title = UI[state.lang].pageTitle;
  localStorage.setItem("vv_lang", state.lang);
}

function renderAll() {
  setDirectionAndTitle();
  const t = UI[state.lang];

  // Logos
  document.querySelectorAll("[data-logo-mark]").forEach(el => { el.src = LOGO_MARK; });
  document.querySelectorAll("[data-logo-full]").forEach(el => { el.src = LOGO_FULL; });

  // Language buttons
  document.querySelectorAll("[data-lang-switch]").forEach(btn => {
    btn.setAttribute("aria-pressed", btn.dataset.langSwitch === state.lang ? "true" : "false");
  });

  // Simple text bindings
  const mapText = (sel, val) => document.querySelectorAll(sel).forEach(el => { el.textContent = val; });
  mapText("[data-t='brandName']", t.brandName);
  mapText("[data-t='brandSub']", t.brandSub);
  mapText("[data-t='nav.home']", t.nav.home);
  mapText("[data-t='nav.about']", t.nav.about);
  mapText("[data-t='nav.services']", t.nav.services);
  mapText("[data-t='nav.projects']", t.nav.projects);
  mapText("[data-t='nav.team']", t.nav.team);
  mapText("[data-t='nav.insights']", t.nav.insights);
  mapText("[data-t='nav.contact']", t.nav.contact);
  mapText("[data-t='nav.portal']", t.nav.portal);
  mapText("[data-t='nav.consult']", t.nav.consult);

  // Hero
  mapText("[data-t='hero.eyebrow']", t.hero.eyebrow);
  mapText("[data-t='hero.title']", t.hero.title);
  mapText("[data-t='hero.subtitle']", t.hero.subtitle);
  mapText("[data-t='hero.ctaServices']", t.hero.ctaServices);
  mapText("[data-t='hero.ctaProject']", t.hero.ctaProject);
  mapText("[data-t='hero.stageParentLabel']", t.hero.stageParentLabel);
  mapText("[data-t='hero.stageParentVal']", t.hero.stageParentVal);
  mapText("[data-t='hero.stageLeadLabel']", t.hero.stageLeadLabel);
  mapText("[data-t='hero.stageLeadVal']", t.hero.stageLeadVal);
  mapText("[data-t='hero.stageArchLabel']", t.hero.stageArchLabel);
  mapText("[data-t='hero.stageArchVal']", t.hero.stageArchVal);
  mapText("[data-t='hero.stageScopeLabel']", t.hero.stageScopeLabel);
  mapText("[data-t='hero.stageScopeVal']", t.hero.stageScopeVal);

  document.getElementById("capability-strip").innerHTML = t.hero.caps.map(c => `
    <div class="cap-item">
      <div class="cap-title">${esc(c.title)}</div>
      <div class="cap-desc">${esc(c.desc)}</div>
    </div>
  `).join("");

  // About & Process
  mapText("[data-t='about.kicker']", t.about.kicker);
  mapText("[data-t='about.title']", t.about.title);
  mapText("[data-t='about.lead']", t.about.lead);
  mapText("[data-t='about.storyTitle']", t.about.storyTitle);
  mapText("[data-t='about.storyBody']", t.about.storyBody);
  mapText("[data-t='about.quote']", t.about.quote);
  mapText("[data-t='about.pillarsTitle']", t.about.pillarsTitle);
  mapText("[data-t='about.processTitle']", t.about.processTitle);

  document.getElementById("about-pillars").innerHTML = t.about.pillars.map(p => `
    <div class="pillar-row">
      <div class="pillar-num">${esc(p.num)}</div>
      <div>
        <div style="font-weight:700;margin-bottom:0.2rem">${esc(p.title)}</div>
        <div style="font-size:0.86rem;color:var(--text-secondary)">${esc(p.desc)}</div>
      </div>
    </div>
  `).join("");

  document.getElementById("process-grid").innerHTML = t.about.processSteps.map((step, i) => `
    <div class="process-step">
      <div class="process-idx">${state.lang === "fa" ? "مرحله " + (i + 1) : "STEP 0" + (i + 1)}</div>
      <div class="process-name">${esc(step)}</div>
    </div>
  `).join("");

  // Services
  mapText("[data-t='services.kicker']", t.services.kicker);
  mapText("[data-t='services.title']", t.services.title);
  mapText("[data-t='services.lead']", t.services.lead);
  document.getElementById("services-grid").innerHTML = SERVICES.map(svc => {
    const s = svc[state.lang];
    return `
      <article class="card card-interactive service-card" tabindex="0" role="button" data-open-service="${svc.id}">
        <div>
          <div class="service-icon">${ICONS[svc.icon]}</div>
          <h3 class="service-title">${esc(s.title)}</h3>
          <p class="service-desc">${esc(s.short)}</p>
        </div>
        <div class="card-link-row">
          <span>${esc(t.services.viewDetails)}</span>
          ${ICONS.arrow}
        </div>
      </article>
    `;
  }).join("");

  // Projects
  mapText("[data-t='projects.kicker']", t.projects.kicker);
  mapText("[data-t='projects.title']", t.projects.title);
  mapText("[data-t='projects.lead']", t.projects.lead);
  renderProjects();

  // Team
  mapText("[data-t='team.kicker']", t.team.kicker);
  mapText("[data-t='team.title']", t.team.title);
  mapText("[data-t='team.lead']", t.team.lead);
  mapText("[data-t='team.placeholderNote']", t.team.placeholderNote);
  renderTeam();

  // Dashboard
  mapText("[data-t='dashboard.kicker']", t.dashboard.kicker);
  mapText("[data-t='dashboard.title']", t.dashboard.title);
  mapText("[data-t='dashboard.lead']", t.dashboard.lead);
  mapText("[data-t='dashboard.phase2Badge']", t.dashboard.phase2Badge);
  renderDashboard();

  // Insights
  mapText("[data-t='insights.kicker']", t.insights.kicker);
  mapText("[data-t='insights.title']", t.insights.title);
  mapText("[data-t='insights.lead']", t.insights.lead);
  document.getElementById("insights-grid").innerHTML = INSIGHTS.map(art => {
    const a = art[state.lang];
    return `
      <article class="card card-interactive insight-card" tabindex="0" role="button" data-open-insight="${art.id}">
        <div>
          <div class="project-tags" style="margin-bottom:0.85rem">
            <span class="badge badge-accent">${esc(a.category)}</span>
            <span class="badge">${esc(a.readTime)}</span>
          </div>
          <h3 class="service-title">${esc(a.title)}</h3>
          <p class="service-desc">${esc(a.excerpt)}</p>
        </div>
        <div class="card-link-row">
          <span>${esc(t.insights.readMore)}</span>
          ${ICONS.arrow}
        </div>
      </article>
    `;
  }).join("");

  // Consultation Form
  renderConsultSection();

  // Support Widget
  renderSupportWidget();

  // Footer
  mapText("[data-t='footer.desc']", t.footer.desc);
  mapText("[data-t='footer.colNav']", t.footer.colNav);
  mapText("[data-t='footer.colServices']", t.footer.colServices);
  mapText("[data-t='footer.colLegal']", t.footer.colLegal);
  mapText("[data-t='footer.terms']", t.footer.terms);
  mapText("[data-t='footer.privacy']", t.footer.privacy);
  mapText("[data-t='footer.phase2Note']", t.footer.phase2Note);
  mapText("[data-t='footer.copyright']", t.footer.copyright);
  mapText("[data-t='footer.tagline']", t.footer.tagline);

  document.getElementById("footer-services-list").innerHTML = SERVICES.slice(0, 5).map(s => `
    <li><button type="button" data-open-service="${s.id}">${esc(s[state.lang].title)}</button></li>
  `).join("");
}

function renderProjects() {
  const t = UI[state.lang].projects;
  document.getElementById("project-filters").innerHTML = t.filters.map(f => `
    <button type="button" class="filter-pill" data-project-filter="${f.id}" aria-pressed="${state.projectFilter === f.id ? "true" : "false"}">${esc(f.label)}</button>
  `).join("");

  const list = state.projectFilter === "all"
    ? PROJECTS
    : PROJECTS.filter(p => p.cats.includes(state.projectFilter));

  document.getElementById("projects-grid").innerHTML = list.map(p => {
    const d = p[state.lang];
    return `
      <article class="card card-interactive project-card" tabindex="0" role="button" data-open-project="${p.id}">
        <div class="project-visual">${projectArt(p)}</div>
        <div class="project-body">
          <div class="project-tags">
            <span class="badge badge-accent">${esc(d.categoryLabel)}</span>
            <span class="badge badge-phase2">${esc(t.conceptBadge)}</span>
          </div>
          <h3 class="service-title" style="margin:0">${esc(d.title)}</h3>
          <p class="service-desc">${esc(d.summary)}</p>
          <div class="card-link-row" style="margin-top:auto;padding-top:0.4rem">
            <span>${esc(t.viewCase)}</span>
            ${ICONS.arrow}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function renderTeam() {
  const t = UI[state.lang].team;
  const f = FOUNDER[state.lang];
  document.getElementById("founder-spotlight").innerHTML = `
    <div class="avatar-emblem">${FOUNDER.initials}</div>
    <div>
      <div class="project-tags" style="margin-bottom:0.5rem">
        <span class="badge badge-accent">${esc(t.founderBadge)}</span>
        <span class="badge">${esc(f.parent)}</span>
      </div>
      <h3 style="margin:0 0 0.35rem;font-size:1.35rem;font-weight:800">${esc(f.name)}</h3>
      <div style="font-size:0.9rem;color:#93c5fd;font-weight:600;margin-bottom:0.55rem">${esc(f.role)}</div>
      <p style="margin:0;font-size:0.9rem;color:var(--text-secondary);max-width:65ch">${esc(f.summary)}</p>
    </div>
    <div>
      <button type="button" class="btn btn-primary" data-open-founder="true">${esc(t.founderCta)}</button>
    </div>
  `;

  // Per Section 3 of spec: Specialist cards initially display ONLY job title, not person's name!
  document.getElementById("team-grid").innerHTML = TEAM_MEMBERS.map(m => {
    const d = m[state.lang];
    return `
      <article class="card card-interactive team-role-card" tabindex="0" role="button" data-open-member="${m.id}">
        <div style="display:flex;align-items:center;gap:0.9rem">
          <div class="role-avatar">${m.code}</div>
          <div>
            <h3 class="role-title">${esc(d.roleTitle)}</h3>
            <p class="role-hint">${esc(t.cardHint)}</p>
          </div>
        </div>
        <div class="card-link-row">
          <span>${esc(t.cardAction)}</span>
          ${ICONS.arrow}
        </div>
      </article>
    `;
  }).join("");
}

function renderDashboard() {
  const t = UI[state.lang].dashboard;
  document.getElementById("dash-tabs").innerHTML = `
    <button type="button" class="tab-btn" role="tab" data-dash-tab="admin" aria-selected="${state.dashTab === "admin" ? "true" : "false"}">${esc(t.tabAdmin)}</button>
    <button type="button" class="tab-btn" role="tab" data-dash-tab="member" aria-selected="${state.dashTab === "member" ? "true" : "false"}">${esc(t.tabMember)}</button>
  `;

  const body = document.getElementById("dash-body");
  if (state.dashTab === "admin") {
    const pendingCount = state.approvals.filter(a => a.status === "pending").length;
    body.innerHTML = `
      <div class="dash-grid">
        <div class="dash-panel">
          <h3 class="dash-panel-title">
            <span>${esc(t.adminQueueTitle)}</span>
            <span class="badge badge-accent">${pendingCount} ${esc(t.statusPending)}</span>
          </h3>
          <div class="queue-list">
            ${state.approvals.map(item => {
              const title = state.lang === "fa" ? item.titleFa : item.titleEn;
              const member = state.lang === "fa" ? item.memberFa : item.memberEn;
              const stClass = item.status === "approved" ? "badge-success" : item.status === "revision" ? "badge-phase2" : "badge-accent";
              const stLabel = item.status === "approved" ? t.statusApproved : item.status === "revision" ? t.statusRevision : t.statusPending;
              return `
                <div class="queue-item">
                  <div class="queue-item-head">
                    <strong style="font-size:0.88rem">${esc(title)}</strong>
                    <span class="badge ${stClass}">${esc(stLabel)}</span>
                  </div>
                  <div style="font-size:0.8rem;color:var(--text-secondary)">${esc(member)}</div>
                  <div class="queue-actions">
                    <button type="button" class="btn btn-sm btn-success" data-approve-id="${item.id}">${esc(t.approveBtn)}</button>
                    <button type="button" class="btn btn-sm btn-warning" data-revise-id="${item.id}">${esc(t.reviseBtn)}</button>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div style="display:grid;gap:1.25rem;align-content:start">
          <div class="dash-panel">
            <h3 class="dash-panel-title">
              <span>${esc(t.adminConsultTitle)}</span>
              <span class="badge">${state.consultations.length}</span>
            </h3>
            <div class="queue-list">
              ${state.consultations.slice(0, 4).map(c => `
                <div class="queue-item" style="padding:0.75rem 0.9rem">
                  <div class="queue-item-head">
                    <strong style="font-size:0.84rem">${esc(state.lang === "fa" ? (c.nameFa || c.name) : (c.nameEn || c.name))}</strong>
                    <span class="badge">${esc(c.id)}</span>
                  </div>
                  <div style="font-size:0.79rem;color:var(--text-secondary)">
                    ${esc(state.lang === "fa" ? c.serviceFa : c.serviceEn)} · ${esc(state.lang === "fa" ? c.timeFa : c.timeEn)}
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="dash-panel">
            <h3 class="dash-panel-title"><span>${esc(t.adminPermTitle)}</span></h3>
            <div class="perm-grid">
              ${t.perms.map(p => `
                <div class="perm-box">
                  <div style="font-weight:700;color:var(--text-primary);margin-bottom:0.25rem">${esc(p.role)}</div>
                  <div style="color:var(--text-secondary);line-height:1.45">${esc(p.scope)}</div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
  } else {
    body.innerHTML = `
      <div class="dash-grid">
        <div class="dash-panel">
          <h3 class="dash-panel-title"><span>${esc(t.memberPortfolioTitle)}</span></h3>
          <form id="member-portfolio-form" style="display:grid;gap:0.85rem">
            <div class="field">
              <label for="mp-role">${state.lang === "fa" ? "نقش عضو تیم" : "Team Member Role"}</label>
              <select id="mp-role">
                ${TEAM_MEMBERS.map(m => `<option value="${m.id}">${esc(m[state.lang].roleTitle)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="mp-title">${state.lang === "fa" ? "عنوان نمونه‌کار یا تغییر پروفایل" : "Portfolio Item or Profile Update Title"}</label>
              <input id="mp-title" type="text" required placeholder="${state.lang === "fa" ? "مثلاً: طراحی سیستم بصری جدید برای اپلیکیشن" : "e.g. New Mobile App Design System"}">
            </div>
            <p style="margin:0;font-size:0.8rem;color:var(--text-secondary)">${esc(t.memberSavedNote)}</p>
            <div>
              <button type="submit" class="btn btn-primary btn-sm">${esc(t.memberSubmitBtn)}</button>
            </div>
            ${state.memberNotice ? `<div class="badge badge-success" style="white-space:normal;border-radius:10px;padding:0.65rem 0.85rem;line-height:1.5">${esc(state.memberNotice)}</div>` : ""}
          </form>
        </div>

        <div class="dash-panel">
          <h3 class="dash-panel-title"><span>${esc(t.memberTasksTitle)}</span></h3>
          <div class="queue-list">
            ${INITIAL_DASHBOARD.memberTasks.map((tk, idx) => `
              <div class="queue-item">
                <div class="queue-item-head">
                  <strong style="font-size:0.85rem">${esc(tk[state.lang])}</strong>
                  <span class="badge badge-accent">${state.lang === "fa" ? "فعال" : "Active"} #${idx + 1}</span>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }
}

function renderConsultSection() {
  const t = UI[state.lang].consult;
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set("consult-kicker", t.kicker);
  set("consult-title", t.title);
  set("consult-lead", t.lead);
  set("consult-info-title", t.infoTitle);
  set("consult-info-body", t.infoBody);
  set("consult-phase2-title", t.orderPhase2Title);
  set("consult-phase2-desc", t.orderPhase2Desc);
  document.getElementById("consult-bullets").innerHTML = t.infoBullets.map(b => `<li>${esc(b)}</li>`).join("");

  const formWrap = document.getElementById("consult-form-wrap");
  if (state.formSubmittedTrack) {
    formWrap.innerHTML = `
      <div class="form-success" role="status" aria-live="polite">
        <h3 style="margin:0 0 0.5rem;color:#6ee7b7">${esc(t.successTitle)}</h3>
        <p style="margin:0 0 1rem;font-size:0.92rem;color:var(--silver-100)">${esc(t.successBody)}</p>
        <div style="margin-bottom:1.25rem;font-weight:700">${esc(t.successTrackLabel)} <span class="badge badge-success">${esc(state.formSubmittedTrack)}</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:0.7rem">
          <button type="button" class="btn btn-primary btn-sm" id="btn-jump-dash">${esc(t.successViewDash)}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-reset-consult">${esc(t.successNew)}</button>
        </div>
      </div>
    `;
    return;
  }

  formWrap.innerHTML = `
    <form id="consult-form" novalidate>
      <div class="form-grid">
        <div class="field">
          <label for="cf-name">${esc(t.fields.name)} *</label>
          <input id="cf-name" name="name" type="text" autocomplete="name" placeholder="${esc(t.placeholders.name)}" required>
          <span class="field-error" data-err="name"></span>
        </div>
        <div class="field">
          <label for="cf-phone">${esc(t.fields.phone)} *</label>
          <input id="cf-phone" name="phone" type="tel" autocomplete="tel" placeholder="${esc(t.placeholders.phone)}" required>
          <span class="field-error" data-err="phone"></span>
        </div>
        <div class="field">
          <label for="cf-email">${esc(t.fields.email)} *</label>
          <input id="cf-email" name="email" type="email" autocomplete="email" placeholder="${esc(t.placeholders.email)}" required>
          <span class="field-error" data-err="email"></span>
        </div>
        <div class="field">
          <label for="cf-business">${esc(t.fields.business)}</label>
          <input id="cf-business" name="business" type="text" placeholder="${esc(t.placeholders.business)}">
          <span class="field-error" data-err="business"></span>
        </div>
        <div class="field">
          <label for="cf-service">${esc(t.fields.service)} *</label>
          <select id="cf-service" name="service" required>
            <option value="">${state.lang === "fa" ? "انتخاب خدمت..." : "Select a service..."}</option>
            ${SERVICES.map(s => `<option value="${s.id}">${esc(s[state.lang].title)}</option>`).join("")}
          </select>
          <span class="field-error" data-err="service"></span>
        </div>
        <div class="field">
          <label for="cf-time">${esc(t.fields.time)}</label>
          <select id="cf-time" name="time">
            ${t.times.map(tm => `<option value="${esc(tm)}">${esc(tm)}</option>`).join("")}
          </select>
          <span class="field-error" data-err="time"></span>
        </div>
        <div class="field field-full">
          <label for="cf-brief">${esc(t.fields.brief)} *</label>
          <textarea id="cf-brief" name="brief" rows="4" placeholder="${esc(t.placeholders.brief)}" required></textarea>
          <span class="field-error" data-err="brief"></span>
        </div>
        <div class="field field-full">
          <label class="checkbox-row">
            <input type="checkbox" id="cf-order" name="order">
            <span>${esc(t.fields.orderToggle)}</span>
          </label>
        </div>
        <div class="field field-full">
          <button type="submit" class="btn btn-primary">${esc(t.submit)}</button>
        </div>
      </div>
    </form>
  `;
}

function renderSupportWidget() {
  const t = UI[state.lang].support;
  document.getElementById("support-fab-label").textContent = t.fab;
  document.getElementById("support-title").textContent = t.title;
  document.getElementById("support-status").textContent = t.status;
  document.getElementById("support-input").placeholder = t.placeholder;
  document.getElementById("support-send").textContent = t.send;

  const box = document.getElementById("support-messages");
  const msgs = [{ from: "bot", text: t.welcome }, ...state.supportMessages];
  box.innerHTML = msgs.map(m => `<div class="msg-bubble ${m.from === "user" ? "msg-user" : "msg-bot"}">${esc(m.text)}</div>`).join("");
  box.scrollTop = box.scrollHeight;
}

// ==================== MODALS ====================
const modalEl = document.getElementById("vv-modal");
const modalTitle = document.getElementById("vv-modal-title");
const modalBody = document.getElementById("vv-modal-body");

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalEl.showModal();
}

function openServiceModal(id) {
  const svc = SERVICES.find(s => s.id === id);
  if (!svc) return;
  const s = svc[state.lang];
  const t = UI[state.lang].services;
  openModal(s.title, `
    <p style="margin:0;color:var(--silver-100);font-size:0.98rem">${esc(s.overview)}</p>
    <div>
      <h4 style="margin:0 0 0.5rem;color:#93c5fd">${esc(t.modalBenefits)}</h4>
      <ul class="detail-list">${s.benefits.map(b => `<li>${esc(b)}</li>`).join("")}</ul>
    </div>
    <div>
      <h4 style="margin:0 0 0.5rem;color:#93c5fd">${esc(t.modalWorkflow)}</h4>
      <ol class="detail-list">${s.workflow.map(w => `<li>${esc(w)}</li>`).join("")}</ol>
    </div>
    <div>
      <h4 style="margin:0 0 0.5rem;color:#93c5fd">${esc(t.modalDeliverables)}</h4>
      <ul class="detail-list">${s.deliverables.map(d => `<li>${esc(d)}</li>`).join("")}</ul>
    </div>
    <div>
      <h4 style="margin:0 0 0.5rem;color:#93c5fd">${esc(t.modalFaq)}</h4>
      <div style="display:grid;gap:0.75rem">
        ${s.faq.map(f => `
          <div style="padding:0.85rem;border-radius:10px;background:rgba(3,8,22,0.6);border:1px solid var(--border-subtle)">
            <div style="font-weight:700;font-size:0.9rem;margin-bottom:0.3rem">${esc(f.q)}</div>
            <div style="font-size:0.85rem;color:var(--text-secondary)">${esc(f.a)}</div>
          </div>
        `).join("")}
      </div>
    </div>
    <div>
      <button type="button" class="btn btn-primary" data-request-service="${svc.id}">${esc(t.modalCta)}</button>
    </div>
  `);
}

function openProjectModal(id) {
  const p = PROJECTS.find(x => x.id === id);
  if (!p) return;
  const d = p[state.lang];
  const t = UI[state.lang].projects;
  openModal(d.title, `
    <div class="project-visual" style="border-radius:14px;border:1px solid var(--border-subtle)">${projectArt(p)}</div>
    <div class="project-tags">
      <span class="badge badge-accent">${esc(d.categoryLabel)}</span>
      <span class="badge badge-phase2">${esc(t.conceptBadge)}</span>
    </div>
    <div><h4 style="margin:0 0 0.35rem;color:#93c5fd">${esc(t.modalChallenge)}</h4><p style="margin:0;color:var(--silver-300)">${esc(d.challenge)}</p></div>
    <div><h4 style="margin:0 0 0.35rem;color:#93c5fd">${esc(t.modalSolution)}</h4><p style="margin:0;color:var(--silver-300)">${esc(d.solution)}</p></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalSteps)}</h4><ol class="detail-list">${d.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalTech)}</h4><div class="chip-row">${d.tech.map(x => `<span class="badge">${esc(x)}</span>`).join("")}</div></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalTeam)}</h4><div class="chip-row">${d.team.map(x => `<span class="badge badge-accent">${esc(x)}</span>`).join("")}</div></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalDeliverables)}</h4><ul class="detail-list">${d.deliverables.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div><button type="button" class="btn btn-primary" data-request-service="web-design">${esc(t.modalCta)}</button></div>
  `);
}

function openFounderModal() {
  const f = FOUNDER[state.lang];
  const t = UI[state.lang].team;
  openModal(f.name, `
    <div style="display:flex;align-items:center;gap:1rem">
      <div class="avatar-emblem" style="width:64px;height:64px;font-size:1.1rem">${FOUNDER.initials}</div>
      <div>
        <div style="font-size:1.15rem;font-weight:800">${esc(f.name)}</div>
        <div style="color:#93c5fd;font-size:0.9rem;font-weight:600">${esc(f.role)}</div>
        <div style="color:var(--text-secondary);font-size:0.82rem">${esc(f.parent)}</div>
      </div>
    </div>
    <div><h4 style="margin:0 0 0.4rem;color:#93c5fd">${esc(t.modalBio)}</h4><p style="margin:0;color:var(--silver-300)">${esc(f.bio)}</p></div>
    <div><h4 style="margin:0 0 0.4rem;color:#93c5fd">${esc(t.modalExp)}</h4><p style="margin:0;color:var(--silver-300)">${esc(f.exp)}</p></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalSkills)}</h4><div class="chip-row">${f.skills.map(x => `<span class="badge badge-accent">${esc(x)}</span>`).join("")}</div></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalPortfolio)}</h4><ul class="detail-list">${f.portfolio.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div><h4 style="margin:0 0 0.4rem;color:#93c5fd">${esc(t.modalProjectsRole)}</h4><p style="margin:0;color:var(--silver-300)">${esc(f.projectRole)}</p></div>
    <div><button type="button" class="btn btn-primary" data-request-service="digital-strategy">${esc(t.modalContact)}</button></div>
  `);
}

function openMemberModal(id) {
  const m = TEAM_MEMBERS.find(x => x.id === id);
  if (!m) return;
  const d = m[state.lang];
  const t = UI[state.lang].team;
  openModal(d.roleTitle, `
    <div style="display:flex;align-items:center;gap:1rem">
      <div class="role-avatar" style="width:60px;height:60px;font-size:1.1rem">${m.code}</div>
      <div>
        <div style="font-size:1.1rem;font-weight:800">${esc(d.displayName)}</div>
        <div style="color:#93c5fd;font-size:0.9rem;font-weight:600">${esc(d.roleTitle)}</div>
        <div style="color:var(--text-secondary);font-size:0.82rem">${esc(d.specialty)}</div>
      </div>
    </div>
    <div><h4 style="margin:0 0 0.4rem;color:#93c5fd">${esc(t.modalBio)}</h4><p style="margin:0;color:var(--silver-300)">${esc(d.bio)}</p></div>
    <div><h4 style="margin:0 0 0.4rem;color:#93c5fd">${esc(t.modalExp)}</h4><p style="margin:0;color:var(--silver-300)">${esc(d.exp)}</p></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalSkills)}</h4><div class="chip-row">${d.skills.map(x => `<span class="badge badge-accent">${esc(x)}</span>`).join("")}</div></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalTools)}</h4><div class="chip-row">${d.tools.map(x => `<span class="badge">${esc(x)}</span>`).join("")}</div></div>
    <div><h4 style="margin:0 0 0.45rem;color:#93c5fd">${esc(t.modalPortfolio)}</h4><ul class="detail-list">${d.portfolio.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>
    <div><h4 style="margin:0 0 0.4rem;color:#93c5fd">${esc(t.modalProjectsRole)}</h4><p style="margin:0;color:var(--silver-300)">${esc(d.projectRole)}</p></div>
    <div><button type="button" class="btn btn-primary" data-request-service="web-design">${esc(t.modalContact)}</button></div>
  `);
}

function openInsightModal(id) {
  const art = INSIGHTS.find(x => x.id === id);
  if (!art) return;
  const a = art[state.lang];
  openModal(a.title, `
    <div class="project-tags">
      <span class="badge badge-accent">${esc(a.category)}</span>
      <span class="badge">${esc(a.readTime)}</span>
      <span class="badge">${esc(a.author)}</span>
    </div>
    ${a.body.map(p => `<p style="margin:0;color:var(--silver-300);line-height:1.85">${esc(p)}</p>`).join("")}
  `);
}

function openLegalModal(kind) {
  const l = UI[state.lang].legal;
  const title = kind === "terms" ? l.termsTitle : l.privacyTitle;
  const body = kind === "terms" ? l.termsBody : l.privacyBody;
  openModal(title, body.map(p => `<p style="margin:0;color:var(--silver-300);line-height:1.85">${esc(p)}</p>`).join(""));
}

// ==================== EVENTS ====================
document.addEventListener("click", (e) => {
  const langBtn = e.target.closest("[data-lang-switch]");
  if (langBtn) {
    state.lang = langBtn.dataset.langSwitch;
    renderAll();
    return;
  }

  const filterBtn = e.target.closest("[data-project-filter]");
  if (filterBtn) {
    state.projectFilter = filterBtn.dataset.projectFilter;
    renderProjects();
    return;
  }

  const svcCard = e.target.closest("[data-open-service]");
  if (svcCard) { openServiceModal(svcCard.dataset.openService); return; }

  const projCard = e.target.closest("[data-open-project]");
  if (projCard) { openProjectModal(projCard.dataset.openProject); return; }

  if (e.target.closest("[data-open-founder]")) { openFounderModal(); return; }

  const memCard = e.target.closest("[data-open-member]");
  if (memCard) { openMemberModal(memCard.dataset.openMember); return; }

  const insCard = e.target.closest("[data-open-insight]");
  if (insCard) { openInsightModal(insCard.dataset.openInsight); return; }

  const legalBtn = e.target.closest("[data-open-legal]");
  if (legalBtn) { openLegalModal(legalBtn.dataset.openLegal); return; }

  const reqSvc = e.target.closest("[data-request-service]");
  if (reqSvc) {
    modalEl.close();
    state.formSubmittedTrack = null;
    renderConsultSection();
    const sel = document.getElementById("cf-service");
    if (sel) sel.value = reqSvc.dataset.requestService;
    document.getElementById("consultation")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  const dashTabBtn = e.target.closest("[data-dash-tab]");
  if (dashTabBtn) {
    state.dashTab = dashTabBtn.dataset.dashTab;
    renderDashboard();
    return;
  }

  const approveBtn = e.target.closest("[data-approve-id]");
  if (approveBtn) {
    const item = state.approvals.find(a => a.id === approveBtn.dataset.approveId);
    if (item) { item.status = "approved"; renderDashboard(); }
    return;
  }

  const reviseBtn = e.target.closest("[data-revise-id]");
  if (reviseBtn) {
    const item = state.approvals.find(a => a.id === reviseBtn.dataset.reviseId);
    if (item) { item.status = "revision"; renderDashboard(); }
    return;
  }

  if (e.target.closest("#btn-jump-dash")) {
    state.dashTab = "admin";
    renderDashboard();
    document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (e.target.closest("#btn-reset-consult")) {
    state.formSubmittedTrack = null;
    renderConsultSection();
    return;
  }

  if (e.target.closest("#vv-modal-close")) {
    modalEl.close();
    return;
  }

  if (e.target.closest("#mobile-menu-open")) {
    document.getElementById("mobile-drawer").classList.add("open");
    return;
  }
  if (e.target.closest("#mobile-menu-close") || e.target.closest(".drawer-backdrop") || e.target.closest(".drawer-nav a")) {
    document.getElementById("mobile-drawer").classList.remove("open");
    return;
  }

  if (e.target.closest("#support-fab")) {
    document.getElementById("support-panel").classList.toggle("open");
    return;
  }
  if (e.target.closest("#support-close")) {
    document.getElementById("support-panel").classList.remove("open");
    return;
  }
});

// Keyboard accessibility for role="button" cards
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    const card = e.target.closest("article[role='button']");
    if (card) { e.preventDefault(); card.click(); }
  }
  if (e.key === "Escape") {
    document.getElementById("mobile-drawer").classList.remove("open");
    document.getElementById("support-panel").classList.remove("open");
  }
});

// Close modal on backdrop click
modalEl.addEventListener("click", (e) => {
  const rect = modalEl.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
    modalEl.close();
  }
});

// Form submissions
document.addEventListener("submit", (e) => {
  if (e.target.id === "consult-form") {
    e.preventDefault();
    const form = e.target;
    const t = UI[state.lang].consult.errors;
    const data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      business: form.business.value.trim(),
      service: form.service.value,
      time: form.time.value,
      brief: form.brief.value.trim()
    };

    const errs = {};
    if (data.name.length < 2) errs.name = t.name;
    if (data.phone.replace(/[^0-9+]/g, "").length < 8) errs.phone = t.phone;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errs.email = t.email;
    if (!data.service) errs.service = t.service;
    if (data.brief.length < 15) errs.brief = t.brief;

    ["name", "phone", "email", "service", "brief"].forEach(k => {
      const inp = form.elements[k];
      const errEl = form.querySelector(`[data-err="${k}"]`);
      if (errs[k]) {
        inp.classList.add("is-invalid");
        if (errEl) errEl.textContent = errs[k];
      } else {
        inp.classList.remove("is-invalid");
        if (errEl) errEl.textContent = "";
      }
    });

    if (Object.keys(errs).length > 0) return;

    const svcObj = SERVICES.find(s => s.id === data.service);
    const trackId = "VV-" + (2043 + state.consultations.length);
    state.consultations.unshift({
      id: trackId,
      name: data.business ? `${data.name} (${data.business})` : data.name,
      serviceFa: svcObj ? svcObj.fa.title : data.service,
      serviceEn: svcObj ? svcObj.en.title : data.service,
      timeFa: data.time,
      timeEn: data.time
    });
    state.formSubmittedTrack = trackId;
    renderDashboard();
    renderConsultSection();
    return;
  }

  if (e.target.id === "member-portfolio-form") {
    e.preventDefault();
    const roleId = document.getElementById("mp-role").value;
    const title = document.getElementById("mp-title").value.trim();
    if (!title) return;
    const member = TEAM_MEMBERS.find(m => m.id === roleId);
    state.approvals.unshift({
      id: "apr-" + Date.now(),
      memberFa: member ? member.fa.roleTitle : "عضو تیم",
      memberEn: member ? member.en.roleTitle : "Team Member",
      titleFa: title,
      titleEn: title,
      status: "pending"
    });
    state.memberNotice = UI[state.lang].dashboard.memberAddedToast;
    renderDashboard();
    return;
  }

  if (e.target.id === "support-form") {
    e.preventDefault();
    const inp = document.getElementById("support-input");
    const txt = inp.value.trim();
    if (!txt) return;
    state.supportMessages.push({ from: "user", text: txt });
    state.supportMessages.push({ from: "bot", text: UI[state.lang].support.autoReply });
    inp.value = "";
    renderSupportWidget();
  }
});

// Boot
renderAll();
