// ==========================================================================
// STUDY//DECK — API, Vault Session, Study Helpers, DOM & KaTeX (api.js)
// ==========================================================================

import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

export const CFG = Object.freeze({
  SUPABASE_URL: "https://vttmwtlqzbbiaromohrp.supabase.co",
  SUPABASE_ANON_KEY:
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ0dG13dGxxemJiaWFyb21vaHJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUyNjg4NTMsImV4cCI6MjA4MDg0NDg1M30.16SwOEqD5ZNAgk1oWhLrL41Eqw4kkeAKTyHxkSqmpiY",
  SESSION_KEY: "quizlab_vault_session_v1",
  AUTONEXT_KEY: "quizlab_autonext_v1",
  THEME_KEY: "quizlab_theme_v2",
});

export const supa = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

// ---------- 1. UTILITAS DOM, SANITIZER & KATEX ----------
export function h(tag, props = null, ...children) {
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

export function mount(target, ...nodes) {
  if (!target) return null;
  target.replaceChildren();
  appendItems(target, nodes);
  return target;
}

export function ic(cls) {
  return h("i", { class: cls, "aria-hidden": "true" });
}

export function shuffleArray(arr) {
  const copy = [...(arr || [])];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatMs(ms) {
  if (ms === null || ms === undefined || !Number.isFinite(Number(ms))) return "—";
  return `${(Number(ms) / 1000).toFixed(1)}d`;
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

export function cleanRichHTML(raw) {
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

export async function typesetMath(container) {
  const root = container || document.body;
  if (!root) return;
  const txt = root.textContent || "";
  if (!txt.includes("\\(") && !txt.includes("\\[") && !txt.includes("$$")) return;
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
          { left: "$$", right: "$$", display: true },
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

export function toast(msg, isErr = false) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const node = h("div", { class: `toast-item${isErr ? " is-err" : ""}` }, msg);
  stack.appendChild(node);
  setTimeout(() => node.remove(), 3400);
}

// ---------- 2. VAULT SESSION & PREFERENSI ----------
export const VaultSession = {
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

export const LocalPrefs = {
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

// ---------- 3. ERROR DETECTORS ----------
export function isSchemaMissingError(err) {
  const msg = String((err && (err.message || err.details || err.code)) || "").toLowerCase();
  return (
    msg.includes("quizlab_status") ||
    msg.includes("pgrst202") ||
    msg.includes("42883") ||
    msg.includes("could not find the function")
  );
}

export function isAuthExpiredError(err) {
  const code = String((err && err.code) || "");
  const msg = String((err && err.message) || "").toLowerCase();
  return code === "42501" || msg.includes("sesi vault") || msg.includes("vault terkunci");
}

// ---------- 4. RPC API KE `quizlab_private` ----------
export async function apiStatus() {
  const { data, error } = await supa.rpc("quizlab_status");
  if (error) throw error;
  return data || { initialized: false };
}

export async function apiAuth(action, { password = null, newPassword = null } = {}) {
  const { data, error } = await supa.rpc("quizlab_auth", {
    p_action: action,
    p_password: password,
    p_token: VaultSession.getToken(),
    p_new_password: newPassword,
  });
  if (error) throw error;
  return data;
}

export async function apiBundle() {
  const { data, error } = await supa.rpc("quizlab_bundle", { p_token: VaultSession.getToken() });
  if (error) throw error;
  return data || { packs: [] };
}

export async function apiGetPack(slug) {
  const { data, error } = await supa.rpc("quizlab_get_pack", {
    p_token: VaultSession.getToken(),
    p_slug: slug,
  });
  if (error) throw error;
  if (data && data.error) throw new Error(data.error);
  return data;
}

export function apiSyncProgress(
  pack,
  op,
  { idx = 0, answers = null, score = null, benar = null, total = null } = {}
) {
  const tok = VaultSession.getToken();
  if (!tok || !pack) return Promise.resolve();
  const prev = pack.progress || {};
  if (op === "draft") {
    pack.progress = { ...prev, draft_idx: idx, draft_answers: answers };
  } else if (op === "clear_draft") {
    pack.progress = { ...prev, draft_idx: 0, draft_answers: null };
  } else if (op === "finish") {
    const isBest = prev.best_score == null || score >= prev.best_score;
    pack.progress = {
      ...prev,
      draft_idx: 0,
      draft_answers: null,
      last_score: score,
      attempts_count: (prev.attempts_count || 0) + 1,
      best_score: isBest ? score : prev.best_score,
      best_benar: isBest ? benar : prev.best_benar,
      best_total: isBest ? total : prev.best_total,
    };
  }
  return supa
    .rpc("quizlab_sync_progress", {
      p_token: tok,
      p_slug: pack.slug,
      p_op: op,
      p_idx: idx,
      p_answers: answers,
      p_score: score,
      p_benar: benar,
      p_total: total,
    })
    .catch(() => {});
}

export function apiSyncStudy(pack, patch = {}) {
  const tok = VaultSession.getToken();
  if (!tok || !pack) return Promise.resolve();
  const prev = pack.progress || {};
  const next = { ...prev };
  if (Array.isArray(patch.weak_ids)) next.weak_ids = patch.weak_ids;
  if (Array.isArray(patch.starred_ids)) next.starred_ids = patch.starred_ids;
  if (Array.isArray(patch.flash_mastered_ids)) next.flash_mastered_ids = patch.flash_mastered_ids;
  if (typeof patch.match_best_ms === "number") {
    next.match_best_ms =
      prev.match_best_ms == null ? patch.match_best_ms : Math.min(prev.match_best_ms, patch.match_best_ms);
  }
  if (typeof patch.blitz_best_streak === "number") {
    next.blitz_best_streak = Math.max(prev.blitz_best_streak || 0, patch.blitz_best_streak);
  }
  if (typeof patch.recall_best_score === "number") {
    next.recall_best_score =
      prev.recall_best_score == null ? patch.recall_best_score : Math.max(prev.recall_best_score, patch.recall_best_score);
  }
  pack.progress = next;

  return supa
    .rpc("quizlab_sync_study", {
      p_token: tok,
      p_slug: pack.slug,
      p_patch: patch,
    })
    .then(
      ({ data }) => {
        if (data && data.ok && data.progress) {
          pack.progress = { ...(pack.progress || {}), ...data.progress };
        }
        return data;
      },
      () => {}
    );
}

export async function apiMutate(op, payload) {
  const { data, error } = await supa.rpc("quizlab_mutate", {
    p_token: VaultSession.getToken(),
    p_op: op,
    p_payload: payload,
  });
  if (error) throw error;
  if (data && data.ok === false) throw new Error(data.error || "Gagal menyimpan perubahan.");
  return data;
}

// ---------- 5. HELPER WEAK-SPOT, STARRED & MASTERED ----------
export function idSet(arr) {
  return new Set((Array.isArray(arr) ? arr : []).map((x) => Number(x)).filter(Number.isFinite));
}

export function isQuestionStarred(pack, qId) {
  return idSet(pack?.progress?.starred_ids).has(Number(qId));
}

export function toggleStarQuestion(pack, qId) {
  const numId = Number(qId);
  const set = idSet(pack?.progress?.starred_ids);
  if (set.has(numId)) set.delete(numId);
  else set.add(numId);
  const nextArr = [...set];
  apiSyncStudy(pack, { starred_ids: nextArr });
  return set.has(numId);
}

export function recordWeakOutcome(pack, qId, isCorrect, removeOnCorrect = false) {
  const numId = Number(qId);
  const set = idSet(pack?.progress?.weak_ids);
  const had = set.has(numId);
  if (!isCorrect && !had) {
    set.add(numId);
    apiSyncStudy(pack, { weak_ids: [...set] });
  } else if (isCorrect && removeOnCorrect && had) {
    set.delete(numId);
    apiSyncStudy(pack, { weak_ids: [...set] });
  }
}

export function buildStarButton(pack, qId, onChange = null) {
  const updateVisual = (btn, starred) => {
    btn.className = `star-btn${starred ? " is-starred" : ""}`;
    btn.title = starred ? "Hapus tanda bintang ⭐" : "Tandai soal ini ⭐ agar masuk latihan prioritas";
    mount(btn, ic(starred ? "fa-solid fa-star" : "fa-regular fa-star"));
  };
  const btn = h("button", {
    type: "button",
    onClick: (e) => {
      e.stopPropagation();
      const nowStarred = toggleStarQuestion(pack, qId);
      updateVisual(btn, nowStarred);
      if (onChange) onChange(nowStarred);
    },
  });
  btn.syncVisual = () => updateVisual(btn, isQuestionStarred(pack, qId));
  updateVisual(btn, isQuestionStarred(pack, qId));
  return btn;
}
