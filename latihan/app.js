// ==========================================================================
// QUIZ//LAB — Standalone Exam Practice Engine (mymymy/latihan)
// Terhubung langsung ke Supabase (vttmwtlqzbbiaromohrp) — Fitur 100% identik
// dengan Arena Latihan Soal e-learniz, dengan arsitektur & visual baru total.
// ==========================================================================

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const CFG = Object.freeze({
  SUPABASE_URL: "https://vttmwtlqzbbiaromohrp.supabase.co",
  SUPABASE_ANON_KEY:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0dG13dGxxemJiaWFyb21vaHJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNjg4NTMsImV4cCI6MjA4MDg0NDg1M30.16SwOEqD5ZNAgk1oWhLrL41Eqw4kkeAKTyHxkSqmpiY",
  R2_PUBLIC_BASE: "https://media.e-learniz.my.id",
  DEFAULT_CLASS: "xrpl2",
  DAILY_SWITCH_LIMIT: 2,
  CACHE_TTL_MS: 15_000,
  NON_EXAM_SLOTS: [
    "istirahat",
    "apel",
    "upacara",
    "sholat",
    "shalat",
    "makan",
    "ishoma",
    "pulang",
    "senam",
    "persiapan",
    "pengarahan",
    "pembinaan",
  ],
});

const supa = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

// ---------- 1. UTILITAS DOM, SANITIZER & KATEX ----------
function h(tag, props = null, ...children) {
  const el = document.createElement(tag);
  if (props) {
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class" || k === "className") {
        if (v) el.className = String(v);
      } else if (k === "style" && typeof v === "object") {
        Object.assign(el.style, v);
      } else if (k === "unsafeHTML") {
        el.innerHTML = String(v);
      } else if (k.startsWith("on") && typeof v === "function") {
        el.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v === true) {
        el.setAttribute(k, "");
        if (k in el) {
          try {
            el[k] = true;
          } catch {
            /* ignore */
          }
        }
      } else {
        el.setAttribute(k, String(v));
      }
    }
  }
  appendItems(el, children);
  return el;
}

function appendItems(parent, list) {
  for (const item of list) {
    if (item === null || item === undefined || item === false) continue;
    if (Array.isArray(item)) appendItems(parent, item);
    else if (item instanceof Node) parent.appendChild(item);
    else parent.appendChild(document.createTextNode(String(item)));
  }
}

function mount(target, ...nodes) {
  if (!target) return null;
  target.replaceChildren();
  appendItems(target, nodes);
  return target;
}

function ic(cls) {
  return h("i", { class: cls, "aria-hidden": "true" });
}

function slugNorm(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function isNoiseSlot(mapel) {
  const n = slugNorm(mapel);
  return !n || CFG.NON_EXAM_SLOTS.some((w) => n.includes(w));
}

function extractMajor(className) {
  const parts = String(className || "").split("-");
  const right = (parts[1] || parts[0] || "").trim();
  return (right.split(/\s+/)[0] || "KLS").toUpperCase();
}

function rotateExamDays(days) {
  const base = Array.isArray(days) && days.length ? days : ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];
  const names = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const now = new Date();
  let focus = names[now.getDay()];
  if (now.getHours() >= 15) {
    const tmr = new Date(now);
    tmr.setDate(now.getDate() + 1);
    focus = names[tmr.getDay()];
  }
  const idx = base.indexOf(focus);
  return idx === -1 ? [...base] : [...base.slice(idx), ...base.slice(0, idx)];
}

function pickIcon(slugOrName, fallback = "fa-book") {
  if (fallback && fallback !== "fa-book") return fallback;
  const n = slugNorm(slugOrName);
  if (n.includes("mtk") || n.includes("matematika")) return "fa-calculator";
  if (n.includes("pabp") || n.includes("agama")) return "fa-mosque";
  if (n.includes("pancasila") || n === "pp") return "fa-scale-balanced";
  if (n.includes("inggris")) return "fa-language";
  if (n.includes("jepang")) return "fa-torii-gate";
  if (n.includes("sunda")) return "fa-scroll";
  if (n.includes("indonesia")) return "fa-book-open";
  if (n.includes("sejarah")) return "fa-landmark";
  if (n.includes("pjok")) return "fa-person-running";
  if (n.includes("kik")) return "fa-lightbulb";
  if (n.includes("rpl")) return "fa-code";
  return fallback || "fa-book";
}

const SAFE_TAGS = new Set([
  "p",
  "h3",
  "h4",
  "b",
  "strong",
  "i",
  "em",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "br",
  "a",
  "blockquote",
  "div",
  "span",
]);

function cleanRichHTML(raw) {
  try {
    const tpl = document.createElement("template");
    tpl.innerHTML = String(raw || "");
    tpl.content
      .querySelectorAll("script, iframe, object, embed, style, form, input, button, link, meta")
      .forEach((n) => n.remove());
    tpl.content.querySelectorAll("*").forEach((n) => {
      const tag = (n.tagName || "").toLowerCase();
      if (!SAFE_TAGS.has(tag)) {
        const p = n.parentNode;
        while (n.firstChild) p.insertBefore(n.firstChild, n);
        p.removeChild(n);
        return;
      }
      [...n.attributes].forEach((a) => {
        const nm = a.name.toLowerCase();
        if (nm.startsWith("on")) {
          n.removeAttribute(a.name);
          return;
        }
        if (tag === "a" && nm === "href") {
          const val = String(a.value || "").trim();
          if (/^(javascript|data|vbscript):/i.test(val)) n.removeAttribute("href");
          else {
            n.setAttribute("target", "_blank");
            n.setAttribute("rel", "noopener noreferrer");
          }
          return;
        }
        if (nm !== "class" && !(tag === "ol" && nm === "start")) n.removeAttribute(a.name);
      });
    });
    return tpl.innerHTML;
  } catch {
    return "";
  }
}

let katexReady = null;
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Gagal memuat ${src}`));
    document.head.appendChild(s);
  });
}

async function typesetMath(container) {
  const root = container || document.body;
  if (!root) return;
  const txt = root.textContent || "";
  if (!txt.includes("\\(") && !txt.includes("\\[")) return;
  try {
    if (typeof window.renderMathInElement !== "function") {
      if (!katexReady) {
        const cssHref = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css";
        if (!document.querySelector(`link[href="${cssHref}"]`)) {
          document.head.appendChild(h("link", { rel: "stylesheet", href: cssHref }));
        }
        katexReady = loadScript("https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js")
          .then(() => loadScript("https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"))
          .catch((e) => {
            katexReady = null;
            throw e;
          });
      }
      await katexReady;
    }
    if (typeof window.renderMathInElement === "function") {
      window.renderMathInElement(root, {
        delimiters: [
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true },
        ],
        throwOnError: false,
      });
    }
  } catch {
    /* fallback teks biasa */
  }
}

function toast(msg, isErr = false) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const node = h("div", { class: `toast-item${isErr ? " is-err" : ""}` }, msg);
  stack.appendChild(node);
  setTimeout(() => {
    node.remove();
  }, 3400);
}

// ---------- 2. STORAGE, SESSION SISWA, & CACHE MEMORI ----------
function readLS(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    /* ignore */
  }
}

function removeLS(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const AdminVault = {
  getToken() {
    const s = readLS("exam_admin_v2");
    if (!s || typeof s.token !== "string" || s.token.length < 32) return null;
    if (s.expiresAt && new Date(s.expiresAt).getTime() <= Date.now()) {
      removeLS("exam_admin_v2");
      return null;
    }
    return s.token;
  },
  isAuthenticated() {
    return Boolean(AdminVault.getToken());
  },
  save(token, expiresAt) {
    writeLS("exam_admin_v2", { token, expiresAt: expiresAt || null });
  },
  clear() {
    removeLS("exam_admin_v2");
  },
};

const StudentSession = {
  get() {
    const p = readLS("exam_profile");
    if (p && p.slug) {
      const looksPriv =
        p.role === "super_admin" ||
        String(p.user_id || "") === "1" ||
        String(p.name || "").trim().toLowerCase().split(/\s+/)[0] === "nizam";
      if (looksPriv && !AdminVault.isAuthenticated()) {
        removeLS("exam_profile");
        return null;
      }
      return p;
    }
    return null;
  },

  save({ slug, name = "", userId = null, role = "student" }) {
    const payload = {
      slug: String(slug || ""),
      name: String(name || "").trim(),
      user_id: userId !== null && userId !== undefined && userId !== "" ? String(userId) : null,
      role: String(role || "student"),
      claimed: userId !== null && userId !== undefined && userId !== "",
    };
    writeLS("exam_profile", payload);
    removeLS("exam_logged_out");
    return payload;
  },

  clear() {
    removeLS("exam_profile");
    AdminVault.clear();
    try {
      localStorage.setItem("exam_logged_out", "1");
    } catch {
      /* ignore */
    }
  },

  isSuperAdmin() {
    const p = StudentSession.get();
    return Boolean(p && p.role === "super_admin" && AdminVault.isAuthenticated());
  },

  isLoggedIn() {
    const p = StudentSession.get();
    return Boolean(p && p.slug && String(p.name || "").trim());
  },

  switchRemaining() {
    if (StudentSession.isSuperAdmin()) return 99;
    const t = todayKey();
    const q = readLS("exam_logout_quota");
    const used = q && q.date === t && typeof q.n === "number" ? q.n : 0;
    return Math.max(0, CFG.DAILY_SWITCH_LIMIT - used);
  },

  consumeSwitch() {
    if (StudentSession.isSuperAdmin()) return;
    const t = todayKey();
    const q = readLS("exam_logout_quota");
    const used = q && q.date === t && typeof q.n === "number" ? q.n : 0;
    writeLS("exam_logout_quota", { date: t, n: used + 1 });
  },
};

const QuizVault = {
  getBest(classSlug, subjSlug) {
    const v = readLS(`exam_best_${classSlug}_${subjSlug}`);
    return v && typeof v.score === "number" ? v : null;
  },
  saveBest(classSlug, subjSlug, score, benar, total) {
    const prev = QuizVault.getBest(classSlug, subjSlug);
    if (!prev || score > prev.score) {
      writeLS(`exam_best_${classSlug}_${subjSlug}`, { score, benar, total, at: Date.now() });
    }
  },
  getDraft(classSlug, subjSlug) {
    const v = readLS(`exam_prog_${classSlug}_${subjSlug}`);
    return v && Array.isArray(v.answers) && typeof v.idx === "number" ? v : null;
  },
  saveDraft(classSlug, subjSlug, { idx, answers, total }) {
    writeLS(`exam_prog_${classSlug}_${subjSlug}`, { idx, answers, total, at: Date.now() });
  },
  clearDraft(classSlug, subjSlug) {
    removeLS(`exam_prog_${classSlug}_${subjSlug}`);
  },
  isAutoAdvance() {
    try {
      return localStorage.getItem("exam_autonext") !== "0";
    } catch {
      return true;
    }
  },
  setAutoAdvance(on) {
    try {
      localStorage.setItem("exam_autonext", on ? "1" : "0");
    } catch {
      /* ignore */
    }
  },
};

const MemCache = new Map();
function cacheRead(key) {
  const hit = MemCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.t >= CFG.CACHE_TTL_MS) return null;
  return hit.v;
}
function cacheWrite(key, val) {
  MemCache.set(key, { t: Date.now(), v: val });
  return val;
}

// ---------- 3. TELEMETRI REALTIME KE SUPABASE ----------
let cachedDeviceId = null;
let hbTimer = null;

function getDeviceKey() {
  if (cachedDeviceId) return cachedDeviceId;
  try {
    let k = localStorage.getItem("exam_did");
    if (!k || k.length < 4) {
      k = `d_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 9)}`;
      localStorage.setItem("exam_did", k);
    }
    cachedDeviceId = k;
  } catch {
    cachedDeviceId = `d_mem_${Math.random().toString(36).slice(2, 9)}`;
  }
  return cachedDeviceId;
}

function currentActor(fallbackSlug = "") {
  const prof = StudentSession.get();
  const name = prof && prof.name ? String(prof.name).trim() : "";
  const userId = prof && prof.user_id ? String(prof.user_id).trim() : "";
  const slug = fallbackSlug || (prof && prof.slug) || CFG.DEFAULT_CLASS;
  return { name: (name || "someone").slice(0, 80), userId, slug };
}

function getActorProgressKey() {
  const base = getDeviceKey();
  const actor = currentActor();
  if (actor.userId) return `${base}_u${actor.userId}`.slice(0, 110);
  if (actor.name && actor.name !== "someone") {
    const clean = actor.name.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 28);
    if (clean) return `${base}_n${clean}`.slice(0, 110);
  }
  return base;
}

function upsertPresence(page, slug, extra = {}) {
  const actor = currentActor(slug);
  supa
    .from("exam_presence")
    .upsert(
      {
        device_key: getDeviceKey(),
        name: actor.name,
        class_slug: actor.slug,
        page: page || "quiz",
        last_seen: new Date().toISOString(),
        ...extra,
      },
      { onConflict: "device_key" }
    )
    .then(() => {}, () => {});
}

function upsertQuizProgress(subject, classSlug, patch = {}) {
  const cleanSubj = String(subject || "").trim().toLowerCase();
  if (!cleanSubj) return;
  const actor = currentActor(classSlug);
  const best = QuizVault.getBest(actor.slug || classSlug, cleanSubj);
  supa
    .from("exam_quiz_progress")
    .upsert(
      {
        device_key: getActorProgressKey(),
        subject: cleanSubj,
        name: actor.name,
        class_slug: actor.slug,
        best_score: best ? best.score : null,
        updated_at: new Date().toISOString(),
        ...patch,
      },
      { onConflict: "device_key,subject" }
    )
    .then(() => {}, () => {});
}

function insertEvent(kind, detail, slug = "") {
  const actor = currentActor(slug);
  supa
    .from("exam_events")
    .insert({
      device_key: getDeviceKey(),
      name: actor.name,
      class_slug: actor.slug,
      kind,
      detail: String(detail || "").slice(0, 280),
    })
    .then(() => {}, () => {});
}

function startPresenceHeartbeat(classSlug) {
  upsertPresence("quiz", classSlug, { quiz_subject: "", quiz_idx: 0, quiz_total: 0 });
  insertEvent("page", "quiz", classSlug);
  if (hbTimer) clearInterval(hbTimer);
  hbTimer = setInterval(() => {
    if (document.visibilityState === "visible") upsertPresence("quiz", classSlug);
  }, 30_000);
}

function logQuizStart(subject, total, classSlug) {
  upsertPresence("quiz", classSlug, { quiz_subject: subject, quiz_idx: 0, quiz_total: total });
  upsertQuizProgress(subject, classSlug, { quiz_idx: 0, quiz_total: total, score: null, benar: null });
  insertEvent("quiz_start", `${subject} (${total} soal)`, classSlug);
}

function logQuizStep(subject, answeredCount, total, classSlug) {
  upsertPresence("quiz", classSlug, { quiz_subject: subject, quiz_idx: answeredCount, quiz_total: total });
  upsertQuizProgress(subject, classSlug, { quiz_idx: answeredCount, quiz_total: total, score: null, benar: null });
}

function logQuizComplete(subject, score, benar, total, classSlug) {
  const actor = currentActor(classSlug);
  const best = QuizVault.getBest(actor.slug || classSlug, subject);
  const topScore = Math.max(score, best ? best.score : 0);
  upsertPresence("quiz", classSlug, {
    quiz_subject: subject,
    quiz_idx: total,
    quiz_total: total,
    last_score: score,
  });
  upsertQuizProgress(subject, classSlug, {
    quiz_idx: total,
    quiz_total: total,
    score,
    benar,
    best_score: topScore,
  });
  insertEvent("quiz_finish", `${subject} nilai ${score} (${benar}/${total})`, classSlug);
  supa
    .from("exam_scores")
    .insert({
      device_key: getDeviceKey(),
      name: actor.name,
      class_slug: classSlug || actor.slug,
      subject,
      score,
      benar,
      total,
    })
    .then(() => {}, () => {});
}

// ---------- 4. DATA API SUPABASE ----------
async function fetchBundle(classParam, force = false) {
  const key = `bundle:${String(classParam || CFG.DEFAULT_CLASS).toLowerCase()}`;
  if (!force) {
    const cached = cacheRead(key);
    if (cached) return cached;
  }
  const { data, error } = await supa.rpc("exam_class_bundle", { p_class: classParam || CFG.DEFAULT_CLASS });
  if (error) throw error;
  if (!data || data.error) throw new Error((data && data.error) || "Data kelas tidak ditemukan.");
  cacheWrite(key, data);
  if (data.cls && data.cls.slug) cacheWrite(`bundle:${data.cls.slug.toLowerCase()}`, data);
  return data;
}

async function fetchActiveClasses() {
  const hit = cacheRead("classes:all");
  if (hit) return hit;
  const { data, error } = await supa
    .from("exam_classes")
    .select("*")
    .eq("is_active", true)
    .order("display_order")
    .order("id");
  if (error) throw error;
  return cacheWrite("classes:all", data || []);
}

async function fetchClassDirectory(examClassId) {
  const key = `dir:${examClassId}`;
  const hit = cacheRead(key);
  if (hit) return hit;
  const { data, error } = await supa.rpc("exam_directory", { p_exam_class_id: Number(examClassId) });
  if (error) throw error;
  return cacheWrite(key, data || { has_directory: false, accounts: [] });
}

async function fetchSubjectQuestions(subjectSlug, classId) {
  let q = supa
    .from("exam_questions")
    .select("id, subject, class_id, question, options, answer, explanation, display_order")
    .eq("subject", subjectSlug)
    .eq("is_active", true);
  if (classId) q = q.or(`class_id.is.null,class_id.eq.${Number(classId)}`);
  const { data, error } = await q.order("display_order").order("id");
  if (error) throw error;
  return data || [];
}

async function verifySuperAdminPassword(userId, password) {
  const cleanPw = String(password || "").trim();
  if (!cleanPw) return { ok: false, error: "Password wajib diisi." };
  const { data, error } = await supa.rpc("exam_login_super_admin", {
    p_user_id: String(userId || "1"),
    p_password: cleanPw,
  });
  if (!error && data) {
    if (data.ok && data.token) AdminVault.save(data.token, data.expires_at);
    return data;
  }
  const fb = await supa.rpc("exam_admin_auth", { p_action: "login", p_pin: cleanPw });
  if (fb.error) throw fb.error;
  if (fb.data && fb.data.ok && fb.data.token) {
    AdminVault.save(fb.data.token, fb.data.expires_at);
    return { ok: true, token: fb.data.token, role: "super_admin" };
  }
  return { ok: false, error: "Password akun Super Admin salah." };
}

// ---------- 5. STATE UTAMA APLIKASI ----------
const stageEl = document.getElementById("appStage");
const sheetBackdrop = document.getElementById("sheetBackdrop");
const sheetPanel = document.getElementById("sheetPanel");

let bundle = null;
let subjects = [];
let currentSubj = null;
let questions = [];
let curIdx = 0;
let answers = [];
let autoAdvance = QuizVault.isAutoAdvance();
let lastAnsweredIdx = -1;
let countdownTimer = null;
let countdownSec = 0;
let screenState = "hub"; // hub | briefing | runner | report
let selectedDayFilter = "ALL";
let searchQuery = "";

function stopCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

function readUrlParams() {
  return new URLSearchParams(window.location.search);
}

function syncUrlState(classSlug, mapelSlug = null) {
  const sp = new URLSearchParams();
  if (classSlug) sp.set("id", classSlug);
  if (mapelSlug) sp.set("mapel", mapelSlug);
  const qs = sp.toString();
  const next = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
  window.history.replaceState(null, "", next);
}

function resolveTeacher(subj) {
  if (!bundle || !Array.isArray(bundle.teachers)) return "";
  const ns = slugNorm(subj.slug);
  const nn = slugNorm(subj.name);
  const hit = bundle.teachers.find((t) => {
    const ts = slugNorm(t.slug);
    const tn = slugNorm(t.name);
    return ts === ns || tn === nn || (ns === "mtk" && ts === "matematika");
  });
  return (hit && hit.teacher) || "";
}

function findKisiForSubject(subj) {
  if (!bundle || !Array.isArray(bundle.kisi) || !subj) return null;
  const ns = slugNorm(subj.slug);
  const nn = slugNorm(subj.name);
  return (
    bundle.kisi.find((k) => {
      const ks = slugNorm(k.subject);
      return ks === ns || ks === nn || (ks.length >= 4 && nn.length >= 4 && (ks.includes(nn) || nn.includes(ks)));
    }) || null
  );
}

// ---------- 6. HEADER & TEMA ----------
function initTheme() {
  let saved = "dark";
  try {
    saved = localStorage.getItem("quizlab_theme") || "dark";
  } catch {
    saved = "dark";
  }
  applyTheme(saved);
  document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("quizlab_theme", next);
    } catch {
      /* ignore */
    }
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const icon = document.getElementById("themeToggleIcon");
  if (icon) icon.className = theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
}

function refreshHeaderUI() {
  const clsLabel = document.getElementById("headerClassLabel");
  const userBtn = document.getElementById("headerUserBtn");
  const userText = document.getElementById("headerUserText");
  const prof = StudentSession.get();
  const logged = StudentSession.isLoggedIn();

  if (clsLabel) {
    clsLabel.textContent = bundle && bundle.cls ? `${bundle.cls.name} • ASAS I` : "MEMUAT…";
  }
  if (userBtn && userText) {
    userBtn.classList.toggle("is-logged", logged);
    userBtn.classList.toggle("is-guest", !logged);
    userText.textContent = logged ? prof.name : "Masuk Akun";
  }
}

// ---------- 7. SLIDE-OVER SHEET (LOGIN SISWA, AKUN, & KISI-KISI) ----------
function openSheet(titleText, bodyNode) {
  mount(
    sheetPanel,
    h(
      "div",
      { class: "sheet-head" },
      h("h2", null, titleText),
      h(
        "button",
        { type: "button", class: "cmd-chip cmd-theme-btn", onClick: closeSheet, "aria-label": "Tutup" },
        ic("fa-solid fa-xmark")
      )
    ),
    h("div", { class: "sheet-body" }, bodyNode)
  );
  sheetBackdrop.hidden = false;
}

function closeSheet() {
  sheetBackdrop.hidden = true;
  mount(sheetPanel);
}

sheetBackdrop?.addEventListener("click", (e) => {
  if (e.target === sheetBackdrop) closeSheet();
});

function isProtectedUser(u) {
  if (!u) return false;
  return (
    u.requires_password === true ||
    u.role === "super_admin" ||
    Number(u.id) === 1 ||
    String(u.nickname || "").trim().toLowerCase() === "nizam"
  );
}

function requireLoginBeforeQuiz(pendingMapelSlug) {
  if (StudentSession.isLoggedIn()) return true;
  openLoginWizard({
    reasonMessage: "Kamu harus masuk akun terlebih dahulu untuk mengerjakan latihan soal.",
    onSuccess: (subjSlug) => {
      const target = subjSlug || pendingMapelSlug;
      if (target) showBriefingScreen(target);
    },
    pendingMapelSlug,
  });
  return false;
}

async function openLoginWizard({ reasonMessage = "", onSuccess = null, pendingMapelSlug = null } = {}) {
  const host = h("div", null, h("div", { class: "sk-line w-60 lg" }), h("div", { class: "sk-box" }));
  openSheet("Masuk Akun Siswa", host);

  let classes = (bundle && bundle.classes) || [];
  try {
    if (!classes.length) classes = await fetchActiveClasses();
  } catch (err) {
    mount(host, h("div", { class: "empty-state" }, "Gagal memuat daftar kelas: ", String(err.message || err)));
    return;
  }

  const renderStep1Class = () => {
    mount(
      host,
      reasonMessage
        ? h(
            "div",
            { class: "hero-guest-alert", style: { marginBottom: "14px" } },
            h("span", null, ic("fa-solid fa-lock"), " ", reasonMessage)
          )
        : null,
      h("div", { class: "section-heading" }, "01 // PILIH KELASMU"),
      h(
        "div",
        { class: "cls-pick-grid" },
        classes.map((cls) =>
          h(
            "button",
            {
              type: "button",
              class: `cls-pick-btn${bundle && bundle.cls && bundle.cls.id === cls.id ? " active" : ""}`,
              onClick: () => renderStep2Roster(cls),
            },
            h(
              "div",
              null,
              h("span", { class: "chip-tag chip-cyan", style: { marginBottom: "4px" } }, extractMajor(cls.name)),
              h("div", { style: { fontWeight: "700", fontSize: "0.94rem" } }, cls.name)
            ),
            ic("fa-solid fa-arrow-right")
          )
        )
      )
    );
  };

  const finalizeLogin = async (cls, name, userId = null, role = "student") => {
    StudentSession.save({ slug: cls.slug, name, userId, role });
    closeSheet();
    toast(`Berhasil masuk sebagai ${name} (${cls.name})`);

    if (!bundle || bundle.cls.slug !== cls.slug) {
      await switchActiveClass(cls.slug, pendingMapelSlug);
    } else {
      refreshHeaderUI();
      startPresenceHeartbeat(bundle.cls.slug);
      if (onSuccess) onSuccess(pendingMapelSlug);
      else if (screenState === "hub") showHubScreen();
    }
  };

  const renderStep2Roster = async (cls) => {
    mount(
      host,
      h(
        "div",
        { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" } },
        h("span", { class: "chip-tag chip-volt" }, `02 // ${cls.name}`),
        h(
          "button",
          { type: "button", class: "tbtn tbtn-sm tbtn-subtle", onClick: renderStep1Class },
          ic("fa-solid fa-arrow-left"),
          "Ganti Kelas"
        )
      ),
      h("div", { class: "sk-box" })
    );

    try {
      const dir = await fetchClassDirectory(cls.id);
      const roster = (dir && dir.accounts) || [];

      if (!dir.has_directory || !roster.length) {
        const nameInput = h("input", {
          type: "text",
          class: "form-input",
          placeholder: "Ketik nama lengkap / panggilanmu…",
          maxlength: "45",
        });

        mount(
          host,
          h(
            "div",
            { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" } },
            h("span", { class: "chip-tag chip-volt" }, `02 // ${cls.name}`),
            h(
              "button",
              { type: "button", class: "tbtn tbtn-sm tbtn-subtle", onClick: renderStep1Class },
              ic("fa-solid fa-arrow-left"),
              "Ganti Kelas"
            )
          ),
          h(
            "p",
            { style: { fontSize: "0.86rem", color: "var(--txt-500)", marginBottom: "12px" } },
            `Daftar nama otomatis untuk ${cls.name} belum ditautkan. Ketik namamu di bawah untuk langsung mengerjakan soal:`
          ),
          nameInput,
          h(
            "button",
            {
              type: "button",
              class: "tbtn tbtn-volt tbtn-lg",
              style: { width: "100%", marginTop: "12px" },
              onClick: () => {
                const nm = nameInput.value.trim();
                if (!nm) {
                  toast("Masukkan namamu terlebih dahulu!", true);
                  nameInput.focus();
                  return;
                }
                finalizeLogin(cls, nm, null, "student");
              },
            },
            "Masuk & Mulai Latihan ",
            ic("fa-solid fa-bolt")
          )
        );
        nameInput.focus();
        return;
      }

      const searchIn = h("input", {
        type: "search",
        class: "form-input",
        placeholder: `Cari namamu di ${cls.name}…`,
        autocomplete: "off",
      });
      const listWrap = h("div", { class: "roster-list" });

      const paintList = () => {
        const kw = searchIn.value.trim().toLowerCase();
        const items = roster.filter(
          (u) =>
            !kw ||
            (u.nickname || "").toLowerCase().includes(kw) ||
            (u.full_name || "").toLowerCase().includes(kw)
        );
        if (!items.length) {
          mount(listWrap, h("div", { class: "empty-state" }, `Nama "${searchIn.value}" tidak ditemukan.`));
          return;
        }
        mount(
          listWrap,
          items.map((u) => {
            const label = u.nickname || u.full_name || `Siswa ${u.id}`;
            const locked = isProtectedUser(u);
            return h(
              "button",
              {
                type: "button",
                class: "roster-row",
                onClick: () => {
                  if (locked) renderSuperAdminPwStep(cls, u);
                  else finalizeLogin(cls, label, u.id, u.role || "student");
                },
              },
              h("span", { class: "roster-init" }, String(label).trim().charAt(0).toUpperCase() || "?"),
              h(
                "div",
                { style: { flex: "1", minWidth: "0" } },
                h(
                  "div",
                  { style: { fontWeight: "700", fontSize: "0.9rem", display: "flex", alignItems: "center", gap: "6px" } },
                  label,
                  locked ? ic("fa-solid fa-lock") : null
                ),
                u.full_name && u.full_name !== label
                  ? h("small", { style: { color: "var(--txt-500)", fontSize: "0.76rem" } }, u.full_name)
                  : null
              ),
              ic("fa-solid fa-chevron-right")
            );
          })
        );
      };

      searchIn.addEventListener("input", paintList);
      paintList();

      mount(
        host,
        h(
          "div",
          { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" } },
          h("span", { class: "chip-tag chip-volt" }, `02 // PILIH NAMA (${cls.name})`),
          h(
            "button",
            { type: "button", class: "tbtn tbtn-sm tbtn-subtle", onClick: renderStep1Class },
            ic("fa-solid fa-arrow-left"),
            "Ganti Kelas"
          )
        ),
        searchIn,
        listWrap
      );
    } catch (err) {
      mount(host, h("div", { class: "empty-state" }, "Gagal memuat daftar siswa: ", String(err.message || err)));
    }
  };

  const renderSuperAdminPwStep = (cls, userObj) => {
    const pwInput = h("input", {
      type: "password",
      class: "form-input",
      placeholder: "Masukkan password akun Nizam…",
    });
    const submitBtn = h(
      "button",
      {
        type: "button",
        class: "tbtn tbtn-volt tbtn-lg",
        style: { width: "100%", marginTop: "12px" },
        onClick: async () => {
          submitBtn.disabled = true;
          try {
            const res = await verifySuperAdminPassword(userObj.id, pwInput.value);
            if (!res || !res.ok) {
              toast((res && res.error) || "Password tidak sesuai.", true);
              submitBtn.disabled = false;
              return;
            }
            finalizeLogin(cls, userObj.nickname || "Nizam", userObj.id, "super_admin");
          } catch (err) {
            toast(String(err.message || err), true);
            submitBtn.disabled = false;
          }
        },
      },
      ic("fa-solid fa-shield-halved"),
      "Verifikasi & Masuk"
    );

    pwInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") submitBtn.click();
    });

    mount(
      host,
      h(
        "button",
        {
          type: "button",
          class: "tbtn tbtn-sm tbtn-subtle",
          style: { marginBottom: "14px" },
          onClick: () => renderStep2Roster(cls),
        },
        ic("fa-solid fa-arrow-left"),
        "Kembali ke Daftar Siswa"
      ),
      h("h3", { style: { marginBottom: "6px" } }, `Akun Terproteksi: ${userObj.nickname || userObj.full_name}`),
      h(
        "p",
        { style: { fontSize: "0.84rem", color: "var(--txt-500)", marginBottom: "12px" } },
        "Akun Super Admin memerlukan verifikasi password server."
      ),
      pwInput,
      submitBtn
    );
    pwInput.focus();
  };

  renderStep1Class();
}

function openAccountSheet() {
  if (!StudentSession.isLoggedIn()) {
    openLoginWizard();
    return;
  }
  const prof = StudentSession.get();
  const isSuper = StudentSession.isSuperAdmin();
  const rem = StudentSession.switchRemaining();
  const tried = subjects.filter((s) => QuizVault.getBest(bundle.cls.slug, s.slug));

  openSheet(
    "Kartu Sesi Siswa",
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "14px" } },
      h(
        "div",
        { class: "b-stat" },
        h("small", null, isSuper ? "SUPER ADMIN TERVERIFIKASI" : "IDENTITAS AKTIF"),
        h("strong", { style: { fontSize: "1.2rem" } }, prof.name),
        h("span", { class: "chip-tag chip-cyan", style: { marginTop: "6px" } }, bundle.cls.name)
      ),
      h(
        "div",
        { class: "briefing-stats", style: { margin: "0" } },
        h(
          "div",
          { class: "b-stat" },
          h("small", null, "MAPEL DICOBA"),
          h("strong", null, `${tried.length}/${subjects.length}`)
        ),
        h(
          "div",
          { class: "b-stat" },
          h("small", null, "KUOTA GANTI HARI INI"),
          h("strong", null, isSuper ? "∞" : `${rem}x`)
        )
      ),
      h(
        "button",
        {
          type: "button",
          class: "tbtn tbtn-ghost",
          onClick: () => {
            if (!isSuper && StudentSession.switchRemaining() <= 0) {
              toast("Kuota ganti akun hari ini (2x) sudah habis. Coba lagi besok!", true);
              return;
            }
            StudentSession.consumeSwitch();
            StudentSession.clear();
            refreshHeaderUI();
            openLoginWizard();
          },
        },
        ic("fa-solid fa-repeat"),
        "Ganti Akun / Pindah Kelas"
      )
    )
  );
}

function openKisiSheet(initialSubject = null) {
  if (!bundle) return;
  const kisiList = bundle.kisi || [];
  if (!kisiList.length) {
    openSheet("Kisi-Kisi Ujian", h("div", { class: "empty-state" }, "Belum ada kisi-kisi aktif untuk kelas ini."));
    return;
  }

  const host = h("div");

  const renderSingleKisi = (item) => {
    const mediaList = Array.isArray(item.media) ? item.media : [];
    const rich = h("div", { class: "kisi-rich", unsafeHTML: cleanRichHTML(item.content || "") });
    mount(
      host,
      h(
        "button",
        {
          type: "button",
          class: "tbtn tbtn-sm tbtn-subtle",
          style: { marginBottom: "14px" },
          onClick: renderKisiIndex,
        },
        ic("fa-solid fa-arrow-left"),
        "Semua Kisi-Kisi"
      ),
      h(
        "div",
        { style: { marginBottom: "12px" } },
        item.day_name ? h("span", { class: "chip-tag chip-volt", style: { marginBottom: "6px" } }, item.day_name) : null,
        h("h3", { style: { fontFamily: "var(--font-display)", fontSize: "1.25rem" } }, item.subject)
      ),
      rich,
      mediaList.length
        ? h(
            "div",
            { style: { marginTop: "14px", display: "flex", flexDirection: "column", gap: "8px" } },
            mediaList.map((m) => {
              const url = /^https?:\/\//i.test(m.path)
                ? m.path
                : `${CFG.R2_PUBLIC_BASE}/${String(m.path || "").replace(/^\/+/, "")}`;
              return h(
                "a",
                { href: url, target: "_blank", rel: "noopener noreferrer", class: "tbtn tbtn-ghost tbtn-sm" },
                ic("fa-solid fa-paperclip"),
                m.label || "Buka Lampiran Kisi-Kisi"
              );
            })
          )
        : null
    );
    typesetMath(rich);
  };

  const renderKisiIndex = () => {
    mount(
      host,
      h(
        "div",
        { class: "roster-list", style: { marginTop: "0" } },
        kisiList.map((k) =>
          h(
            "button",
            { type: "button", class: "roster-row", onClick: () => renderSingleKisi(k) },
            h("span", { class: "roster-init" }, ic(`fa-solid ${pickIcon(k.subject)}`)),
            h(
              "div",
              { style: { flex: "1" } },
              h("div", { style: { fontWeight: "700" } }, k.subject),
              h("small", { style: { color: "var(--txt-500)" } }, k.day_name || "Jadwal Ujian")
            ),
            ic("fa-solid fa-chevron-right")
          )
        )
      )
    );
  };

  openSheet(`Kisi-Kisi • ${bundle.cls.name}`, host);
  const direct = initialSubject ? findKisiForSubject(initialSubject) : null;
  if (direct) renderSingleKisi(direct);
  else renderKisiIndex();
}

// ---------- 8. SCREEN 1: HUB PILIH MATA PELAJARAN ----------
function showHubScreen() {
  stopCountdown();
  lastAnsweredIdx = -1;
  screenState = "hub";
  syncUrlState(bundle.cls.slug, null);

  const orderedDays = rotateExamDays(bundle.exam_days);
  const sched = bundle.schedule || {};

  // Statistik ringkas
  const bestRecords = subjects.map((s) => QuizVault.getBest(bundle.cls.slug, s.slug)).filter(Boolean);
  const avgBest = bestRecords.length
    ? Math.round(bestRecords.reduce((acc, r) => acc + r.score, 0) / bestRecords.length)
    : null;
  const activeDrafts = subjects.filter((s) => {
    const d = QuizVault.getDraft(bundle.cls.slug, s.slug);
    return d && d.total === s.count && d.answers.some((a) => a !== null && a !== undefined);
  }).length;

  // Strip jadwal
  const schedNodes = orderedDays
    .map((day, idx) => {
      const cleanSlots = (sched[day] || []).filter((s) => !isNoiseSlot(s.mapel));
      if (!cleanSlots.length) return null;
      return h(
        "div",
        { class: `sched-node${idx === 0 ? " is-focus" : ""}` },
        h(
          "div",
          { class: "sched-node-head" },
          h("span", null, day),
          idx === 0 ? h("span", { class: "chip-tag chip-volt" }, "FOKUS") : null
        ),
        h(
          "ul",
          null,
          cleanSlots.map((s) =>
            h(
              "li",
              null,
              h("span", null, s.mapel),
              s.jam ? h("small", null, String(s.jam).split("-")[0].trim()) : null
            )
          )
        )
      );
    })
    .filter(Boolean);

  // Kelompokkan mapel per hari jadwal
  const usedSlugs = new Set();
  const allGroups = [];
  orderedDays.forEach((day, dIdx) => {
    const daySlots = sched[day] || [];
    const matched = subjects.filter((s) => {
      const ns = slugNorm(s.slug);
      const nn = slugNorm(s.name);
      const ok = daySlots.some((r) => {
        const nm = slugNorm(r.mapel);
        return (ns && (ns.includes(nm) || nm.includes(ns))) || (nn && (nn.includes(nm) || nm.includes(nn)));
      });
      if (ok) usedSlugs.add(s.slug);
      return ok;
    });
    if (matched.length) allGroups.push({ day, isFocus: dIdx === 0, items: matched });
  });

  const ungrouped = subjects.filter((s) => !usedSlugs.has(s.slug));
  if (ungrouped.length) allGroups.push({ day: "Mapel Lainnya", isFocus: false, items: ungrouped });

  const listContainer = h("div");
  const tabsContainer = h("div", { class: "day-tabs" });

  const searchInput = h("input", {
    type: "search",
    placeholder: "Cari mata pelajaran atau guru…",
    value: searchQuery,
    autocomplete: "off",
  });

  const paintFilteredClusters = () => {
    const dayOptions = ["ALL", ...allGroups.map((g) => g.day)];
    mount(
      tabsContainer,
      dayOptions.map((d) =>
        h(
          "button",
          {
            type: "button",
            class: `day-tab${selectedDayFilter === d ? " active" : ""}`,
            onClick: () => {
              selectedDayFilter = d;
              paintFilteredClusters();
            },
          },
          d === "ALL" ? `SEMUA (${subjects.length})` : d.toUpperCase()
        )
      )
    );

    const kw = searchQuery.trim().toLowerCase();
    const filteredGroups = allGroups
      .filter((g) => selectedDayFilter === "ALL" || g.day === selectedDayFilter)
      .map((g) => ({
        ...g,
        items: g.items.filter((s) => {
          if (!kw) return true;
          const tName = resolveTeacher(s).toLowerCase();
          return s.name.toLowerCase().includes(kw) || s.slug.toLowerCase().includes(kw) || tName.includes(kw);
        }),
      }))
      .filter((g) => g.items.length > 0);

    if (!filteredGroups.length) {
      mount(listContainer, h("div", { class: "empty-state" }, "Tidak ada mata pelajaran yang cocok dengan filter."));
      return;
    }

    mount(
      listContainer,
      filteredGroups.map((grp) =>
        h(
          "section",
          { class: "day-cluster" },
          h(
            "div",
            { class: "cluster-head" },
            h("h2", null, grp.day),
            grp.isFocus ? h("span", { class: "chip-tag chip-volt" }, "PRIORITAS") : null,
            h("div", { class: "cluster-line" })
          ),
          h(
            "div",
            { class: "cards-grid" },
            grp.items.map((s) => {
              const best = QuizVault.getBest(bundle.cls.slug, s.slug);
              const draft = QuizVault.getDraft(bundle.cls.slug, s.slug);
              const hasDraft =
                draft && draft.total === s.count && draft.answers.some((a) => a !== null && a !== undefined);
              const teacher = resolveTeacher(s);
              const hasKisi = Boolean(findKisiForSubject(s));

              const statusTag = hasDraft
                ? h("span", { class: "chip-tag chip-warn" }, `LANJUT ${Math.min(draft.idx + 1, draft.total)}/${draft.total}`)
                : best
                  ? h("span", { class: "chip-tag chip-ok" }, `REKOR ${best.score}%`)
                  : h("span", { class: "chip-tag" }, `${s.count} SOAL`);

              return h(
                "div",
                {
                  class: "mapel-card",
                  role: "button",
                  tabindex: "0",
                  onClick: () => {
                    if (!requireLoginBeforeQuiz(s.slug)) return;
                    showBriefingScreen(s.slug);
                  },
                  onKeydown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      if (!requireLoginBeforeQuiz(s.slug)) return;
                      showBriefingScreen(s.slug);
                    }
                  },
                },
                h(
                  "div",
                  null,
                  h(
                    "div",
                    { class: "mapel-card-top" },
                    h("div", { class: "mapel-icon-box" }, ic(`fa-solid ${pickIcon(s.slug, s.icon)}`)),
                    h(
                      "div",
                      { style: { display: "flex", alignItems: "center", gap: "6px" } },
                      hasKisi
                        ? h(
                            "button",
                            {
                              type: "button",
                              class: "tbtn tbtn-sm tbtn-subtle",
                              title: `Baca Kisi-Kisi ${s.name}`,
                              onClick: (ev) => {
                                ev.stopPropagation();
                                openKisiSheet(s);
                              },
                            },
                            ic("fa-solid fa-book-atlas")
                          )
                        : null,
                      statusTag
                    )
                  ),
                  h(
                    "div",
                    { class: "mapel-card-body", style: { marginTop: "12px" } },
                    h("h3", null, s.name),
                    h("span", { class: "mapel-teacher" }, teacher || `${s.count} butir pilihan ganda`)
                  )
                ),
                h(
                  "div",
                  { class: "mapel-card-foot" },
                  h("span", null, best ? `Terbaik ${best.benar}/${best.total} benar` : "Evaluasi instan + pembahasan"),
                  h("span", { class: "mapel-cta" }, hasDraft ? "Lanjutkan" : "Kerjakan", ic("fa-solid fa-arrow-right"))
                )
              );
            })
          )
        )
      )
    );
  };

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    paintFilteredClusters();
  });

  paintFilteredClusters();

  const logged = StudentSession.isLoggedIn();
  const prof = StudentSession.get();

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter" },
      h(
        "section",
        { class: "hub-bento" },
        h(
          "div",
          { class: "hero-panel" },
          h(
            "div",
            null,
            h(
              "div",
              { class: "hero-kicker" },
              h("span", { class: "chip-tag chip-volt" }, bundle.cls.name),
              h("span", { class: "chip-tag" }, "ASAS GANJIL 2026/2027")
            ),
            h(
              "h1",
              { class: "hero-title" },
              "Simulasi & Latihan Soal ",
              h("span", null, logged ? `Halo, ${prof.name}!` : "Standalone")
            ),
            h(
              "p",
              { class: "hero-sub" },
              "Pilih mata pelajaran sesuai urutan jadwal ujian. Jawaban tersimpan otomatis per nomor lengkap dengan pembahasan instan."
            )
          ),
          !logged
            ? h(
                "div",
                { class: "hero-guest-alert" },
                h("span", null, ic("fa-solid fa-user-lock"), " Masuk ke kelas & namamu dulu sebelum mulai mengerjakan soal."),
                h(
                  "button",
                  { type: "button", class: "tbtn tbtn-volt tbtn-sm", onClick: () => openLoginWizard() },
                  "Pilih Kelas & Nama ",
                  ic("fa-solid fa-arrow-right")
                )
              )
            : null
        ),
        h(
          "div",
          { class: "stats-matrix" },
          h("div", { class: "stat-cell accent" }, h("span", { class: "stat-label" }, "MAPEL SIAP"), h("div", { class: "stat-val" }, String(subjects.length))),
          h("div", { class: "stat-cell" }, h("span", { class: "stat-label" }, "SUDAH DICOBA"), h("div", { class: "stat-val" }, `${bestRecords.length}/${subjects.length}`)),
          h("div", { class: "stat-cell" }, h("span", { class: "stat-label" }, "RATA-RATA REKOR"), h("div", { class: "stat-val" }, avgBest !== null ? `${avgBest}%` : "—")),
          h("div", { class: "stat-cell" }, h("span", { class: "stat-label" }, "DRAFT TERSIMPAN"), h("div", { class: "stat-val" }, String(activeDrafts)))
        )
      ),
      schedNodes.length
        ? h(
            "section",
            { class: "sched-strip-wrap" },
            h(
              "div",
              { class: "section-bar" },
              h("span", { class: "section-heading" }, ic("fa-solid fa-calendar-day"), "JADWAL UJIAN AKTIF")
            ),
            h("div", { class: "sched-rail" }, schedNodes)
          )
        : null,
      h(
        "div",
        { class: "hub-toolbar" },
        tabsContainer,
        h("div", { class: "search-field" }, ic("fa-solid fa-magnifying-glass"), searchInput)
      ),
      !subjects.length
        ? h("div", { class: "empty-state" }, "Belum ada paket soal aktif untuk kelas ini.")
        : listContainer
    )
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 9. SCREEN 2: BRIEFING SEBELUM MULAI ----------
function showBriefingScreen(slug) {
  const subj = subjects.find((x) => x.slug.toLowerCase() === String(slug || "").toLowerCase());
  if (!subj) return showHubScreen();
  if (!requireLoginBeforeQuiz(subj.slug)) return;

  stopCountdown();
  currentSubj = subj;
  screenState = "briefing";
  syncUrlState(bundle.cls.slug, subj.slug);

  const best = QuizVault.getBest(bundle.cls.slug, subj.slug);
  const draft = QuizVault.getDraft(bundle.cls.slug, subj.slug);
  const resumable =
    draft && draft.total === subj.count && draft.answers.some((a) => a !== null && a !== undefined);
  if (!resumable && draft) QuizVault.clearDraft(bundle.cls.slug, subj.slug);

  const teacher = resolveTeacher(subj);
  const kisiItem = findKisiForSubject(subj);

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter briefing-wrap" },
      h(
        "button",
        { type: "button", class: "tbtn tbtn-sm tbtn-subtle", onClick: () => showHubScreen() },
        ic("fa-solid fa-arrow-left"),
        "Kembali ke Daftar Mapel"
      ),
      h(
        "div",
        { class: "briefing-box" },
        h(
          "div",
          { class: "briefing-head" },
          h("div", { class: "briefing-icon" }, ic(`fa-solid ${pickIcon(subj.slug, subj.icon)}`)),
          h(
            "div",
            null,
            h("span", { class: "chip-tag chip-volt" }, bundle.cls.name),
            h("h1", { class: "briefing-title" }, subj.name),
            teacher ? h("small", { style: { color: "var(--txt-500)" } }, `Pengampu: ${teacher}`) : null
          )
        ),
        h(
          "div",
          { class: "briefing-stats" },
          h(
            "div",
            { class: "b-stat" },
            h("small", null, "JUMLAH SOAL"),
            h("strong", null, `${subj.count} Butir`)
          ),
          h(
            "div",
            { class: "b-stat" },
            h("small", null, "REKOR TERBAIKMU"),
            h("strong", null, best ? `${best.score}% (${best.benar}/${best.total})` : "Belum Ada")
          )
        ),
        h(
          "p",
          { style: { fontSize: "0.86rem", color: "var(--txt-500)" } },
          "Setiap jawaban langsung menampilkan status benar/keliru beserta pembahasannya. Progres otomatis tersimpan di perangkat ini."
        ),
        h(
          "div",
          { class: "briefing-actions" },
          h(
            "button",
            { type: "button", class: "tbtn tbtn-volt tbtn-lg", onClick: () => launchRunner(false) },
            ic("fa-solid fa-play"),
            resumable
              ? `Lanjutkan Soal Nomor ${Math.min(draft.idx + 1, draft.total)} dari ${draft.total}`
              : "Mulai Kerjakan Sekarang"
          ),
          resumable
            ? h(
                "button",
                { type: "button", class: "tbtn tbtn-ghost", onClick: () => launchRunner(true) },
                ic("fa-solid fa-rotate-left"),
                "Ulangi dari Soal Nomor 1"
              )
            : null,
          kisiItem
            ? h(
                "button",
                { type: "button", class: "tbtn tbtn-subtle", onClick: () => openKisiSheet(subj) },
                ic("fa-solid fa-book-atlas"),
                `Baca Kisi-Kisi ${subj.name}`
              )
            : null
        )
      )
    )
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 10. SCREEN 3: RUNNER PENGERJAAN SOAL ----------
async function launchRunner(startFresh) {
  if (!currentSubj) return;
  if (!requireLoginBeforeQuiz(currentSubj.slug)) return;

  stopCountdown();
  screenState = "runner";
  mount(
    stageEl,
    h(
      "div",
      { class: "boot-skeleton" },
      h("div", { class: "sk-line w-30" }),
      h("div", { class: "sk-line w-60 lg" }),
      h("div", { class: "sk-box" })
    )
  );

  try {
    questions = await fetchSubjectQuestions(currentSubj.slug, bundle.cls.id);
  } catch (err) {
    mount(stageEl, h("div", { class: "empty-state" }, "Gagal mengambil soal: ", String(err.message || err)));
    return;
  }

  if (!questions.length) {
    mount(stageEl, h("div", { class: "empty-state" }, "Paket soal mata pelajaran ini masih kosong."));
    return;
  }

  if (!startFresh) {
    const draft = QuizVault.getDraft(bundle.cls.slug, currentSubj.slug);
    if (draft && draft.total === questions.length && draft.answers.some((a) => a !== null && a !== undefined)) {
      curIdx = Math.max(0, Math.min(draft.idx, questions.length - 1));
      answers = questions.map((_, i) => (draft.answers[i] === undefined ? null : draft.answers[i]));
      logQuizStart(currentSubj.slug, questions.length, bundle.cls.slug);
      paintRunnerQuestion();
      return;
    }
  }

  QuizVault.clearDraft(bundle.cls.slug, currentSubj.slug);
  curIdx = 0;
  answers = new Array(questions.length).fill(null);
  logQuizStart(currentSubj.slug, questions.length, bundle.cls.slug);
  paintRunnerQuestion();
}

function isCurrentAnswered() {
  return answers[curIdx] !== null && answers[curIdx] !== undefined;
}

function beginAutoCountdown(nextBtn, isLast) {
  stopCountdown();
  countdownSec = 5;
  const tick = () => {
    if (screenState !== "runner" || !document.body.contains(nextBtn)) {
      stopCountdown();
      return;
    }
    if (countdownSec <= 0) {
      stopCountdown();
      lastAnsweredIdx = -1;
      if (isLast) showReportScreen();
      else {
        curIdx++;
        QuizVault.saveDraft(bundle.cls.slug, currentSubj.slug, {
          idx: curIdx,
          answers,
          total: questions.length,
        });
        paintRunnerQuestion();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    mount(
      nextBtn,
      isLast ? `Lihat Hasil (${countdownSec}d) ` : `Berikutnya (${countdownSec}d) `,
      ic(isLast ? "fa-solid fa-flag-checkered" : "fa-solid fa-arrow-right")
    );
    countdownSec--;
  };
  tick();
  countdownTimer = setInterval(tick, 1000);
}

function paintRunnerQuestion() {
  stopCountdown();
  const q = questions[curIdx];
  const total = questions.length;
  const isLast = curIdx >= total - 1;
  const answered = isCurrentAnswered();
  const keys = ["A", "B", "C", "D", "E"];

  const answeredTotalEl = h(
    "span",
    { class: "chip-tag chip-cyan" },
    `${answers.filter((a) => a !== null && a !== undefined).length}/${total} Dijawab`
  );

  const explainBox = h("div", { class: "explain-box", hidden: !(answered && q.explanation) });
  if (answered && q.explanation) {
    mount(explainBox, h("strong", null, ic("fa-solid fa-lightbulb"), "PEMBAHASAN"), h("div", null, q.explanation));
  }

  const optButtons = (q.options || []).map((optText, i) => {
    let cls = "opt-btn";
    if (answered) {
      if (i === q.answer) cls += " is-correct";
      else if (i === answers[curIdx]) cls += " is-wrong";
      else cls += " is-dim";
    }
    return h(
      "button",
      {
        type: "button",
        class: cls,
        disabled: answered,
        onClick: () => pickOption(i),
      },
      h("span", { class: "opt-keycap" }, keys[i] || String(i + 1)),
      h("span", { style: { flex: "1" } }, optText)
    );
  });

  const matrixCells = questions.map((qq, i) => {
    let cls = "m-cell";
    if (i === curIdx) cls += " current";
    else if (answers[i] !== null && answers[i] !== undefined) {
      cls += answers[i] === qq.answer ? " ok" : " bad";
    }
    return h(
      "button",
      {
        type: "button",
        class: cls,
        onClick: () => {
          lastAnsweredIdx = -1;
          curIdx = i;
          QuizVault.saveDraft(bundle.cls.slug, currentSubj.slug, { idx: curIdx, answers, total });
          paintRunnerQuestion();
          window.scrollTo({ top: 0, behavior: "smooth" });
        },
      },
      String(i + 1)
    );
  });

  const nextBtn = h(
    "button",
    {
      type: "button",
      class: isLast ? "tbtn tbtn-volt" : "tbtn tbtn-ghost",
      onClick: () => {
        lastAnsweredIdx = -1;
        if (isLast) showReportScreen();
        else {
          curIdx++;
          QuizVault.saveDraft(bundle.cls.slug, currentSubj.slug, { idx: curIdx, answers, total });
          paintRunnerQuestion();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      },
    },
    isLast ? "Lihat Hasil " : "Berikutnya ",
    ic(isLast ? "fa-solid fa-flag-checkered" : "fa-solid fa-arrow-right")
  );

  const autoBtn = h(
    "button",
    {
      type: "button",
      class: `tbtn tbtn-sm ${autoAdvance ? "tbtn-volt" : "tbtn-subtle"}`,
      title: "Pindah soal otomatis 5 detik setelah menjawab",
      onClick: () => {
        autoAdvance = !autoAdvance;
        QuizVault.setAutoAdvance(autoAdvance);
        stopCountdown();
        autoBtn.className = `tbtn tbtn-sm ${autoAdvance ? "tbtn-volt" : "tbtn-subtle"}`;
        mount(autoBtn, ic("fa-solid fa-bolt"), autoAdvance ? "Auto 5d: ON" : "Auto 5d: OFF");
        mount(
          nextBtn,
          isLast ? "Lihat Hasil " : "Berikutnya ",
          ic(isLast ? "fa-solid fa-flag-checkered" : "fa-solid fa-arrow-right")
        );
        if (autoAdvance && isCurrentAnswered() && curIdx === lastAnsweredIdx) {
          beginAutoCountdown(nextBtn, isLast);
        }
      },
    },
    ic("fa-solid fa-bolt"),
    autoAdvance ? "Auto 5d: ON" : "Auto 5d: OFF"
  );

  function pickOption(pickedIdx) {
    if (isCurrentAnswered()) return;
    answers[curIdx] = pickedIdx;
    lastAnsweredIdx = curIdx;
    QuizVault.saveDraft(bundle.cls.slug, currentSubj.slug, { idx: curIdx, answers, total });

    const doneCount = answers.filter((a) => a !== null && a !== undefined).length;
    answeredTotalEl.textContent = `${doneCount}/${total} Dijawab`;
    logQuizStep(currentSubj.slug, doneCount, total, bundle.cls.slug);

    optButtons.forEach((btn, bi) => {
      btn.disabled = true;
      if (bi === q.answer) btn.classList.add("is-correct");
      else if (bi === pickedIdx) btn.classList.add("is-wrong");
      else btn.classList.add("is-dim");
    });

    if (q.explanation) {
      mount(explainBox, h("strong", null, ic("fa-solid fa-lightbulb"), "PEMBAHASAN"), h("div", null, q.explanation));
      explainBox.hidden = false;
      typesetMath(explainBox);
    }

    if (matrixCells[curIdx]) {
      matrixCells[curIdx].className = `m-cell ${pickedIdx === q.answer ? "ok" : "bad"}`;
    }

    if (autoAdvance) beginAutoCountdown(nextBtn, isLast);
  }

  stageEl._pickOption = pickOption;
  stageEl._triggerNext = () => nextBtn.click();

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter" },
      h(
        "div",
        { class: "runner-hud" },
        h(
          "div",
          { class: "runner-hud-row" },
          h(
            "button",
            {
              type: "button",
              class: "tbtn tbtn-sm tbtn-subtle",
              onClick: () => showBriefingScreen(currentSubj.slug),
            },
            ic("fa-solid fa-arrow-left"),
            currentSubj.name
          ),
          h(
            "div",
            { class: "runner-hud-mid" },
            h("span", null, `SOAL ${String(curIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`),
            answeredTotalEl
          ),
          autoBtn
        ),
        h(
          "div",
          { class: "hud-meter" },
          h("div", { class: "hud-meter-fill", style: { width: `${((curIdx + 1) / total) * 100}%` } })
        )
      ),
      h(
        "div",
        { class: "runner-layout" },
        h(
          "div",
          { class: "q-card" },
          h(
            "div",
            { class: "q-num-row" },
            h("span", { class: "chip-tag chip-volt" }, `BUTIR #${curIdx + 1}`),
            answered
              ? h(
                  "span",
                  { class: `chip-tag ${answers[curIdx] === q.answer ? "chip-ok" : "chip-bad"}` },
                  answers[curIdx] === q.answer ? "JAWABAN BENAR" : "JAWABAN KELIRU"
                )
              : h("span", { class: "chip-tag" }, "PILIH SALAH SATU")
          ),
          h("p", { class: "q-stem" }, q.question),
          h("div", { class: "opt-list" }, optButtons),
          explainBox,
          h(
            "div",
            { class: "q-nav-row" },
            h(
              "button",
              {
                type: "button",
                class: "tbtn tbtn-subtle",
                disabled: curIdx === 0,
                onClick: () => {
                  if (curIdx > 0) {
                    lastAnsweredIdx = -1;
                    curIdx--;
                    paintRunnerQuestion();
                  }
                },
              },
              ic("fa-solid fa-arrow-left"),
              "Sebelumnya"
            ),
            nextBtn
          ),
          h(
            "div",
            { class: "kbd-hint" },
            "Shortcut Keyboard: [A–E] atau [1–5] memilih jawaban • [Enter] lanjut • [Esc] kembali"
          )
        ),
        h(
          "aside",
          { class: "matrix-card" },
          h(
            "div",
            { class: "matrix-head" },
            h("span", null, "MATRIKS SOAL"),
            h("span", null, `${total} NO`)
          ),
          h("div", { class: "matrix-grid" }, matrixCells),
          h(
            "div",
            { class: "matrix-legend" },
            h("span", null, h("i", { class: "lg-dot", style: { background: "var(--ok)" } }), "Benar"),
            h("span", null, h("i", { class: "lg-dot", style: { background: "var(--bad)" } }), "Salah"),
            h("span", null, h("i", { class: "lg-dot", style: { background: "var(--volt)" } }), "Aktif")
          )
        )
      )
    )
  );

  typesetMath(stageEl);
}

// ---------- 11. SCREEN 4: LAPORAN SKOR & EVALUASI ----------
function showReportScreen() {
  stopCountdown();
  lastAnsweredIdx = -1;
  screenState = "report";

  const total = questions.length;
  let benar = 0;
  let kosong = 0;
  questions.forEach((q, i) => {
    if (answers[i] === null || answers[i] === undefined) kosong++;
    else if (answers[i] === q.answer) benar++;
  });
  const salah = total - benar - kosong;
  const score = Math.round((benar / total) * 100);

  QuizVault.clearDraft(bundle.cls.slug, currentSubj.slug);
  QuizVault.saveBest(bundle.cls.slug, currentSubj.slug, score, benar, total);
  logQuizComplete(currentSubj.slug, score, benar, total, bundle.cls.slug);

  const headline =
    score === 100
      ? "Sempurna! Penguasaan Materi Sangat Matang 🏆"
      : score >= 80
        ? "Hasil Sangat Baik! Tinggal Sedikit Lagi Sempurna 🔥"
        : score >= 65
          ? "Cukup Baik — Perkuat Lagi Butir yang Keliru 💪"
          : "Jangan Menyerah — Pelajari Pembahasan Lalu Uji Ulang 📚";

  // SVG Ring Gauge
  const radius = 54;
  const circum = 2 * Math.PI * radius;
  const offset = circum - (score / 100) * circum;

  const ringEl = h("div", {
    class: "score-ring-wrap",
    unsafeHTML: `
      <svg class="score-ring-svg" viewBox="0 0 132 132">
        <circle class="score-ring-bg" cx="66" cy="66" r="${radius}"></circle>
        <circle class="score-ring-val" cx="66" cy="66" r="${radius}"
          stroke-dasharray="${circum.toFixed(2)}"
          stroke-dashoffset="${offset.toFixed(2)}"></circle>
      </svg>
      <div class="score-ring-center">
        <strong>${score}</strong>
        <small>SKOR AKHIR</small>
      </div>
    `,
  });

  let filterKey = "ALL"; // ALL | WRONG | RIGHT
  const filterTabsHost = h("div", { class: "day-tabs", style: { marginBottom: "14px" } });
  const reviewStackHost = h("div", { class: "review-stack" });

  const paintReviewItems = () => {
    mount(
      filterTabsHost,
      [
        { k: "ALL", lbl: `SEMUA SOAL (${total})` },
        { k: "WRONG", lbl: `PERLU EVALUASI (${salah + kosong})` },
        { k: "RIGHT", lbl: `SUDAH BENAR (${benar})` },
      ].map((tab) =>
        h(
          "button",
          {
            type: "button",
            class: `day-tab${filterKey === tab.k ? " active" : ""}`,
            onClick: () => {
              filterKey = tab.k;
              paintReviewItems();
            },
          },
          tab.lbl
        )
      )
    );

    const rows = questions
      .map((q, i) => ({ q, i, ok: answers[i] === q.answer }))
      .filter((r) => {
        if (filterKey === "WRONG") return !r.ok;
        if (filterKey === "RIGHT") return r.ok;
        return true;
      });

    if (!rows.length) {
      mount(reviewStackHost, h("div", { class: "empty-state" }, "Tidak ada butir soal pada kategori ini."));
      return;
    }

    mount(
      reviewStackHost,
      rows.map(({ q, i, ok }) => {
        const opts = q.options || [];
        return h(
          "details",
          { class: `rev-card ${ok ? "ok" : "bad"}`, open: filterKey === "WRONG" },
          h(
            "summary",
            null,
            h(
              "span",
              null,
              h("strong", { style: { fontFamily: "var(--font-mono)", marginRight: "6px" } }, `#${i + 1}`),
              q.question
            ),
            h("span", { class: `chip-tag ${ok ? "chip-ok" : "chip-bad"}` }, ok ? "BENAR" : "KELIRU")
          ),
          h(
            "div",
            { class: "rev-body" },
            h("div", null, "Jawabanmu: ", h("strong", null, opts[answers[i]] ?? "(Tidak dijawab)")),
            h(
              "div",
              null,
              "Kunci Benar: ",
              h("strong", { style: { color: "var(--ok)" } }, opts[q.answer] ?? "-")
            ),
            q.explanation
              ? h("p", { style: { color: "var(--txt-500)", marginTop: "4px" } }, q.explanation)
              : null
          )
        );
      })
    );

    typesetMath(reviewStackHost);
  };

  paintReviewItems();

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter" },
      h(
        "section",
        { class: "report-hero" },
        ringEl,
        h(
          "div",
          { class: "report-summary" },
          h("span", { class: "chip-tag chip-volt" }, `${currentSubj.name} • ${bundle.cls.name}`),
          h("h1", null, headline),
          h(
            "div",
            { class: "report-chips" },
            h("span", { class: "chip-tag chip-ok" }, `${benar} BENAR`),
            h("span", { class: "chip-tag chip-bad" }, `${salah} SALAH`),
            kosong ? h("span", { class: "chip-tag chip-warn" }, `${kosong} KOSONG`) : null
          ),
          h(
            "div",
            { class: "report-btns" },
            h(
              "button",
              { type: "button", class: "tbtn tbtn-volt", onClick: () => launchRunner(true) },
              ic("fa-solid fa-rotate-right"),
              "Coba Lagi"
            ),
            h(
              "button",
              { type: "button", class: "tbtn tbtn-ghost", onClick: () => showHubScreen() },
              ic("fa-solid fa-table-cells-large"),
              "Pilih Mapel Lain"
            ),
            findKisiForSubject(currentSubj)
              ? h(
                  "button",
                  { type: "button", class: "tbtn tbtn-subtle", onClick: () => openKisiSheet(currentSubj) },
                  ic("fa-solid fa-book-atlas"),
                  "Baca Kisi-Kisi"
                )
              : null
          )
        )
      ),
      h(
        "div",
        { class: "section-bar" },
        h("span", { class: "section-heading" }, ic("fa-solid fa-list-check"), "EVALUASI & PEMBAHASAN PER BUTIR")
      ),
      filterTabsHost,
      reviewStackHost
    )
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 12. SHORTCUT KEYBOARD GLOBAL ----------
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (!sheetBackdrop.hidden) {
    if (e.key === "Escape") closeSheet();
    return;
  }
  const tag = (e.target && e.target.tagName) || "";
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
  const onBtn = document.activeElement && document.activeElement.tagName === "BUTTON";

  if (screenState === "runner") {
    const k = (e.key || "").toLowerCase();
    const mA = ["a", "b", "c", "d", "e"];
    const mN = ["1", "2", "3", "4", "5"];
    let idx = mA.indexOf(k);
    if (idx === -1) idx = mN.indexOf(k);
    if (idx !== -1) {
      const q = questions[curIdx];
      if (q && q.options && idx < q.options.length && !isCurrentAnswered() && stageEl._pickOption) {
        e.preventDefault();
        stageEl._pickOption(idx);
      }
      return;
    }
    if (e.key === "Enter" && !onBtn && stageEl._triggerNext) {
      e.preventDefault();
      stageEl._triggerNext();
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (curIdx > 0) {
        lastAnsweredIdx = -1;
        curIdx--;
        paintRunnerQuestion();
      } else if (currentSubj) {
        showBriefingScreen(currentSubj.slug);
      }
    }
  }
});

// ---------- 13. BOOTSTRAP & GANTI KELAS ----------
async function switchActiveClass(classParam, targetMapelSlug = null) {
  mount(
    stageEl,
    h(
      "div",
      { class: "boot-skeleton" },
      h("div", { class: "sk-line w-30" }),
      h("div", { class: "sk-line w-60 lg" }),
      h("div", { class: "sk-box" })
    )
  );
  try {
    bundle = await fetchBundle(classParam, true);
    const counts = bundle.question_counts || {};
    subjects = (bundle.subjects || [])
      .filter((s) => counts[s.slug])
      .map((s) => ({ ...s, count: counts[s.slug] }));

    document.title = `QUIZ//LAB • ${bundle.cls.name}`;
    refreshHeaderUI();
    startPresenceHeartbeat(bundle.cls.slug);

    if (targetMapelSlug && subjects.some((s) => s.slug.toLowerCase() === targetMapelSlug.toLowerCase())) {
      if (StudentSession.isLoggedIn()) showBriefingScreen(targetMapelSlug);
      else {
        showHubScreen();
        requireLoginBeforeQuiz(targetMapelSlug);
      }
    } else {
      showHubScreen();
    }
  } catch (err) {
    mount(
      stageEl,
      h("div", { class: "empty-state" }, "Gagal terhubung ke server soal: ", h("br"), String(err.message || err))
    );
  }
}

async function boot() {
  initTheme();

  document.getElementById("brandHomeBtn")?.addEventListener("click", () => {
    if (bundle) showHubScreen();
  });
  document.getElementById("headerKisiBtn")?.addEventListener("click", () => openKisiSheet());
  document.getElementById("headerUserBtn")?.addEventListener("click", () => openAccountSheet());

  const sp = readUrlParams();
  const prof = StudentSession.get();
  const initialClass = sp.get("id") || (prof && prof.slug) || CFG.DEFAULT_CLASS;
  const initialMapel = (sp.get("mapel") || "").trim().toLowerCase();

  await switchActiveClass(initialClass, initialMapel || null);
}

boot();
