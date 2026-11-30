// ==========================================================================
// QUIZ//LAB — 100% Standalone Private Cloud Vault (mymymy/latihan)
// Terisolasi penuh dari tabel publik exam_* — hanya menggunakan skema privat
// `quizlab_private` via RPC bertoken password pribadi, sinkron Laptop <-> HP.
// ==========================================================================

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const CFG = Object.freeze({
  SUPABASE_URL: "https://vttmwtlqzbbiaromohrp.supabase.co",
  SUPABASE_ANON_KEY:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0dG13dGxxemJiaWFyb21vaHJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNjg4NTMsImV4cCI6MjA4MDg0NDg1M30.16SwOEqD5ZNAgk1oWhLrL41Eqw4kkeAKTyHxkSqmpiY",
  SESSION_KEY: "quizlab_vault_session_v1",
  AUTONEXT_KEY: "quizlab_autonext_v1",
  THEME_KEY: "quizlab_theme",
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
  "code",
  "pre",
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
  setTimeout(() => node.remove(), 3400);
}

// ---------- 2. VAULT TOKEN & PREFERENSI LOKAL ----------
const VaultSession = {
  getToken() {
    try {
      const raw = localStorage.getItem(CFG.SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.token !== "string" || parsed.token.length < 32) return null;
      if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
        localStorage.removeItem(CFG.SESSION_KEY);
        return null;
      }
      return parsed.token;
    } catch {
      return null;
    }
  },
  save(token, expiresAt) {
    try {
      localStorage.setItem(CFG.SESSION_KEY, JSON.stringify({ token, expiresAt: expiresAt || null }));
    } catch {
      /* ignore */
    }
  },
  clear() {
    try {
      localStorage.removeItem(CFG.SESSION_KEY);
    } catch {
      /* ignore */
    }
  },
};

const LocalPrefs = {
  isAutoAdvance() {
    try {
      return localStorage.getItem(CFG.AUTONEXT_KEY) !== "0";
    } catch {
      return true;
    }
  },
  setAutoAdvance(on) {
    try {
      localStorage.setItem(CFG.AUTONEXT_KEY, on ? "1" : "0");
    } catch {
      /* ignore */
    }
  },
};

// ---------- 3. RPC API KE SKEMA PRIVAT `quizlab_private` ----------
function isSchemaMissingError(err) {
  const msg = String((err && (err.message || err.details || err.code)) || "").toLowerCase();
  return (
    msg.includes("quizlab_status") ||
    msg.includes("pgrst202") ||
    msg.includes("42883") ||
    msg.includes("could not find the function")
  );
}

function isAuthExpiredError(err) {
  const code = String((err && err.code) || "");
  const msg = String((err && err.message) || "").toLowerCase();
  return code === "42501" || msg.includes("sesi vault") || msg.includes("vault terkunci");
}

async function apiStatus() {
  const { data, error } = await supa.rpc("quizlab_status");
  if (error) throw error;
  return data || { initialized: false };
}

async function apiAuth(action, { password = null, newPassword = null } = {}) {
  const { data, error } = await supa.rpc("quizlab_auth", {
    p_action: action,
    p_password: password,
    p_token: VaultSession.getToken(),
    p_new_password: newPassword,
  });
  if (error) throw error;
  return data;
}

async function apiBundle() {
  const tok = VaultSession.getToken();
  const { data, error } = await supa.rpc("quizlab_bundle", { p_token: tok });
  if (error) {
    if (isAuthExpiredError(error)) {
      VaultSession.clear();
      renderLockGate("Sesi berakhir. Silakan masukkan password kembali.");
    }
    throw error;
  }
  return data || { packs: [] };
}

async function apiGetPack(slug) {
  const tok = VaultSession.getToken();
  const { data, error } = await supa.rpc("quizlab_get_pack", { p_token: tok, p_slug: slug });
  if (error) {
    if (isAuthExpiredError(error)) {
      VaultSession.clear();
      renderLockGate("Sesi berakhir. Silakan masukkan password kembali.");
    }
    throw error;
  }
  if (data && data.error) throw new Error(data.error);
  return data;
}

function apiSyncProgress(slug, op, { idx = 0, answers = null, score = null, benar = null, total = null } = {}) {
  const tok = VaultSession.getToken();
  if (!tok) return Promise.resolve();
  return supa
    .rpc("quizlab_sync_progress", {
      p_token: tok,
      p_slug: slug,
      p_op: op,
      p_idx: idx,
      p_answers: answers,
      p_score: score,
      p_benar: benar,
      p_total: total,
    })
    .then(
      ({ data }) => {
        // Perbarui memori lokal agar kembali ke Hub langsung sinkron
        const target = packs.find((p) => p.slug === slug);
        if (target) {
          const prev = target.progress || {};
          if (op === "draft") {
            target.progress = { ...prev, draft_idx: idx, draft_answers: answers };
          } else if (op === "clear_draft") {
            target.progress = { ...prev, draft_idx: 0, draft_answers: null };
          } else if (op === "finish") {
            const isNewBest = prev.best_score == null || score >= prev.best_score;
            target.progress = {
              ...prev,
              draft_idx: 0,
              draft_answers: null,
              last_score: score,
              attempts_count: (prev.attempts_count || 0) + 1,
              best_score: isNewBest ? score : prev.best_score,
              best_benar: isNewBest ? benar : prev.best_benar,
              best_total: isNewBest ? total : prev.best_total,
            };
          }
        }
        return data;
      },
      () => {}
    );
}

async function apiMutate(op, payload) {
  const tok = VaultSession.getToken();
  const { data, error } = await supa.rpc("quizlab_mutate", {
    p_token: tok,
    p_op: op,
    p_payload: payload,
  });
  if (error) throw error;
  if (data && data.ok === false) throw new Error(data.error || "Gagal menyimpan perubahan.");
  return data;
}

// ---------- 4. STATE APLIKASI ----------
const stageEl = document.getElementById("appStage");
const sheetBackdrop = document.getElementById("sheetBackdrop");
const sheetPanel = document.getElementById("sheetPanel");

let isUnlocked = false;
let packs = [];
let currentPack = null;
let questions = [];
let curIdx = 0;
let answers = [];
let autoAdvance = LocalPrefs.isAutoAdvance();
let lastAnsweredIdx = -1;
let countdownTimer = null;
let countdownSec = 0;
let screenState = "locked"; // locked | hub | briefing | runner | report
let selectedCat = "ALL";
let searchKw = "";

function stopCountdown() {
  if (countdownTimer) {
    clearInterval(countdownTimer);
    countdownTimer = null;
  }
}

function syncUrlPack(packSlug = null) {
  const sp = new URLSearchParams();
  if (packSlug) sp.set("paket", packSlug);
  const qs = sp.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
}

function setHeaderUnlockedState(unlocked) {
  isUnlocked = unlocked;
  const tools = document.getElementById("unlockedTools");
  const statusLbl = document.getElementById("headerVaultStatus");
  const led = document.getElementById("footerLed");
  if (tools) tools.hidden = !unlocked;
  if (statusLbl) {
    statusLbl.textContent = unlocked
      ? `VAULT TERBUKA • ${packs.length} PAKET SOAL`
      : "PRIVATE VAULT • TERKUNCI";
  }
  if (led) {
    led.style.background = unlocked ? "var(--ok)" : "var(--warn)";
    led.style.boxShadow = unlocked ? "0 0 8px var(--ok)" : "0 0 8px var(--warn)";
  }
}

// ---------- 5. TEMA & SLIDE-OVER SHEET ----------
function initTheme() {
  let saved = "dark";
  try {
    saved = localStorage.getItem(CFG.THEME_KEY) || "dark";
  } catch {
    saved = "dark";
  }
  applyTheme(saved);
  document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(CFG.THEME_KEY, next);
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

// ---------- 6. SCREEN 0: VAULT LOCK GATE & FIRST-TIME SETUP ----------
function buildPwField(placeholder) {
  const input = h("input", {
    type: "password",
    class: "form-input",
    placeholder,
    autocomplete: "current-password",
  });
  const eyeIcon = ic("fa-solid fa-eye");
  const eyeBtn = h(
    "button",
    {
      type: "button",
      class: "pw-eye-btn",
      tabindex: "-1",
      title: "Tampilkan / Sembunyikan Password",
      onClick: () => {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        eyeIcon.className = show ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
      },
    },
    eyeIcon
  );
  const wrap = h("div", { class: "pw-field-wrap" }, input, eyeBtn);
  return { wrap, input };
}

function renderSchemaSetupNotice() {
  stopCountdown();
  screenState = "locked";
  setHeaderUnlockedState(false);

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter vault-gate-wrap", style: { maxWidth: "560px" } },
      h(
        "div",
        { class: "vault-card" },
        h("div", { class: "vault-emblem" }, ic("fa-solid fa-database")),
        h("span", { class: "chip-tag chip-warn" }, "SETUP DATABASE 1X"),
        h("h1", null, "Skema Privat Belum Dipasang di Supabase"),
        h(
          "p",
          { class: "vault-desc" },
          "Jalankan isi file `mymymy/latihan/schema_quizlab.sql` satu kali saja di Supabase SQL Editor untuk membuat skema tertutup `quizlab_private` yang terpisah penuh dari tabel ujian publik."
        ),
        h(
          "div",
          { style: { display: "flex", gap: "10px", flexWrap: "wrap" } },
          h(
            "button",
            {
              type: "button",
              class: "tbtn tbtn-volt",
              onClick: async () => {
                try {
                  const res = await fetch("./schema_quizlab.sql?cb=" + Date.now());
                  const sqlText = await res.text();
                  await navigator.clipboard.writeText(sqlText);
                  toast("Isi schema_quizlab.sql berhasil disalin ke clipboard!");
                } catch {
                  toast("Buka file mymymy/latihan/schema_quizlab.sql lalu jalankan di SQL Editor.", true);
                }
              },
            },
            ic("fa-solid fa-copy"),
            "Salin SQL Setup"
          ),
          h(
            "button",
            { type: "button", class: "tbtn tbtn-ghost", onClick: () => boot() },
            ic("fa-solid fa-rotate"),
            "Sudah Dijalankan — Cek Lagi"
          )
        )
      )
    )
  );
}

function renderFirstTimeSetupGate() {
  stopCountdown();
  screenState = "locked";
  setHeaderUnlockedState(false);

  const pw1 = buildPwField("Buat password vault baru (min. 4 karakter)…");
  const pw2 = buildPwField("Ketik ulang password…");

  const submitBtn = h(
    "button",
    {
      type: "button",
      class: "tbtn tbtn-volt tbtn-lg",
      style: { width: "100%", marginTop: "6px" },
      onClick: async () => {
        const v1 = pw1.input.value.trim();
        const v2 = pw2.input.value.trim();
        if (v1.length < 4) {
          toast("Password minimal 4 karakter.", true);
          pw1.input.focus();
          return;
        }
        if (v1 !== v2) {
          toast("Konfirmasi password tidak sama.", true);
          pw2.input.focus();
          return;
        }
        submitBtn.disabled = true;
        try {
          const res = await apiAuth("setup", { password: v1 });
          if (!res || !res.ok) {
            toast((res && res.error) || "Gagal mengatur password.", true);
            submitBtn.disabled = false;
            return;
          }
          VaultSession.save(res.token, res.expires_at);
          toast("Password Vault berhasil dibuat & dibuka!");
          await enterUnlockedVault();
        } catch (err) {
          toast(String(err.message || err), true);
          submitBtn.disabled = false;
        }
      },
    },
    ic("fa-solid fa-key"),
    "Simpan Password & Buka Vault"
  );

  pw2.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitBtn.click();
  });

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter vault-gate-wrap" },
      h(
        "div",
        { class: "vault-card" },
        h("div", { class: "vault-emblem" }, ic("fa-solid fa-shield-halved")),
        h("span", { class: "chip-tag chip-volt" }, "FIRST-TIME SETUP"),
        h("h1", null, "Atur Password Vault Pribadi"),
        h(
          "p",
          { class: "vault-desc" },
          "Buat password khusus untuk mengunci halaman latihan soal pribadimu. Hanya disimpan dalam bentuk hash terenkripsi di skema privat Supabase."
        ),
        h("label", { class: "form-label" }, "PASSWORD BARU"),
        pw1.wrap,
        h("label", { class: "form-label" }, "ULANGI PASSWORD"),
        pw2.wrap,
        submitBtn
      )
    )
  );
  pw1.input.focus();
}

function renderLockGate(noticeMsg = "") {
  stopCountdown();
  closeSheet();
  screenState = "locked";
  setHeaderUnlockedState(false);

  const pw = buildPwField("Masukkan password vault…");

  const unlockBtn = h(
    "button",
    {
      type: "button",
      class: "tbtn tbtn-volt tbtn-lg",
      style: { width: "100%", marginTop: "4px" },
      onClick: async () => {
        const val = pw.input.value.trim();
        if (!val) {
          toast("Masukkan password terlebih dahulu.", true);
          pw.input.focus();
          return;
        }
        unlockBtn.disabled = true;
        try {
          const res = await apiAuth("unlock", { password: val });
          if (res && res.needs_setup) {
            renderFirstTimeSetupGate();
            return;
          }
          if (!res || !res.ok) {
            toast((res && res.error) || "Password salah.", true);
            unlockBtn.disabled = false;
            pw.input.select();
            return;
          }
          VaultSession.save(res.token, res.expires_at);
          toast("Vault terbuka!");
          await enterUnlockedVault();
        } catch (err) {
          toast(String(err.message || err), true);
          unlockBtn.disabled = false;
        }
      },
    },
    ic("fa-solid fa-unlock-keyhole"),
    "Buka Kunci Vault"
  );

  pw.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") unlockBtn.click();
  });

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter vault-gate-wrap" },
      h(
        "div",
        { class: "vault-card" },
        h("div", { class: "vault-emblem" }, ic("fa-solid fa-lock")),
        h("span", { class: "chip-tag chip-volt" }, "PRIVATE ACCESS // NIZAM"),
        h("h1", null, "Arena Latihan Terkunci"),
        h(
          "p",
          { class: "vault-desc" },
          noticeMsg || "Masukkan password untuk memuat bank soal privat dan sinkronisasi progres antarperangkat."
        ),
        pw.wrap,
        unlockBtn
      )
    )
  );
  pw.input.focus();
}

// ---------- 7. MASUK KE VAULT & HUB PAKET SOAL PRIVAT ----------
async function enterUnlockedVault(keepCurrentScreen = false) {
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
    const data = await apiBundle();
    packs = data.packs || [];
    setHeaderUnlockedState(true);

    const urlSlug = (new URLSearchParams(window.location.search).get("paket") || "").trim().toLowerCase();
    if (!keepCurrentScreen && urlSlug && packs.some((p) => p.slug.toLowerCase() === urlSlug)) {
      showBriefingScreen(urlSlug);
    } else {
      showHubScreen();
    }
  } catch (err) {
    if (!isAuthExpiredError(err)) {
      mount(stageEl, h("div", { class: "empty-state" }, "Gagal memuat bank soal privat: ", String(err.message || err)));
    }
  }
}

function hasResumableDraft(pack) {
  const pr = pack && pack.progress;
  if (!pr || !Array.isArray(pr.draft_answers)) return false;
  if (pr.draft_answers.length !== pack.question_count || pack.question_count === 0) return false;
  return pr.draft_answers.some((a) => a !== null && a !== undefined);
}

function showHubScreen() {
  stopCountdown();
  lastAnsweredIdx = -1;
  screenState = "hub";
  syncUrlPack(null);
  setHeaderUnlockedState(true);

  const triedPacks = packs.filter((p) => p.progress && typeof p.progress.best_score === "number");
  const avgBest = triedPacks.length
    ? Math.round(triedPacks.reduce((s, p) => s + p.progress.best_score, 0) / triedPacks.length)
    : null;
  const activeDraftCount = packs.filter(hasResumableDraft).length;

  const categories = ["ALL", ...new Set(packs.map((p) => p.category || "Pribadi"))];
  if (!categories.includes(selectedCat)) selectedCat = "ALL";

  const tabsHost = h("div", { class: "day-tabs" });
  const listHost = h("div");
  const searchInput = h("input", {
    type: "search",
    placeholder: "Cari judul paket atau kategori…",
    value: searchKw,
    autocomplete: "off",
  });

  const paintGrid = () => {
    mount(
      tabsHost,
      categories.map((cat) =>
        h(
          "button",
          {
            type: "button",
            class: `day-tab${selectedCat === cat ? " active" : ""}`,
            onClick: () => {
              selectedCat = cat;
              paintGrid();
            },
          },
          cat === "ALL" ? `SEMUA (${packs.length})` : cat.toUpperCase()
        )
      )
    );

    if (!packs.length) {
      mount(
        listHost,
        h(
          "div",
          { class: "empty-state", style: { padding: "42px 20px" } },
          h("h3", { style: { color: "var(--txt-100)", marginBottom: "6px" } }, "Bank Soal Privat Masih Kosong"),
          h(
            "p",
            { style: { marginBottom: "16px" } },
            "Tambahkan atau import JSON paket soal pribadimu. Semua soal hanya tersimpan di vault ini dan sinkron otomatis ke HP & laptop."
          ),
          h(
            "button",
            { type: "button", class: "tbtn tbtn-volt", onClick: () => openManageSheet() },
            ic("fa-solid fa-plus"),
            "Tambah / Import Paket Soal"
          )
        )
      );
      return;
    }

    const kw = searchKw.trim().toLowerCase();
    const visible = packs.filter((p) => {
      const catOk = selectedCat === "ALL" || (p.category || "Pribadi") === selectedCat;
      if (!catOk) return false;
      if (!kw) return true;
      return (
        p.title.toLowerCase().includes(kw) ||
        p.slug.toLowerCase().includes(kw) ||
        (p.category || "").toLowerCase().includes(kw)
      );
    });

    if (!visible.length) {
      mount(listHost, h("div", { class: "empty-state" }, "Tidak ada paket soal yang cocok dengan pencarian."));
      return;
    }

    // Kelompokkan per kategori
    const grouped = new Map();
    visible.forEach((p) => {
      const c = p.category || "Pribadi";
      if (!grouped.has(c)) grouped.set(c, []);
      grouped.get(c).push(p);
    });

    mount(
      listHost,
      [...grouped.entries()].map(([catName, items]) =>
        h(
          "section",
          { class: "day-cluster" },
          h("div", { class: "cluster-head" }, h("h2", null, catName), h("div", { class: "cluster-line" })),
          h(
            "div",
            { class: "cards-grid" },
            items.map((p) => {
              const pr = p.progress || {};
              const resumable = hasResumableDraft(p);
              const hasBest = typeof pr.best_score === "number";
              const hasNotes = Boolean(p.notes_html && p.notes_html.trim());

              const badge = resumable
                ? h(
                    "span",
                    { class: "chip-tag chip-warn" },
                    `LANJUT ${Math.min((pr.draft_idx || 0) + 1, p.question_count)}/${p.question_count}`
                  )
                : hasBest
                  ? h("span", { class: "chip-tag chip-ok" }, `REKOR ${pr.best_score}%`)
                  : h("span", { class: "chip-tag" }, `${p.question_count} SOAL`);

              return h(
                "div",
                {
                  class: "mapel-card",
                  role: "button",
                  tabindex: "0",
                  onClick: () => showBriefingScreen(p.slug),
                  onKeydown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      showBriefingScreen(p.slug);
                    }
                  },
                },
                h(
                  "div",
                  null,
                  h(
                    "div",
                    { class: "mapel-card-top" },
                    h("div", { class: "mapel-icon-box" }, ic(`fa-solid ${p.icon || "fa-bolt"}`)),
                    h(
                      "div",
                      { style: { display: "flex", alignItems: "center", gap: "6px" } },
                      hasNotes
                        ? h(
                            "button",
                            {
                              type: "button",
                              class: "tbtn tbtn-sm tbtn-subtle",
                              title: `Catatan Materi ${p.title}`,
                              onClick: (ev) => {
                                ev.stopPropagation();
                                openNotesSheet(p);
                              },
                            },
                            ic("fa-solid fa-book-atlas")
                          )
                        : null,
                      h(
                        "button",
                        {
                          type: "button",
                          class: "tbtn tbtn-sm tbtn-subtle",
                          title: `Edit Paket ${p.title}`,
                          onClick: (ev) => {
                            ev.stopPropagation();
                            openManageSheet(p);
                          },
                        },
                        ic("fa-solid fa-pen")
                      ),
                      badge
                    )
                  ),
                  h(
                    "div",
                    { class: "mapel-card-body", style: { marginTop: "12px" } },
                    h("h3", null, p.title),
                    h(
                      "span",
                      { class: "mapel-teacher" },
                      `${p.question_count} butir soal • ${pr.attempts_count || 0}x diselesaikan`
                    )
                  )
                ),
                h(
                  "div",
                  { class: "mapel-card-foot" },
                  h(
                    "span",
                    null,
                    hasBest
                      ? `Terbaik ${pr.best_benar}/${pr.best_total} benar`
                      : "Sinkron progres cloud aktif"
                  ),
                  h("span", { class: "mapel-cta" }, resumable ? "Lanjutkan" : "Mulai", ic("fa-solid fa-arrow-right"))
                )
              );
            })
          )
        )
      )
    );
  };

  searchInput.addEventListener("input", () => {
    searchKw = searchInput.value;
    paintGrid();
  });

  paintGrid();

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
              h("span", { class: "chip-tag chip-volt" }, "PRIVATE CLOUD VAULT"),
              h("span", { class: "chip-tag chip-cyan" }, "LAPTOP ⇄ HP SYNC")
            ),
            h("h1", { class: "hero-title" }, "Ruang Latihan ", h("span", null, "Pribadi Nizam")),
            h(
              "p",
              { class: "hero-sub" },
              "Seluruh paket soal, catatan materi, nomor terakhir yang dikerjakan, dan rekor nilai disimpan terisolasi di skema privat — tidak pernah tampil ke publik."
            )
          ),
          h(
            "div",
            { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
            h(
              "button",
              { type: "button", class: "tbtn tbtn-volt tbtn-sm", onClick: () => openManageSheet() },
              ic("fa-solid fa-file-import"),
              "Tambah / Import Soal"
            ),
            h(
              "button",
              { type: "button", class: "tbtn tbtn-subtle tbtn-sm", onClick: () => enterUnlockedVault(false) },
              ic("fa-solid fa-arrows-rotate"),
              "Refresh Cloud"
            )
          )
        ),
        h(
          "div",
          { class: "stats-matrix" },
          h("div", { class: "stat-cell accent" }, h("span", { class: "stat-label" }, "PAKET AKTIF"), h("div", { class: "stat-val" }, String(packs.length))),
          h("div", { class: "stat-cell" }, h("span", { class: "stat-label" }, "SUDAH DICOBA"), h("div", { class: "stat-val" }, `${triedPacks.length}/${packs.length}`)),
          h("div", { class: "stat-cell" }, h("span", { class: "stat-label" }, "RATA-RATA REKOR"), h("div", { class: "stat-val" }, avgBest !== null ? `${avgBest}%` : "—")),
          h("div", { class: "stat-cell" }, h("span", { class: "stat-label" }, "DRAFT CLOUD"), h("div", { class: "stat-val" }, String(activeDraftCount)))
        )
      ),
      packs.length
        ? h(
            "div",
            { class: "hub-toolbar" },
            tabsHost,
            h("div", { class: "search-field" }, ic("fa-solid fa-magnifying-glass"), searchInput)
          )
        : null,
      listHost
    )
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 8. SCREEN 2: BRIEFING PAKET SOAL ----------
function showBriefingScreen(slug) {
  const pack = packs.find((x) => x.slug.toLowerCase() === String(slug || "").toLowerCase());
  if (!pack) return showHubScreen();

  stopCountdown();
  currentPack = pack;
  screenState = "briefing";
  syncUrlPack(pack.slug);

  const pr = pack.progress || {};
  const resumable = hasResumableDraft(pack);
  const hasBest = typeof pr.best_score === "number";
  const hasNotes = Boolean(pack.notes_html && pack.notes_html.trim());

  mount(
    stageEl,
    h(
      "div",
      { class: "view-enter briefing-wrap" },
      h(
        "button",
        { type: "button", class: "tbtn tbtn-sm tbtn-subtle", onClick: () => showHubScreen() },
        ic("fa-solid fa-arrow-left"),
        "Kembali ke Daftar Paket"
      ),
      h(
        "div",
        { class: "briefing-box" },
        h(
          "div",
          { class: "briefing-head" },
          h("div", { class: "briefing-icon" }, ic(`fa-solid ${pack.icon || "fa-bolt"}`)),
          h(
            "div",
            null,
            h("span", { class: "chip-tag chip-volt" }, pack.category || "Pribadi"),
            h("h1", { class: "briefing-title" }, pack.title),
            h("small", { style: { color: "var(--txt-500)" } }, `Slug: ${pack.slug} • Diselesaikan ${pr.attempts_count || 0}x`)
          )
        ),
        h(
          "div",
          { class: "briefing-stats" },
          h(
            "div",
            { class: "b-stat" },
            h("small", null, "JUMLAH SOAL"),
            h("strong", null, `${pack.question_count} Butir`)
          ),
          h(
            "div",
            { class: "b-stat" },
            h("small", null, "REKOR TERBAIK"),
            h("strong", null, hasBest ? `${pr.best_score}% (${pr.best_benar}/${pr.best_total})` : "Belum Ada")
          )
        ),
        h(
          "div",
          { class: "briefing-actions" },
          h(
            "button",
            {
              type: "button",
              class: "tbtn tbtn-volt tbtn-lg",
              disabled: pack.question_count === 0,
              onClick: () => launchRunner(false),
            },
            ic("fa-solid fa-play"),
            resumable
              ? `Lanjutkan Soal Nomor ${Math.min((pr.draft_idx || 0) + 1, pack.question_count)} dari ${pack.question_count}`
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
          hasNotes
            ? h(
                "button",
                { type: "button", class: "tbtn tbtn-subtle", onClick: () => openNotesSheet(pack) },
                ic("fa-solid fa-book-atlas"),
                "Baca Catatan Materi"
              )
            : null,
          h(
            "button",
            { type: "button", class: "tbtn tbtn-subtle", onClick: () => openManageSheet(pack) },
            ic("fa-solid fa-pen-to-square"),
            "Edit / Kelola Soal Paket Ini"
          )
        )
      )
    )
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 9. SCREEN 3: RUNNER PENGERJAAN SOAL ----------
async function launchRunner(startFresh) {
  if (!currentPack) return;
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

  let detail = null;
  try {
    detail = await apiGetPack(currentPack.slug);
    questions = detail.questions || [];
  } catch (err) {
    mount(stageEl, h("div", { class: "empty-state" }, "Gagal memuat soal: ", String(err.message || err)));
    return;
  }

  if (!questions.length) {
    mount(stageEl, h("div", { class: "empty-state" }, "Paket ini belum memiliki butir soal."));
    return;
  }

  const remoteProg = detail.progress || null;
  if (
    !startFresh &&
    remoteProg &&
    Array.isArray(remoteProg.draft_answers) &&
    remoteProg.draft_answers.length === questions.length &&
    remoteProg.draft_answers.some((a) => a !== null && a !== undefined)
  ) {
    curIdx = Math.max(0, Math.min(remoteProg.draft_idx || 0, questions.length - 1));
    answers = questions.map((_, i) =>
      remoteProg.draft_answers[i] === undefined ? null : remoteProg.draft_answers[i]
    );
    paintRunnerQuestion();
    return;
  }

  if (startFresh) apiSyncProgress(currentPack.slug, "clear_draft");
  curIdx = 0;
  answers = new Array(questions.length).fill(null);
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
        apiSyncProgress(currentPack.slug, "draft", { idx: curIdx, answers });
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

  const answeredChip = h(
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
          apiSyncProgress(currentPack.slug, "draft", { idx: curIdx, answers });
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
          apiSyncProgress(currentPack.slug, "draft", { idx: curIdx, answers });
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
        LocalPrefs.setAutoAdvance(autoAdvance);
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

    const doneCount = answers.filter((a) => a !== null && a !== undefined).length;
    answeredChip.textContent = `${doneCount}/${total} Dijawab`;
    apiSyncProgress(currentPack.slug, "draft", { idx: curIdx, answers });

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
              onClick: () => showBriefingScreen(currentPack.slug),
            },
            ic("fa-solid fa-arrow-left"),
            currentPack.title
          ),
          h(
            "div",
            { class: "runner-hud-mid" },
            h("span", null, `SOAL ${String(curIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`),
            answeredChip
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

// ---------- 10. SCREEN 4: LAPORAN SKOR & EVALUASI ----------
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

  apiSyncProgress(currentPack.slug, "finish", { score, benar, total });

  const headline =
    score === 100
      ? "Sempurna! Penguasaan Materi Sangat Matang 🏆"
      : score >= 80
        ? "Hasil Sangat Baik! Tinggal Sedikit Lagi Sempurna 🔥"
        : score >= 65
          ? "Cukup Baik — Perkuat Lagi Butir yang Keliru 💪"
          : "Pelajari Pembahasan Lalu Coba Lagi 📚";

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

  let filterKey = "ALL";
  const filterTabsHost = h("div", { class: "day-tabs", style: { marginBottom: "14px" } });
  const reviewStackHost = h("div", { class: "review-stack" });

  const paintReview = () => {
    mount(
      filterTabsHost,
      [
        { k: "ALL", lbl: `SEMUA SOAL (${total})` },
        { k: "WRONG", lbl: `PERLU EVALUASI (${salah + kosong})` },
        { k: "RIGHT", lbl: `SUDAH BENAR (${benar})` },
      ].map((t) =>
        h(
          "button",
          {
            type: "button",
            class: `day-tab${filterKey === t.k ? " active" : ""}`,
            onClick: () => {
              filterKey = t.k;
              paintReview();
            },
          },
          t.lbl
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
            h("div", null, "Kunci Benar: ", h("strong", { style: { color: "var(--ok)" } }, opts[q.answer] ?? "-")),
            q.explanation ? h("p", { style: { color: "var(--txt-500)", marginTop: "4px" } }, q.explanation) : null
          )
        );
      })
    );
    typesetMath(reviewStackHost);
  };

  paintReview();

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
          h("span", { class: "chip-tag chip-volt" }, `${currentPack.title} • ${currentPack.category || "Pribadi"}`),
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
              "Daftar Paket Lain"
            ),
            currentPack.notes_html && currentPack.notes_html.trim()
              ? h(
                  "button",
                  { type: "button", class: "tbtn tbtn-subtle", onClick: () => openNotesSheet(currentPack) },
                  ic("fa-solid fa-book-atlas"),
                  "Catatan Materi"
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

// ---------- 11. SLIDE-OVER: CATATAN MATERI, KELOLA/IMPORT SOAL, & PENGATURAN VAULT ----------
function openNotesSheet(initialPack = null) {
  const withNotes = packs.filter((p) => p.notes_html && p.notes_html.trim());
  if (!withNotes.length) {
    openSheet(
      "Catatan Materi",
      h("div", { class: "empty-state" }, "Belum ada catatan/ringkasan materi pada paket soal.")
    );
    return;
  }

  const host = h("div");
  const showDetail = (p) => {
    const rich = h("div", { class: "kisi-rich", unsafeHTML: cleanRichHTML(p.notes_html) });
    mount(
      host,
      withNotes.length > 1
        ? h(
            "button",
            {
              type: "button",
              class: "tbtn tbtn-sm tbtn-subtle",
              style: { marginBottom: "12px" },
              onClick: showList,
            },
            ic("fa-solid fa-arrow-left"),
            "Semua Catatan"
          )
        : null,
      h("span", { class: "chip-tag chip-volt", style: { marginBottom: "6px" } }, p.category || "Pribadi"),
      h("h3", { style: { fontFamily: "var(--font-display)", fontSize: "1.22rem", marginBottom: "10px" } }, p.title),
      rich
    );
    typesetMath(rich);
  };

  const showList = () => {
    mount(
      host,
      h(
        "div",
        { class: "roster-list", style: { marginTop: "0" } },
        withNotes.map((p) =>
          h(
            "button",
            { type: "button", class: "roster-row", onClick: () => showDetail(p) },
            h("span", { class: "roster-init" }, ic(`fa-solid ${p.icon || "fa-bolt"}`)),
            h(
              "div",
              { style: { flex: "1" } },
              h("div", { style: { fontWeight: "700" } }, p.title),
              h("small", { style: { color: "var(--txt-500)" } }, p.category || "Pribadi")
            ),
            ic("fa-solid fa-chevron-right")
          )
        )
      )
    );
  };

  openSheet("Catatan & Ringkasan Materi", host);
  if (initialPack && initialPack.notes_html && initialPack.notes_html.trim()) showDetail(initialPack);
  else showList();
}

function openManageSheet(editPack = null) {
  const host = h("div");
  let mode = editPack ? "form" : "json"; // json | form

  const paintManage = () => {
    const modeBar = h(
      "div",
      { class: "day-tabs", style: { marginBottom: "16px" } },
      h(
        "button",
        {
          type: "button",
          class: `day-tab${mode === "json" ? " active" : ""}`,
          onClick: () => {
            mode = "json";
            paintManage();
          },
        },
        "IMPORT CEPAT JSON"
      ),
      h(
        "button",
        {
          type: "button",
          class: `day-tab${mode === "form" ? " active" : ""}`,
          onClick: () => {
            mode = "form";
            paintManage();
          },
        },
        editPack ? "EDIT INFO PAKET" : "BUAT PAKET BARU"
      )
    );

    if (mode === "json") {
      const sampleObj = {
        slug: editPack ? editPack.slug : "latihan-rpl-privat",
        title: editPack ? editPack.title : "Latihan KKRPL Privat",
        category: editPack ? editPack.category : "Produktif RPL",
        icon: editPack ? editPack.icon : "fa-code",
        notes_html: editPack ? editPack.notes_html : "<p>Ringkasan materi poin penting...</p>",
        questions: [
          {
            question: "Contoh pertanyaan pilihan ganda nomor 1...",
            options: ["Opsi A", "Opsi B", "Opsi C", "Opsi D", "Opsi E"],
            answer: 0,
            explanation: "Penjelasan singkat mengapa Opsi A benar.",
          },
        ],
      };

      const jsonArea = h("textarea", {
        class: "form-textarea",
        style: { minHeight: "250px" },
        placeholder: "Tempel (paste) JSON paket + daftar soal di sini…",
      });

      const saveJsonBtn = h(
        "button",
        {
          type: "button",
          class: "tbtn tbtn-volt tbtn-lg",
          style: { width: "100%", marginTop: "10px" },
          onClick: async () => {
            let parsed = null;
            try {
              parsed = JSON.parse(jsonArea.value);
            } catch (e) {
              toast("Format JSON tidak valid: " + e.message, true);
              return;
            }
            saveJsonBtn.disabled = true;
            try {
              const res = await apiMutate("upsert_pack", parsed);
              toast(`Tersimpan! (${res.imported_questions || 0} soal diunggah ke Cloud Privat)`);
              closeSheet();
              await enterUnlockedVault(false);
            } catch (err) {
              toast(String(err.message || err), true);
              saveJsonBtn.disabled = false;
            }
          },
        },
        ic("fa-solid fa-cloud-arrow-up"),
        "Simpan Paket & Soal ke Cloud Privat"
      );

      mount(
        host,
        modeBar,
        h(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" } },
          h("span", { class: "form-label", style: { marginBottom: "0" } }, "PAYLOAD JSON PAKET + SOAL"),
          h(
            "button",
            {
              type: "button",
              class: "tbtn tbtn-sm tbtn-subtle",
              onClick: () => {
                jsonArea.value = JSON.stringify(sampleObj, null, 2);
              },
            },
            ic("fa-solid fa-wand-magic-sparkles"),
            "Isi Contoh Format"
          )
        ),
        jsonArea,
        saveJsonBtn
      );
      return;
    }

    // Mode Form Info Paket + Hapus
    const titleIn = h("input", {
      type: "text",
      class: "form-input",
      placeholder: "Contoh: KKRPL.02 — Basis Data & API",
      value: (editPack && editPack.title) || "",
    });
    const slugIn = h("input", {
      type: "text",
      class: "form-input",
      placeholder: "Otomatis dari judul jika dikosongkan",
      value: (editPack && editPack.slug) || "",
    });
    const catIn = h("input", {
      type: "text",
      class: "form-input",
      placeholder: "Contoh: Produktif RPL / Ujian Mandiri",
      value: (editPack && editPack.category) || "Pribadi",
    });
    const iconIn = h("input", {
      type: "text",
      class: "form-input",
      placeholder: "Contoh: fa-code, fa-bolt, fa-database, fa-landmark",
      value: (editPack && editPack.icon) || "fa-bolt",
    });
    const notesIn = h(
      "textarea",
      {
        class: "form-textarea",
        placeholder: "Catatan ringkas / kisi-kisi (mendukung HTML <p>, <ol>, <li>, <b>)…",
      },
      (editPack && editPack.notes_html) || ""
    );

    const savePackBtn = h(
      "button",
      {
        type: "button",
        class: "tbtn tbtn-volt",
        style: { width: "100%", marginTop: "6px" },
        onClick: async () => {
          if (!titleIn.value.trim()) {
            toast("Judul paket wajib diisi.", true);
            return;
          }
          savePackBtn.disabled = true;
          try {
            await apiMutate("upsert_pack", {
              slug: slugIn.value.trim(),
              title: titleIn.value.trim(),
              category: catIn.value.trim() || "Pribadi",
              icon: iconIn.value.trim() || "fa-bolt",
              notes_html: notesIn.value,
            });
            toast("Info paket berhasil disimpan!");
            closeSheet();
            await enterUnlockedVault(false);
          } catch (err) {
            toast(String(err.message || err), true);
            savePackBtn.disabled = false;
          }
        },
      },
      ic("fa-solid fa-floppy-disk"),
      "Simpan Info Paket"
    );

    mount(
      host,
      modeBar,
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "JUDUL PAKET"), titleIn),
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "SLUG UNIK"), slugIn),
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "KATEGORI / KELOMPOK"), catIn),
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "IKON FONT AWESOME"), iconIn),
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "CATATAN MATERI (OPSIONAL)"), notesIn),
      savePackBtn,
      editPack
        ? h(
            "button",
            {
              type: "button",
              class: "tbtn tbtn-subtle",
              style: { width: "100%", marginTop: "10px", color: "var(--bad)", borderColor: "var(--bad-border)" },
              onClick: async () => {
                if (!window.confirm(`Hapus paket "${editPack.title}" beserta seluruh soal di dalamnya?`)) return;
                try {
                  await apiMutate("delete_pack", { slug: editPack.slug });
                  toast("Paket berhasil dihapus.");
                  closeSheet();
                  await enterUnlockedVault(false);
                } catch (err) {
                  toast(String(err.message || err), true);
                }
              },
            },
            ic("fa-solid fa-trash"),
            "Hapus Paket Ini Permanen"
          )
        : null
    );
  };

  openSheet(editPack ? `Kelola: ${editPack.title}` : "Tambah / Import Soal Privat", host);
  paintManage();
}

function openVaultSecuritySheet() {
  const oldPw = buildPwField("Password saat ini…");
  const newPw = buildPwField("Password baru (min. 4 karakter)…");

  const changeBtn = h(
    "button",
    {
      type: "button",
      class: "tbtn tbtn-ghost",
      style: { width: "100%" },
      onClick: async () => {
        if (!oldPw.input.value.trim() || newPw.input.value.trim().length < 4) {
          toast("Isi password lama dan password baru (min. 4 karakter).", true);
          return;
        }
        changeBtn.disabled = true;
        try {
          const res = await apiAuth("change_pw", {
            password: oldPw.input.value.trim(),
            newPassword: newPw.input.value.trim(),
          });
          if (!res || !res.ok) {
            toast((res && res.error) || "Gagal mengubah password.", true);
            changeBtn.disabled = false;
            return;
          }
          toast("Password Vault berhasil diperbarui!");
          closeSheet();
        } catch (err) {
          toast(String(err.message || err), true);
          changeBtn.disabled = false;
        }
      },
    },
    ic("fa-solid fa-key"),
    "Simpan Password Baru"
  );

  openSheet(
    "Keamanan Vault Pribadi",
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "16px" } },
      h(
        "div",
        { class: "b-stat" },
        h("small", null, "STATUS AKSES"),
        h("strong", { style: { fontSize: "1.1rem", color: "var(--ok)" } }, "Vault Terbuka (Aktif di Perangkat Ini)"),
        h(
          "p",
          { style: { fontSize: "0.8rem", color: "var(--txt-500)", marginTop: "4px" } },
          "Klik tombol di bawah jika ingin langsung mengunci kembali halaman ini."
        ),
        h(
          "button",
          {
            type: "button",
            class: "tbtn tbtn-volt",
            style: { width: "100%", marginTop: "12px" },
            onClick: async () => {
              try {
                await apiAuth("logout");
              } catch {
                /* ignore */
              }
              VaultSession.clear();
              packs = [];
              toast("Vault berhasil dikunci.");
              renderLockGate();
            },
          },
          ic("fa-solid fa-lock"),
          "Kunci Vault Sekarang"
        )
      ),
      h(
        "div",
        { style: { borderTop: "1px solid var(--line-subtle)", paddingTop: "14px" } },
        h("div", { class: "section-heading", style: { marginBottom: "10px" } }, "GANTI PASSWORD VAULT"),
        h("label", { class: "form-label" }, "PASSWORD LAMA"),
        oldPw.wrap,
        h("label", { class: "form-label" }, "PASSWORD BARU"),
        newPw.wrap,
        changeBtn
      )
    )
  );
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
      } else if (currentPack) {
        showBriefingScreen(currentPack.slug);
      }
    }
  }
});

// ---------- 13. BOOTSTRAP ----------
async function boot() {
  initTheme();

  try {
    const status = await apiStatus();
    if (!status.initialized) {
      renderFirstTimeSetupGate();
      return;
    }

    const savedTok = VaultSession.getToken();
    if (savedTok) {
      const chk = await apiAuth("check");
      if (chk && chk.ok) {
        await enterUnlockedVault(false);
        return;
      }
      VaultSession.clear();
    }

    renderLockGate();
  } catch (err) {
    if (isSchemaMissingError(err)) {
      renderSchemaSetupNotice();
      return;
    }
    mount(
      stageEl,
      h("div", { class: "empty-state" }, "Gagal menghubungi server Supabase: ", h("br"), String(err.message || err))
    );
  }
}

document.getElementById("brandHomeBtn")?.addEventListener("click", () => {
  if (isUnlocked) showHubScreen();
});
document.getElementById("headerManageBtn")?.addEventListener("click", () => {
  if (isUnlocked) openManageSheet();
});
document.getElementById("headerNotesBtn")?.addEventListener("click", () => {
  if (isUnlocked) openNotesSheet();
});
document.getElementById("headerVaultBtn")?.addEventListener("click", () => {
  if (isUnlocked) openVaultSecuritySheet();
});

boot();
