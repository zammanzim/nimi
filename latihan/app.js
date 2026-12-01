// ==========================================================================
// STUDY//DECK — Main App Controller, Pack Command Center & Quiz Runner (app.js)
// ==========================================================================

import {
  apiAuth,
  apiBundle,
  apiGetPack,
  apiMutate,
  apiStatus,
  apiSyncProgress,
  apiSyncStudy,
  buildStarButton,
  CFG,
  formatMs,
  h,
  ic,
  idSet,
  isAuthExpiredError,
  isSchemaMissingError,
  LocalPrefs,
  mount,
  recordWeakOutcome,
  toast,
  typesetMath,
  VaultSession,
} from "./api.js?cb=4";
import {
  buildClozeNotesElement,
  mountBlitzMode,
  mountClozeMode,
  mountFlashcardMode,
  mountRecallMode,
  mountSpeedMatchMode,
} from "./modes.js?cb=4";

const stageEl = document.getElementById("appStage");
const sheetBackdrop = document.getElementById("sheetBackdrop");
const sheetPanel = document.getElementById("sheetPanel");

let isUnlocked = false;
let packs = [];
let currentPack = null;
let loadedQuestionsCache = new Map(); // slug -> questions[]
let activeModeCleanup = null;
let selectedCat = "ALL";
let searchKw = "";

function runCleanup() {
  if (typeof activeModeCleanup === "function") {
    try {
      activeModeCleanup();
    } catch {
      /* ignore */
    }
    activeModeCleanup = null;
  }
}

function syncUrlState(packSlug = null, mode = null) {
  const sp = new URLSearchParams();
  if (packSlug) sp.set("paket", packSlug);
  if (mode) sp.set("mode", mode);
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
      ? `VAULT TERBUKA • ${packs.length} PAKET BELAJAR`
      : "PRIVATE VAULT • TERKUNCI";
  }
  if (led) {
    led.style.background = unlocked ? "var(--ok)" : "var(--warn)";
  }
}

// ---------- 1. THEME CONTROLLER (POP LIGHT <-> MIDNIGHT ARCADE) ----------
function applyTheme(theme) {
  const clean = theme === "arcade" ? "arcade" : "pop";
  document.documentElement.setAttribute("data-theme", clean);
  const icon = document.getElementById("themeToggleIcon");
  if (icon) icon.className = clean === "arcade" ? "fa-solid fa-sun" : "fa-solid fa-moon";
  const meta = document.getElementById("metaThemeColor");
  if (meta) meta.setAttribute("content", clean === "arcade" ? "#151126" : "#FAF7F0");
}

function initTheme() {
  let saved = "pop";
  try {
    saved = localStorage.getItem(CFG.THEME_KEY) || "pop";
  } catch {
    saved = "pop";
  }
  applyTheme(saved);
  document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "pop";
    const next = cur === "pop" ? "arcade" : "pop";
    applyTheme(next);
    try {
      localStorage.setItem(CFG.THEME_KEY, next);
    } catch {
      /* ignore */
    }
    toast(next === "arcade" ? "Tema Midnight Arcade aktif!" : "Tema Pop Studio aktif!");
  });
}

// ---------- 2. SLIDE-OVER SHEET ----------
function openSheet(titleText, bodyNode) {
  mount(
    sheetPanel,
    h(
      "div",
      { class: "sheet-head" },
      h("h2", null, titleText),
      h(
        "button",
        { type: "button", class: "pbtn pbtn-paper pbtn-icon", onClick: closeSheet, "aria-label": "Tutup" },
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

// ---------- 3. LOCK GATE & FIRST-TIME SETUP ----------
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
      class: "pw-eye",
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
  return { wrap: h("div", { class: "pw-wrap" }, input, eyeBtn), input };
}

function renderSchemaSetupNotice() {
  runCleanup();
  setHeaderUnlockedState(false);

  mount(
    stageEl,
    h(
      "div",
      { class: "view-pop gate-wrap", style: { maxWidth: "560px" } },
      h(
        "div",
        { class: "pop-card gate-card" },
        h("div", { class: "gate-ribbon" }),
        h("div", { class: "gate-icon" }, ic("fa-solid fa-database")),
        h("span", { class: "sticker st-sunny" }, "SETUP DATABASE 1X"),
        h("h1", null, "Skema Privat Belum Terpasang"),
        h(
          "p",
          { class: "gate-desc" },
          "Jalankan isi `mymymy/latihan/schema_quizlab.sql` satu kali di Supabase SQL Editor untuk mengaktifkan skema tertutup `quizlab_private`."
        ),
        h(
          "div",
          { style: { display: "flex", gap: "10px", flexWrap: "wrap" } },
          h(
            "button",
            {
              type: "button",
              class: "pbtn pbtn-tangerine",
              onClick: async () => {
                try {
                  const res = await fetch(`./schema_quizlab.sql?cb=${Date.now()}`);
                  await navigator.clipboard.writeText(await res.text());
                  toast("SQL berhasil disalin!");
                } catch {
                  toast("Silakan buka file schema_quizlab.sql di editor.", true);
                }
              },
            },
            ic("fa-solid fa-copy"),
            "Salin SQL Setup"
          ),
          h(
            "button",
            { type: "button", class: "pbtn pbtn-paper", onClick: () => boot() },
            ic("fa-solid fa-rotate"),
            "Cek Lagi"
          )
        )
      )
    )
  );
}

function renderFirstTimeSetupGate() {
  runCleanup();
  setHeaderUnlockedState(false);

  const pw1 = buildPwField("Buat password vault baru (min. 4 karakter)…");
  const pw2 = buildPwField("Ketik ulang password…");

  const submitBtn = h(
    "button",
    {
      type: "button",
      class: "pbtn pbtn-tangerine pbtn-lg",
      style: { width: "100%" },
      onClick: async () => {
        const v1 = pw1.input.value.trim();
        const v2 = pw2.input.value.trim();
        if (v1.length < 4) {
          toast("Password minimal 4 karakter.", true);
          pw1.input.focus();
          return;
        }
        if (v1 !== v2) {
          toast("Konfirmasi password tidak cocok.", true);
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
          toast("Password berhasil disimpan & Vault dibuka!");
          await enterUnlockedVault();
        } catch (err) {
          toast(String(err.message || err), true);
          submitBtn.disabled = false;
        }
      },
    },
    ic("fa-solid fa-key"),
    "Simpan Password & Masuk"
  );

  pw2.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submitBtn.click();
  });

  mount(
    stageEl,
    h(
      "div",
      { class: "view-pop gate-wrap" },
      h(
        "div",
        { class: "pop-card gate-card" },
        h("div", { class: "gate-ribbon" }),
        h("div", { class: "gate-icon" }, ic("fa-solid fa-shield-halved")),
        h("span", { class: "sticker st-sunny" }, "FIRST-TIME SETUP"),
        h("h1", null, "Atur Password Study Deck"),
        h("p", { class: "gate-desc" }, "Kunci ruang hafalan pribadimu dengan password khusus."),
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
  runCleanup();
  closeSheet();
  setHeaderUnlockedState(false);

  const pw = buildPwField("Masukkan password vault…");
  const unlockBtn = h(
    "button",
    {
      type: "button",
      class: "pbtn pbtn-tangerine pbtn-lg",
      style: { width: "100%" },
      onClick: async () => {
        const val = pw.input.value.trim();
        if (!val) {
          toast("Masukkan password dulu.", true);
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
    "Buka Study Deck"
  );

  pw.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") unlockBtn.click();
  });

  mount(
    stageEl,
    h(
      "div",
      { class: "view-pop gate-wrap" },
      h(
        "div",
        { class: "pop-card gate-card" },
        h("div", { class: "gate-ribbon" }),
        h("div", { class: "gate-icon" }, ic("fa-solid fa-lock")),
        h("span", { class: "sticker st-tangerine" }, "PRIVATE STUDY DECK"),
        h("h1", null, "Ruang Hafalan Terkunci"),
        h(
          "p",
          { class: "gate-desc" },
          noticeMsg || "Masukkan password pribadimu untuk membuka Flashcard, Speed Match, Recall, Blitz, Cloze Notes, dan Bank Soal."
        ),
        pw.wrap,
        unlockBtn
      )
    )
  );
  pw.input.focus();
}

// ---------- 4. BOOT VAULT & HUB PAKET ----------
async function enterUnlockedVault() {
  runCleanup();
  mount(
    stageEl,
    h(
      "div",
      { class: "skel-card" },
      h("div", { class: "sk-bar w-30" }),
      h("div", { class: "sk-bar w-60 lg" }),
      h("div", { class: "sk-cards" }, h("div", { class: "sk-tile" }), h("div", { class: "sk-tile" }), h("div", { class: "sk-tile" }))
    )
  );

  try {
    const data = await apiBundle();
    packs = data.packs || [];
    loadedQuestionsCache.clear();
    setHeaderUnlockedState(true);

    const sp = new URLSearchParams(window.location.search);
    const urlSlug = (sp.get("paket") || "").trim().toLowerCase();
    const urlMode = (sp.get("mode") || "").trim().toLowerCase();

    if (urlSlug && packs.some((p) => p.slug.toLowerCase() === urlSlug)) {
      if (urlMode && ["quiz", "quiz_fresh", "weak", "flash", "flash_weak", "match", "recall", "blitz", "cloze"].includes(urlMode)) {
        await openPackMode(urlSlug, urlMode);
      } else {
        showPackCommandCenter(urlSlug);
      }
    } else {
      showHubScreen();
    }
  } catch (err) {
    if (isAuthExpiredError(err)) {
      VaultSession.clear();
      renderLockGate("Sesi vault berakhir. Masukkan password kembali.");
      return;
    }
    mount(stageEl, h("div", { class: "empty-state" }, "Gagal memuat bank soal: ", String(err.message || err)));
  }
}

function getPackPriorityIds(pack) {
  const w = idSet(pack?.progress?.weak_ids);
  const s = idSet(pack?.progress?.starred_ids);
  return new Set([...w, ...s]);
}

function showHubScreen() {
  runCleanup();
  currentPack = null;
  syncUrlState(null, null);
  setHeaderUnlockedState(true);

  const tried = packs.filter((p) => p.progress && typeof p.progress.best_score === "number");
  const avgBest = tried.length
    ? Math.round(tried.reduce((sum, p) => sum + p.progress.best_score, 0) / tried.length)
    : null;
  const totalQuestions = packs.reduce((sum, p) => sum + (p.question_count || 0), 0);
  const totalMastered = packs.reduce(
    (sum, p) => sum + idSet(p?.progress?.flash_mastered_ids).size,
    0
  );
  const totalPriority = packs.reduce((sum, p) => sum + getPackPriorityIds(p).size, 0);

  const categories = ["ALL", ...new Set(packs.map((p) => p.category || "Pribadi"))];
  if (!categories.includes(selectedCat)) selectedCat = "ALL";

  const tabsHost = h("div", { class: "filter-pills" });
  const listHost = h("div");
  const searchInput = h("input", {
    type: "search",
    placeholder: "Cari mata pelajaran atau paket…",
    value: searchKw,
    autocomplete: "off",
  });

  const paintPacks = () => {
    mount(
      tabsHost,
      categories.map((c) =>
        h(
          "button",
          {
            type: "button",
            class: `fpill${selectedCat === c ? " active" : ""}`,
            onClick: () => {
              selectedCat = c;
              paintPacks();
            },
          },
          c === "ALL" ? `SEMUA (${packs.length})` : c.toUpperCase()
        )
      )
    );

    if (!packs.length) {
      mount(
        listHost,
        h(
          "div",
          { class: "empty-state" },
          h("h3", { style: { color: "var(--ink)", marginBottom: "6px" } }, "Belum Ada Paket Soal Privat"),
          h("p", { style: { marginBottom: "16px" } }, "Tambahkan atau import paket soalmu terlebih dahulu."),
          h(
            "button",
            { type: "button", class: "pbtn pbtn-tangerine", onClick: () => openManageSheet() },
            ic("fa-solid fa-plus"),
            "Tambah / Import Soal"
          )
        )
      );
      return;
    }

    const kw = searchKw.trim().toLowerCase();
    const visible = packs.filter((p) => {
      if (selectedCat !== "ALL" && (p.category || "Pribadi") !== selectedCat) return false;
      if (!kw) return true;
      return (
        p.title.toLowerCase().includes(kw) ||
        p.slug.toLowerCase().includes(kw) ||
        (p.category || "").toLowerCase().includes(kw)
      );
    });

    if (!visible.length) {
      mount(listHost, h("div", { class: "empty-state" }, "Tidak ada paket yang cocok dengan pencarian."));
      return;
    }

    const grouped = new Map();
    visible.forEach((p) => {
      const cat = p.category || "Pribadi";
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat).push(p);
    });

    mount(
      listHost,
      [...grouped.entries()].map(([catName, items]) =>
        h(
          "section",
          { class: "cat-group" },
          h("div", { class: "cat-head" }, h("h2", null, catName), h("div", { class: "cat-line" })),
          h(
            "div",
            { class: "pack-grid" },
            items.map((p) => {
              const pr = p.progress || {};
              const prioCount = getPackPriorityIds(p).size;
              const fcCount = idSet(pr.flash_mastered_ids).size;
              const hasBest = typeof pr.best_score === "number";

              return h(
                "div",
                {
                  class: "pop-card pack-card",
                  role: "button",
                  tabindex: "0",
                  onClick: () => showPackCommandCenter(p.slug),
                  onKeydown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      showPackCommandCenter(p.slug);
                    }
                  },
                },
                h(
                  "div",
                  null,
                  h(
                    "div",
                    { class: "pack-card-top" },
                    h("div", { class: "pack-icon" }, ic(`fa-solid ${p.icon || "fa-bolt"}`)),
                    h(
                      "div",
                      { style: { display: "flex", alignItems: "center", gap: "6px" } },
                      h(
                        "button",
                        {
                          type: "button",
                          class: "pbtn pbtn-paper pbtn-sm",
                          title: `Edit Paket ${p.title}`,
                          onClick: (ev) => {
                            ev.stopPropagation();
                            openManageSheet(p);
                          },
                        },
                        ic("fa-solid fa-pen")
                      ),
                      hasBest
                        ? h("span", { class: "sticker st-mint" }, `PG ${pr.best_score}%`)
                        : h("span", { class: "sticker st-sunny" }, `${p.question_count} SOAL`)
                    )
                  ),
                  h("h3", null, p.title),
                  h(
                    "div",
                    { class: "pack-meta-line" },
                    h("span", null, `🃏 Hafal ${fcCount}/${p.question_count}`),
                    prioCount ? h("span", { style: { color: "var(--bad)", fontWeight: "700" } }, `• 🎯 ${prioCount} prioritas`) : null,
                    pr.match_best_ms != null ? h("span", null, `• ⚡ ${formatMs(pr.match_best_ms)}`) : null
                  )
                ),
                h(
                  "div",
                  { class: "pack-card-foot" },
                  h("span", { style: { color: "var(--ink-soft)" } }, "6 Mode Belajar Siap"),
                  h("span", { style: { color: "var(--pop-tangerine)", display: "inline-flex", alignItems: "center", gap: "5px" } }, "Buka Deck", ic("fa-solid fa-arrow-right"))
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
    paintPacks();
  });

  paintPacks();

  mount(
    stageEl,
    h(
      "div",
      { class: "view-pop" },
      h(
        "section",
        { class: "hub-hero" },
        h(
          "div",
          { class: "pop-card hero-banner" },
          h(
            "div",
            null,
            h("span", { class: "sticker st-sunny" }, "PRIVATE STUDY DECK • 6 MODES"),
            h("h1", null, "Ngebut Ngafalin & ", h("mark", null, "Latihan Anti-Bosen")),
            h(
              "p",
              null,
              "Pilih paket soal lalu pelajari lewat Flashcard 3D, Sensor Catatan (Cloze), Speed Match, Recall Tanpa Opsi, Blitz B/S, atau Pilihan Ganda."
            )
          ),
          h(
            "div",
            { style: { display: "flex", gap: "10px", flexWrap: "wrap" } },
            h(
              "button",
              { type: "button", class: "pbtn pbtn-tangerine pbtn-sm", onClick: () => openManageSheet() },
              ic("fa-solid fa-file-import"),
              "Tambah / Import Paket Soal"
            ),
            h(
              "button",
              { type: "button", class: "pbtn pbtn-paper pbtn-sm", onClick: () => enterUnlockedVault() },
              ic("fa-solid fa-arrows-rotate"),
              "Sinkronkan Cloud"
            )
          )
        ),
        h(
          "div",
          { class: "stat-tiles" },
          h("div", { class: "stat-tile tone-orange" }, h("small", null, "KARTU HAFAL"), h("strong", null, `${totalMastered}/${totalQuestions}`)),
          h("div", { class: "stat-tile tone-blue" }, h("small", null, "RATA-RATA PG"), h("strong", null, avgBest !== null ? `${avgBest}%` : "—")),
          h("div", { class: "stat-tile tone-green" }, h("small", null, "PAKET AKTIF"), h("strong", null, String(packs.length))),
          h("div", { class: "stat-tile tone-violet" }, h("small", null, "SOAL PRIORITAS"), h("strong", null, String(totalPriority)))
        )
      ),
      packs.length
        ? h(
            "div",
            { class: "toolbar-row" },
            tabsHost,
            h("div", { class: "search-box" }, ic("fa-solid fa-magnifying-glass"), searchInput)
          )
        : null,
      listHost
    )
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 5. PACK COMMAND CENTER (6 CARTRIDGE MODE BELAJAR) ----------
async function ensurePackQuestions(slug) {
  const cleanSlug = slug.toLowerCase();
  if (loadedQuestionsCache.has(cleanSlug)) return loadedQuestionsCache.get(cleanSlug);
  const detail = await apiGetPack(cleanSlug);
  const target = packs.find((p) => p.slug.toLowerCase() === cleanSlug);
  if (target && detail.progress) {
    target.progress = { ...(target.progress || {}), ...detail.progress };
  }
  const qList = detail.questions || [];
  loadedQuestionsCache.set(cleanSlug, qList);
  return qList;
}

function showPackCommandCenter(slug) {
  runCleanup();
  const pack = packs.find((p) => p.slug.toLowerCase() === String(slug || "").toLowerCase());
  if (!pack) return showHubScreen();

  currentPack = pack;
  syncUrlState(pack.slug, null);

  const pr = pack.progress || {};
  const prioIds = getPackPriorityIds(pack);
  const prioCount = prioIds.size;
  const fcMastered = idSet(pr.flash_mastered_ids).size;
  const hasDraft =
    Array.isArray(pr.draft_answers) &&
    pr.draft_answers.length === pack.question_count &&
    pr.draft_answers.some((a) => a !== null && a !== undefined);

  const modes = [
    {
      key: "flash",
      tone: "tone-flash",
      icon: "fa-layer-group",
      badge: `Hafal ${fcMastered}/${pack.question_count}`,
      title: "Flashcard 3D",
      desc: "Balik kartu pertanyaan ↔ jawaban. Kartu yang masih lupa otomatis muter lagi sampai hafal 100%.",
      cta: "Putar Flashcard",
    },
    {
      key: "cloze",
      tone: "tone-cloze",
      icon: "fa-highlighter",
      badge: pack.notes_html && pack.notes_html.trim() ? "Catatan Materi" : "Auto Rangkuman",
      title: "Catatan Sensor (Cloze)",
      desc: "Semua kata kunci tebal disensor kotak kuning. Ketuk satu per satu untuk ngetes hafalan konsep.",
      cta: "Buka Catatan",
    },
    {
      key: "match",
      tone: "tone-match",
      icon: "fa-stopwatch",
      badge: pr.match_best_ms != null ? `Rekor ${formatMs(pr.match_best_ms)}` : "Time Attack",
      title: "Speed Match",
      desc: "Adu cepat menjodohkan 6 soal dan 6 jawaban acak di papan. Salah pasangan kena penalti +1.5 detik!",
      cta: "Mulai Tantangan",
    },
    {
      key: "recall",
      tone: "tone-recall",
      icon: "fa-brain",
      badge: pr.recall_best_score != null ? `Terbaik ${pr.recall_best_score}%` : "Tanpa Opsi",
      title: "Recall Tanpa Opsi",
      desc: "Jawab dulu tanpa lihat pilihan A–E! Tersedia Hint huruf awal, cek ketikan, atau intip kunci.",
      cta: "Tes Ingatan",
    },
    {
      key: "blitz",
      tone: "tone-blitz",
      icon: "fa-fire",
      badge: `Streak ${pr.blitz_best_streak || 0}x`,
      title: "Blitz Benar / Salah",
      desc: "Pemanasan cepat! Tentukan klaim jawaban BENAR atau SALAH sambil kejar Combo Streak tertinggi.",
      cta: "Main Blitz",
    },
    {
      key: "quiz",
      tone: "tone-quiz",
      icon: "fa-list-check",
      badge: hasDraft
        ? `Lanjut #${Math.min((pr.draft_idx || 0) + 1, pack.question_count)}`
        : typeof pr.best_score === "number"
          ? `Rekor ${pr.best_score}%`
          : `${pack.question_count} Butir`,
      title: "Latihan Pilihan Ganda",
      desc: "Simulasi soal penuh A–E + pembahasan langsung, auto-next 5 detik, matriks nomor, & evaluasi hasil.",
      cta: hasDraft ? "Lanjutkan PG" : "Mulai Simulasi",
    },
  ];

  mount(
    stageEl,
    h(
      "div",
      { class: "view-pop" },
      h(
        "button",
        { type: "button", class: "pbtn pbtn-paper pbtn-sm", onClick: () => showHubScreen() },
        ic("fa-solid fa-arrow-left"),
        "Semua Paket Belajar"
      ),
      h(
        "section",
        { class: "pop-card pack-hero-card" },
        h(
          "div",
          { class: "pack-hero-left" },
          h("div", { class: "pack-hero-badge" }, ic(`fa-solid ${pack.icon || "fa-bolt"}`)),
          h(
            "div",
            null,
            h("span", { class: "sticker st-cobalt" }, pack.category || "Pribadi"),
            h("h1", null, pack.title),
            h(
              "small",
              { style: { color: "var(--ink-soft)", fontFamily: "var(--font-mono)" } },
              `${pack.question_count} butir soal • ${pr.attempts_count || 0}x ujian PG • ${fcMastered} kartu hafal`
            )
          )
        ),
        h(
          "button",
          { type: "button", class: "pbtn pbtn-paper pbtn-sm", onClick: () => openManageSheet(pack) },
          ic("fa-solid fa-pen-to-square"),
          "Edit Paket / Import"
        )
      ),
      prioCount > 0
        ? h(
            "section",
            { class: "weak-banner" },
            h(
              "div",
              null,
              h("span", { class: "sticker st-berry", style: { marginBottom: "6px" } }, `🎯 ${prioCount} SOAL RAWAN SALAH & ⭐`),
              h(
                "div",
                { style: { fontWeight: "700", fontSize: "0.94rem" } },
                "Ulangi khusus soal yang pernah salah atau kamu tandai bintang agar benar-benar nempel!"
              )
            ),
            h(
              "div",
              { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
              h(
                "button",
                { type: "button", class: "pbtn pbtn-berry pbtn-sm", onClick: () => openPackMode(pack.slug, "weak") },
                ic("fa-solid fa-crosshairs"),
                `Drill PG (${prioCount})`
              ),
              h(
                "button",
                { type: "button", class: "pbtn pbtn-sunny pbtn-sm", onClick: () => openPackMode(pack.slug, "flash_weak") },
                ic("fa-solid fa-layer-group"),
                "Flashcard Prioritas"
              ),
              h(
                "button",
                {
                  type: "button",
                  class: "pbtn pbtn-paper pbtn-sm",
                  title: "Kosongkan daftar salah & bintang",
                  onClick: () => {
                    apiSyncStudy(pack, { weak_ids: [], starred_ids: [] });
                    toast("Daftar soal prioritas dibersihkan.");
                    showPackCommandCenter(pack.slug);
                  },
                },
                ic("fa-solid fa-broom")
              )
            )
          )
        : null,
      h(
        "div",
        { class: "modes-grid" },
        modes.map((m) =>
          h(
            "button",
            {
              type: "button",
              class: `mode-cartridge ${m.tone}`,
              disabled: m.key !== "cloze" && pack.question_count === 0,
              onClick: () => openPackMode(pack.slug, m.key),
            },
            h(
              "div",
              null,
              h(
                "div",
                { class: "mode-top" },
                h("span", { class: "mode-icon" }, ic(`fa-solid ${m.icon}`)),
                h("span", { class: "sticker" }, m.badge)
              ),
              h("h3", { style: { marginTop: "12px" } }, m.title),
              h("p", null, m.desc)
            ),
            h("div", { class: "mode-foot" }, h("span", null, m.cta), ic("fa-solid fa-arrow-right"))
          )
        )
      )
    )
  );
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function openPackMode(slug, modeKey) {
  runCleanup();
  const pack = packs.find((p) => p.slug.toLowerCase() === String(slug || "").toLowerCase());
  if (!pack) return showHubScreen();

  currentPack = pack;
  syncUrlState(pack.slug, modeKey);

  mount(
    stageEl,
    h("div", { class: "skel-card" }, h("div", { class: "sk-bar w-30" }), h("div", { class: "sk-bar w-60 lg" }), h("div", { class: "sk-tile" }))
  );

  let questions = [];
  try {
    questions = await ensurePackQuestions(pack.slug);
  } catch (err) {
    if (isAuthExpiredError(err)) {
      VaultSession.clear();
      renderLockGate("Sesi vault berakhir. Masukkan password kembali.");
      return;
    }
    mount(stageEl, h("div", { class: "empty-state" }, "Gagal mengambil soal: ", String(err.message || err)));
    return;
  }

  const backToMenu = () => showPackCommandCenter(pack.slug);

  if (modeKey === "flash" || modeKey === "flash_weak") {
    activeModeCleanup = mountFlashcardMode({
      stageEl,
      pack,
      questions,
      filterWeakOnly: modeKey === "flash_weak",
      onExit: backToMenu,
    });
  } else if (modeKey === "cloze") {
    activeModeCleanup = mountClozeMode({ stageEl, pack, questions, onExit: backToMenu });
  } else if (modeKey === "match") {
    activeModeCleanup = mountSpeedMatchMode({ stageEl, pack, questions, onExit: backToMenu });
  } else if (modeKey === "recall") {
    activeModeCleanup = mountRecallMode({ stageEl, pack, questions, onExit: backToMenu });
  } else if (modeKey === "blitz") {
    activeModeCleanup = mountBlitzMode({ stageEl, pack, questions, onExit: backToMenu });
  } else if (modeKey === "weak") {
    activeModeCleanup = launchQuizRunner({ pack, questions, filterWeakOnly: true, startFresh: true, onExit: backToMenu });
  } else if (modeKey === "quiz_fresh") {
    activeModeCleanup = launchQuizRunner({ pack, questions, filterWeakOnly: false, startFresh: true, onExit: backToMenu });
  } else {
    activeModeCleanup = launchQuizRunner({ pack, questions, filterWeakOnly: false, startFresh: false, onExit: backToMenu });
  }
}

// ---------- 6. MODE 6: LATIHAN PILIHAN GANDA & WEAK-SPOT DRILL ----------
function launchQuizRunner({ pack, questions, filterWeakOnly = false, startFresh = false, onExit }) {
  const prioSet = getPackPriorityIds(pack);
  const deck = filterWeakOnly
    ? questions.filter((q) => prioSet.has(Number(q.id)))
    : questions;

  if (!deck.length) {
    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop empty-state" },
        h("p", { style: { marginBottom: "14px" } }, filterWeakOnly ? "Tidak ada soal salah / bertanda ⭐ saat ini." : "Paket soal masih kosong."),
        h("button", { type: "button", class: "pbtn pbtn-cobalt", onClick: onExit }, "Kembali ke Menu Paket")
      )
    );
    return () => {};
  }

  let curIdx = 0;
  let answers = new Array(deck.length).fill(null);
  let autoAdvance = LocalPrefs.isAutoAdvance();
  let lastAnsweredIdx = -1;
  let countdownTimer = null;
  let countdownSec = 0;
  let finished = false;
  const ac = new AbortController();

  const stopTimer = () => {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  };
  const cleanup = () => {
    stopTimer();
    ac.abort();
  };

  if (!filterWeakOnly && !startFresh) {
    const pr = pack.progress || {};
    if (
      Array.isArray(pr.draft_answers) &&
      pr.draft_answers.length === deck.length &&
      pr.draft_answers.some((a) => a !== null && a !== undefined)
    ) {
      answers = deck.map((_, i) => (pr.draft_answers[i] === undefined ? null : pr.draft_answers[i]));
      let resumeIdx = Math.max(0, Math.min(pr.draft_idx || 0, deck.length - 1));
      if (answers[resumeIdx] !== null && answers[resumeIdx] !== undefined) {
        const firstUnanswered = answers.findIndex((a) => a === null || a === undefined);
        if (firstUnanswered !== -1) {
          resumeIdx = firstUnanswered;
        } else {
          resumeIdx = 0;
          answers = new Array(deck.length).fill(null);
          void apiSyncProgress(pack, "clear_draft");
        }
      }
      curIdx = resumeIdx;
    }
  } else if (!filterWeakOnly && startFresh) {
    void apiSyncProgress(pack, "clear_draft");
  }

  const isAnswered = () => answers[curIdx] !== null && answers[curIdx] !== undefined;

  const startAutoCountdown = (nextBtn, isLast) => {
    stopTimer();
    countdownSec = 5;
    const tick = () => {
      if (finished || !document.body.contains(nextBtn)) {
        stopTimer();
        return;
      }
      if (countdownSec <= 0) {
        stopTimer();
        lastAnsweredIdx = -1;
        if (isLast) showReport();
        else {
          curIdx++;
          paintQuestion();
          if (!filterWeakOnly) void apiSyncProgress(pack, "draft", { idx: curIdx, answers });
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
  };

  const paintQuestion = () => {
    stopTimer();
    const q = deck[curIdx];
    const total = deck.length;
    const isLast = curIdx >= total - 1;
    const answered = isAnswered();
    const keys = ["A", "B", "C", "D", "E"];

    const answeredBadge = h(
      "span",
      { class: "sticker st-cobalt" },
      `${answers.filter((a) => a !== null && a !== undefined).length}/${total} Dijawab`
    );

    const explainBox = h("div", { class: "explain-callout", hidden: !(answered && q.explanation) });
    if (answered && q.explanation) {
      mount(explainBox, h("strong", null, ic("fa-solid fa-lightbulb"), "PEMBAHASAN"), h("div", null, q.explanation));
    }

    const optButtons = (q.options || []).map((optText, i) => {
      let cls = "opt-choice";
      if (answered) {
        if (i === q.answer) cls += " is-correct";
        else if (i === answers[curIdx]) cls += " is-wrong";
        else cls += " is-dim";
      }
      return h(
        "button",
        { type: "button", class: cls, disabled: answered, onClick: () => pickOption(i) },
        h("span", { class: "opt-key" }, keys[i] || String(i + 1)),
        h("span", { style: { flex: "1" } }, optText)
      );
    });

    const matrixCells = deck.map((qq, i) => {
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
            paintQuestion();
            if (!filterWeakOnly) void apiSyncProgress(pack, "draft", { idx: curIdx, answers });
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
        class: isLast ? "pbtn pbtn-tangerine" : "pbtn pbtn-cobalt",
        onClick: () => {
          lastAnsweredIdx = -1;
          if (isLast) showReport();
          else {
            curIdx++;
            paintQuestion();
            if (!filterWeakOnly) void apiSyncProgress(pack, "draft", { idx: curIdx, answers });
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
        class: `pbtn pbtn-sm ${autoAdvance ? "pbtn-sunny" : "pbtn-paper"}`,
        onClick: () => {
          autoAdvance = !autoAdvance;
          LocalPrefs.setAutoAdvance(autoAdvance);
          stopTimer();
          autoBtn.className = `pbtn pbtn-sm ${autoAdvance ? "pbtn-sunny" : "pbtn-paper"}`;
          mount(autoBtn, ic("fa-solid fa-bolt"), autoAdvance ? "Auto 5d: ON" : "Auto 5d: OFF");
          mount(nextBtn, isLast ? "Lihat Hasil " : "Berikutnya ", ic(isLast ? "fa-solid fa-flag-checkered" : "fa-solid fa-arrow-right"));
          if (autoAdvance && isAnswered() && curIdx === lastAnsweredIdx) startAutoCountdown(nextBtn, isLast);
        },
      },
      ic("fa-solid fa-bolt"),
      autoAdvance ? "Auto 5d: ON" : "Auto 5d: OFF"
    );

    function pickOption(pickedIdx) {
      if (isAnswered()) return;
      answers[curIdx] = pickedIdx;
      lastAnsweredIdx = curIdx;

      const isOk = pickedIdx === q.answer;
      answeredBadge.textContent = `${answers.filter((a) => a !== null && a !== undefined).length}/${total} Dijawab`;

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
        matrixCells[curIdx].className = `m-cell ${isOk ? "ok" : "bad"}`;
      }

      recordWeakOutcome(pack, q.id, isOk, filterWeakOnly);
      if (!filterWeakOnly) void apiSyncProgress(pack, "draft", { idx: curIdx, answers });

      if (autoAdvance) startAutoCountdown(nextBtn, isLast);
    }

    const resetRunBtn = h(
      "button",
      {
        type: "button",
        class: "pbtn pbtn-paper pbtn-sm",
        title: "Ulangi latihan dari soal nomor 1",
        onClick: () => {
          stopTimer();
          lastAnsweredIdx = -1;
          curIdx = 0;
          answers = new Array(deck.length).fill(null);
          if (!filterWeakOnly) void apiSyncProgress(pack, "clear_draft");
          paintQuestion();
          toast("Diulang dari soal nomor 1!");
        },
      },
      ic("fa-solid fa-rotate-left"),
      "Ulang #1"
    );

    stageEl._pickOption = pickOption;
    stageEl._triggerNext = () => nextBtn.click();

    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop" },
        h(
          "div",
          { class: "pop-card mode-hud" },
          h(
            "button",
            {
              type: "button",
              class: "pbtn pbtn-paper pbtn-sm",
              onClick: () => {
                cleanup();
                onExit();
              },
            },
            ic("fa-solid fa-arrow-left"),
            "Menu"
          ),
          h(
            "div",
            { class: "mode-hud-mid" },
            h("span", { class: `sticker ${filterWeakOnly ? "st-berry" : "st-cobalt"}` }, filterWeakOnly ? "DRILL PRIORITAS" : `SOAL ${curIdx + 1}/${total}`),
            answeredBadge
          ),
          h("div", { style: { display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" } }, buildStarButton(pack, q.id), resetRunBtn, autoBtn),
          h("div", { class: "meter-bar" }, h("div", { class: "meter-fill", style: { width: `${((curIdx + 1) / total) * 100}%`, background: "var(--pop-cobalt)" } }))
        ),
        h(
          "div",
          { class: "runner-grid" },
          h(
            "div",
            { class: "pop-card q-panel" },
            h(
              "div",
              { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" } },
              h("span", { class: "sticker st-sunny" }, `BUTIR #${curIdx + 1}`),
              answered
                ? h("span", { class: `sticker ${answers[curIdx] === q.answer ? "st-mint" : "st-berry"}` }, answers[curIdx] === q.answer ? "BENAR" : "KELIRU")
                : h("span", { class: "sticker" }, "PILIH A–E")
            ),
            h("p", { class: "q-stem" }, q.question),
            h("div", { class: "opt-stack" }, optButtons),
            explainBox,
            h(
              "div",
              { class: "q-controls" },
              h(
                "button",
                {
                  type: "button",
                  class: "pbtn pbtn-paper",
                  disabled: curIdx === 0,
                  onClick: () => {
                    if (curIdx > 0) {
                      lastAnsweredIdx = -1;
                      curIdx--;
                      paintQuestion();
                    }
                  },
                },
                ic("fa-solid fa-arrow-left"),
                "Sebelumnya"
              ),
              nextBtn
            )
          ),
          h(
            "aside",
            { class: "pop-card matrix-box" },
            h("div", { style: { display: "flex", justifyContent: "space-between", fontFamily: "var(--font-mono)", fontSize: "0.72rem", fontWeight: "800" } }, h("span", null, "MATRIKS SOAL"), h("span", null, `${total} NO`)),
            h("div", { class: "matrix-grid" }, matrixCells)
          )
        )
      )
    );
    typesetMath(stageEl);
  };

  const showReport = () => {
    stopTimer();
    finished = true;

    let benar = 0;
    let kosong = 0;
    deck.forEach((q, i) => {
      if (answers[i] === null || answers[i] === undefined) kosong++;
      else if (answers[i] === q.answer) benar++;
    });
    const salah = deck.length - benar - kosong;
    const score = Math.round((benar / deck.length) * 100);

    if (!filterWeakOnly) {
      void apiSyncProgress(pack, "finish", { score, benar, total: deck.length });
    }

    const r = 54;
    const circ = 2 * Math.PI * r;
    const off = circ - (score / 100) * circ;

    let revFilter = "ALL";
    const tabsHost = h("div", { class: "filter-pills", style: { marginBottom: "12px" } });
    const listHost = h("div", { class: "rev-stack" });

    const paintReview = () => {
      mount(
        tabsHost,
        [
          { k: "ALL", lbl: `SEMUA (${deck.length})` },
          { k: "WRONG", lbl: `EVALUASI (${salah + kosong})` },
          { k: "RIGHT", lbl: `BENAR (${benar})` },
        ].map((t) =>
          h(
            "button",
            {
              type: "button",
              class: `fpill${revFilter === t.k ? " active" : ""}`,
              onClick: () => {
                revFilter = t.k;
                paintReview();
              },
            },
            t.lbl
          )
        )
      );

      const rows = deck
        .map((q, i) => ({ q, i, ok: answers[i] === q.answer }))
        .filter((x) => (revFilter === "WRONG" ? !x.ok : revFilter === "RIGHT" ? x.ok : true));

      mount(
        listHost,
        rows.length
          ? rows.map(({ q, i, ok }) =>
              h(
                "details",
                { class: `rev-card ${ok ? "ok" : "bad"}`, open: revFilter === "WRONG" },
                h(
                  "summary",
                  null,
                  h("span", null, h("strong", { style: { fontFamily: "var(--font-mono)", marginRight: "6px" } }, `#${i + 1}`), q.question),
                  h("span", { class: `sticker ${ok ? "st-mint" : "st-berry"}` }, ok ? "BENAR" : "KELIRU")
                ),
                h(
                  "div",
                  { class: "rev-body" },
                  h("div", null, "Jawabanmu: ", h("strong", null, (q.options || [])[answers[i]] ?? "(Kosong)")),
                  h("div", null, "Kunci Benar: ", h("strong", { style: { color: "var(--ok)" } }, (q.options || [])[q.answer] ?? "-")),
                  q.explanation ? h("p", { style: { color: "var(--ink-soft)" } }, q.explanation) : null
                )
              )
            )
          : h("div", { class: "empty-state" }, "Tidak ada soal di kategori ini.")
      );
      typesetMath(listHost);
    };

    paintReview();

    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop" },
        h(
          "section",
          { class: "pop-card report-hero" },
          h("div", {
            class: "score-badge-ring",
            unsafeHTML: `
              <svg class="score-svg" viewBox="0 0 132 132">
                <circle class="score-bg" cx="66" cy="66" r="${r}"></circle>
                <circle class="score-fg" cx="66" cy="66" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${off.toFixed(2)}"></circle>
              </svg>
              <div class="score-center"><strong>${score}</strong><small>SKOR PG</small></div>
            `,
          }),
          h(
            "div",
            null,
            h("span", { class: "sticker st-sunny" }, pack.title),
            h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "1.45rem", margin: "8px 0 10px" } }, `${benar} Benar • ${salah} Salah${kosong ? ` • ${kosong} Kosong` : ""}`),
            h(
              "div",
              { style: { display: "flex", gap: "10px", flexWrap: "wrap" } },
              h(
                "button",
                {
                  type: "button",
                  class: "pbtn pbtn-tangerine",
                  onClick: () => {
                    cleanup();
                    openPackMode(pack.slug, filterWeakOnly ? "weak" : "quiz_fresh");
                  },
                },
                ic("fa-solid fa-rotate-right"),
                "Ulangi Sesi"
              ),
              salah + kosong > 0
                ? h(
                    "button",
                    {
                      type: "button",
                      class: "pbtn pbtn-berry",
                      onClick: () => {
                        cleanup();
                        openPackMode(pack.slug, "weak");
                      },
                    },
                    ic("fa-solid fa-crosshairs"),
                    "Drill Soal Prioritas"
                  )
                : null,
              h(
                "button",
                {
                  type: "button",
                  class: "pbtn pbtn-paper",
                  onClick: () => {
                    cleanup();
                    onExit();
                  },
                },
                ic("fa-solid fa-arrow-left"),
                "Menu Paket"
              )
            )
          )
        ),
        tabsHost,
        listHost
      )
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.addEventListener(
    "keydown",
    (e) => {
      if (finished || !sheetBackdrop.hidden) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      const onBtn = document.activeElement && document.activeElement.tagName === "BUTTON";

      const k = (e.key || "").toLowerCase();
      const idx = ["a", "b", "c", "d", "e"].indexOf(k) !== -1
        ? ["a", "b", "c", "d", "e"].indexOf(k)
        : ["1", "2", "3", "4", "5"].indexOf(k);
      if (idx !== -1) {
        const q = deck[curIdx];
        if (q && q.options && idx < q.options.length && !isAnswered() && stageEl._pickOption) {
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
        cleanup();
        onExit();
      }
    },
    { signal: ac.signal }
  );

  paintQuestion();
  return cleanup;
}

// ---------- 7. SLIDE-OVER SHEETS: CLOZE NOTES, KELOLA SOAL, & VAULT ----------
function openNotesSheet(initialPack = null) {
  const usable = packs.filter((p) => (p.notes_html && p.notes_html.trim()) || p.question_count > 0);
  if (!usable.length) {
    openSheet("Catatan Cloze", h("div", { class: "empty-state" }, "Belum ada paket soal/catatan."));
    return;
  }

  const host = h("div");
  const showDetail = async (p) => {
    let qs = [];
    if (!p.notes_html || !p.notes_html.trim()) {
      mount(host, h("div", { class: "sk-tile" }));
      try {
        qs = await ensurePackQuestions(p.slug);
      } catch {
        qs = [];
      }
    }
    mount(
      host,
      usable.length > 1
        ? h(
            "button",
            { type: "button", class: "pbtn pbtn-paper pbtn-sm", style: { marginBottom: "12px" }, onClick: showList },
            ic("fa-solid fa-arrow-left"),
            "Semua Catatan"
          )
        : null,
      h("h3", { style: { fontFamily: "var(--font-display)", fontSize: "1.2rem", marginBottom: "10px" } }, p.title),
      buildClozeNotesElement(p, qs)
    );
  };

  const showList = () => {
    mount(
      host,
      usable.map((p) =>
        h(
          "button",
          { type: "button", class: "roster-row", onClick: () => showDetail(p) },
          h("span", { class: "roster-init" }, ic(`fa-solid ${p.icon || "fa-bolt"}`)),
          h(
            "div",
            { style: { flex: "1" } },
            h("div", { style: { fontWeight: "700" } }, p.title),
            h("small", { style: { color: "var(--ink-muted)" } }, p.category || "Pribadi")
          ),
          ic("fa-solid fa-chevron-right")
        )
      )
    );
  };

  openSheet("Catatan Sensor (Cloze)", host);
  if (initialPack) showDetail(initialPack);
  else if (currentPack) showDetail(currentPack);
  else showList();
}

function openManageSheet(editPack = null) {
  const host = h("div");
  let mode = editPack ? "form" : "json";

  const paintManage = () => {
    const modeBar = h(
      "div",
      { class: "filter-pills", style: { marginBottom: "14px" } },
      h(
        "button",
        {
          type: "button",
          class: `fpill${mode === "json" ? " active" : ""}`,
          onClick: () => {
            mode = "json";
            paintManage();
          },
        },
        "IMPORT JSON SOAL"
      ),
      h(
        "button",
        {
          type: "button",
          class: `fpill${mode === "form" ? " active" : ""}`,
          onClick: () => {
            mode = "form";
            paintManage();
          },
        },
        editPack ? "EDIT INFO PAKET" : "BUAT PAKET BARU"
      )
    );

    if (mode === "json") {
      const sample = {
        slug: editPack ? editPack.slug : "sejarah-privat",
        title: editPack ? editPack.title : "Sejarah Indonesia Privat",
        category: editPack ? editPack.category : "Sejarah",
        icon: editPack ? editPack.icon : "fa-landmark",
        notes_html: editPack ? editPack.notes_html : "<p><b>Budi Utomo</b> berdiri <b>20 Mei 1908</b>.</p>",
        questions: [
          {
            question: "Organisasi modern pertama yang berdiri 20 Mei 1908 adalah ....",
            options: ["Budi Utomo", "Sarekat Islam", "Indische Partij", "Muhammadiyah", "PNI"],
            answer: 0,
            explanation: "Didirikan oleh Dr. Soetomo dan mahasiswa STOVIA.",
          },
        ],
      };

      const jsonArea = h("textarea", {
        class: "form-textarea",
        style: { minHeight: "240px" },
        placeholder: "Tempel JSON paket + soal di sini…",
      });

      const saveBtn = h(
        "button",
        {
          type: "button",
          class: "pbtn pbtn-tangerine pbtn-lg",
          style: { width: "100%", marginTop: "10px" },
          onClick: async () => {
            let parsed;
            try {
              parsed = JSON.parse(jsonArea.value);
            } catch (e) {
              toast("JSON tidak valid: " + e.message, true);
              return;
            }
            saveBtn.disabled = true;
            try {
              const res = await apiMutate("upsert_pack", parsed);
              toast(`Berhasil disimpan! (${res.imported_questions || 0} soal)`);
              closeSheet();
              if (res && res.slug) syncUrlState(res.slug, null);
              await enterUnlockedVault();
            } catch (err) {
              toast(String(err.message || err), true);
              saveBtn.disabled = false;
            }
          },
        },
        ic("fa-solid fa-cloud-arrow-up"),
        "Simpan ke Cloud Privat"
      );

      mount(
        host,
        modeBar,
        h(
          "div",
          { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" } },
          h("span", { class: "form-label", style: { marginBottom: "0" } }, "FORMAT JSON PAKET + SOAL"),
          h(
            "button",
            {
              type: "button",
              class: "pbtn pbtn-paper pbtn-sm",
              onClick: () => {
                jsonArea.value = JSON.stringify(sample, null, 2);
              },
            },
            "Isi Contoh"
          )
        ),
        jsonArea,
        saveBtn
      );
      return;
    }

    const titleIn = h("input", { type: "text", class: "form-input", value: (editPack && editPack.title) || "", placeholder: "Judul Paket Soal" });
    const slugIn = h("input", { type: "text", class: "form-input", value: (editPack && editPack.slug) || "", placeholder: "otomatis-dari-judul" });
    const catIn = h("input", { type: "text", class: "form-input", value: (editPack && editPack.category) || "Pribadi", placeholder: "Kategori / Mapel" });
    const iconIn = h("input", { type: "text", class: "form-input", value: (editPack && editPack.icon) || "fa-bolt", placeholder: "fa-bolt / fa-calculator / fa-landmark" });
    const notesIn = h("textarea", { class: "form-textarea", placeholder: "Ringkasan materi (gunakan tag <b>...</b> untuk fitur Cloze)" }, (editPack && editPack.notes_html) || "");

    const saveInfoBtn = h(
      "button",
      {
        type: "button",
        class: "pbtn pbtn-tangerine",
        style: { width: "100%" },
        onClick: async () => {
          if (!titleIn.value.trim()) {
            toast("Judul wajib diisi.", true);
            return;
          }
          saveInfoBtn.disabled = true;
          try {
            await apiMutate("upsert_pack", {
              slug: slugIn.value.trim(),
              title: titleIn.value.trim(),
              category: catIn.value.trim() || "Pribadi",
              icon: iconIn.value.trim() || "fa-bolt",
              notes_html: notesIn.value,
            });
            toast("Info paket diperbarui!");
            closeSheet();
            await enterUnlockedVault();
          } catch (err) {
            toast(String(err.message || err), true);
            saveInfoBtn.disabled = false;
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
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "KATEGORI"), catIn),
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "IKON FONT AWESOME"), iconIn),
      h("div", { class: "form-group" }, h("label", { class: "form-label" }, "CATATAN CLOZE (HTML <b>)"), notesIn),
      saveInfoBtn,
      editPack
        ? h(
            "button",
            {
              type: "button",
              class: "pbtn pbtn-berry",
              style: { width: "100%", marginTop: "12px" },
              onClick: async () => {
                if (!window.confirm(`Hapus paket "${editPack.title}" beserta soal di dalamnya?`)) return;
                try {
                  await apiMutate("delete_pack", { slug: editPack.slug });
                  toast("Paket dinonaktifkan.");
                  closeSheet();
                  syncUrlState(null, null);
                  await enterUnlockedVault();
                } catch (err) {
                  toast(String(err.message || err), true);
                }
              },
            },
            ic("fa-solid fa-trash"),
            "Hapus Paket Ini"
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

  const saveBtn = h(
    "button",
    {
      type: "button",
      class: "pbtn pbtn-cobalt",
      style: { width: "100%" },
      onClick: async () => {
        if (!oldPw.input.value.trim() || newPw.input.value.trim().length < 4) {
          toast("Isi password lama dan baru (min. 4 karakter).", true);
          return;
        }
        saveBtn.disabled = true;
        try {
          const res = await apiAuth("change_pw", {
            password: oldPw.input.value.trim(),
            newPassword: newPw.input.value.trim(),
          });
          if (!res || !res.ok) {
            toast((res && res.error) || "Gagal mengubah password.", true);
            saveBtn.disabled = false;
            return;
          }
          toast("Password Vault berhasil diganti!");
          closeSheet();
        } catch (err) {
          toast(String(err.message || err), true);
          saveBtn.disabled = false;
        }
      },
    },
    ic("fa-solid fa-key"),
    "Simpan Password Baru"
  );

  openSheet(
    "Keamanan Private Vault",
    h(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "16px" } },
      h(
        "div",
        { class: "pop-card", style: { padding: "16px", background: "var(--pop-emerald-bg)" } },
        h("span", { class: "sticker st-mint" }, "VAULT TERBUKA"),
        h("p", { style: { fontSize: "0.86rem", margin: "8px 0 12px" } }, "Semua paket soal dan progres sinkron otomatis antara laptop dan HP."),
        h(
          "button",
          {
            type: "button",
            class: "pbtn pbtn-tangerine",
            style: { width: "100%" },
            onClick: async () => {
              try {
                await apiAuth("logout");
              } catch {
                /* ignore */
              }
              VaultSession.clear();
              packs = [];
              toast("Vault dikunci.");
              renderLockGate();
            },
          },
          ic("fa-solid fa-lock"),
          "Kunci Vault Sekarang"
        )
      ),
      h(
        "div",
        { class: "pop-card", style: { padding: "16px" } },
        h("h3", { style: { fontFamily: "var(--font-display)", fontSize: "1.05rem", marginBottom: "12px" } }, "Ganti Password Vault"),
        h("label", { class: "form-label" }, "PASSWORD LAMA"),
        oldPw.wrap,
        h("label", { class: "form-label" }, "PASSWORD BARU"),
        newPw.wrap,
        saveBtn
      )
    )
  );
}

// ---------- 8. BOOTSTRAP & GLOBAL EVENTS ----------
document.addEventListener("keydown", (e) => {
  if (!sheetBackdrop.hidden && e.key === "Escape") {
    closeSheet();
  }
});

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

async function boot() {
  initTheme();
  try {
    const st = await apiStatus();
    if (!st.initialized) {
      renderFirstTimeSetupGate();
      return;
    }
    if (VaultSession.getToken()) {
      const chk = await apiAuth("check");
      if (chk && chk.ok) {
        await enterUnlockedVault();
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
    mount(stageEl, h("div", { class: "empty-state" }, "Gagal menghubungi server Supabase: ", String(err.message || err)));
  }
}

boot();
