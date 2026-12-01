// ==========================================================================
// STUDY//DECK — 5 Interactive Memorization & Arcade Modes (modes.js)
// 1. Flashcard 3D + Active Recall Loop
// 2. Cloze Notes (Sensor Kata Kunci)
// 3. Speed Match (Pasangkan Cepat + Rekor Waktu)
// 4. Recall Tanpa Opsi (Hint Huruf + Ketik + Self-Grade + Opsi Fallback)
// 5. Blitz Benar / Salah + Combo Streak
// ==========================================================================

import {
  apiSyncStudy,
  buildStarButton,
  cleanRichHTML,
  formatMs,
  h,
  ic,
  idSet,
  mount,
  recordWeakOutcome,
  shuffleArray,
  toast,
  typesetMath,
} from "./api.js?cb=4";

// ==========================================================================
// 1. FLASHCARD 3D + ACTIVE RECALL SPACED LOOP
// ==========================================================================
export function mountFlashcardMode({ stageEl, pack, questions, filterWeakOnly = false, onExit }) {
  const weakSet = idSet(pack?.progress?.weak_ids);
  const starSet = idSet(pack?.progress?.starred_ids);
  let masteredSet = idSet(pack?.progress?.flash_mastered_ids);

  const sourcePool = filterWeakOnly
    ? questions.filter((q) => weakSet.has(Number(q.id)) || starSet.has(Number(q.id)))
    : questions;

  if (!sourcePool.length) {
    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop" },
        h(
          "div",
          { class: "empty-state" },
          h("h3", { style: { marginBottom: "8px", color: "var(--ink)" } }, "Belum Ada Kartu Prioritas"),
          h(
            "p",
            { style: { marginBottom: "14px" } },
            "Tidak ada soal salah atau bertanda ⭐ saat ini. Kamu bisa mencoba semua kartu."
          ),
          h(
            "button",
            { type: "button", class: "pbtn pbtn-tangerine", onClick: onExit },
            ic("fa-solid fa-arrow-left"),
            "Kembali ke Menu Paket"
          )
        )
      )
    );
    return () => {};
  }

  let queue = sourcePool.filter((q) => !masteredSet.has(Number(q.id)));
  if (!queue.length) {
    // Jika semua sudah ditandai hafal sebelumnya, muat ulang antrean sesi tanpa menghapus rekor sebelum diminta
    queue = [...sourcePool];
  }

  let flipped = false;
  let totalLupa = 0;

  const ac = new AbortController();
  const cleanup = () => ac.abort();

  const renderDeck = () => {
    if (!queue.length) {
      mount(
        stageEl,
        h(
          "div",
          { class: "view-pop fc-wrap" },
          h(
            "div",
            { class: "pop-card", style: { padding: "32px 24px", textAlign: "center" } },
            h(
              "div",
              { class: "gate-icon", style: { margin: "0 auto 14px", background: "var(--pop-emerald)" } },
              ic("fa-solid fa-trophy")
            ),
            h("span", { class: "sticker st-mint" }, "SEMUA KARTU DIKUASAI"),
            h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "1.6rem", margin: "10px 0 8px" } }, "Mantap! Antrean Flashcard Selesai"),
            h(
              "p",
              { style: { color: "var(--ink-soft)", marginBottom: "20px" } },
              `Kamu menaklukkan ${sourcePool.length} kartu pada sesi ini${totalLupa ? ` (mengulang ${totalLupa}x kartu yang sempat lupa)` : " dengan 100% mulus!"}`
            ),
            h(
              "div",
              { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" } },
              h(
                "button",
                {
                  type: "button",
                  class: "pbtn pbtn-tangerine",
                  onClick: () => {
                    masteredSet = new Set();
                    apiSyncStudy(pack, { flash_mastered_ids: [] });
                    queue = shuffleArray(sourcePool);
                    flipped = false;
                    totalLupa = 0;
                    renderDeck();
                  },
                },
                ic("fa-solid fa-rotate-right"),
                "Reset & Ulangi Semua"
              ),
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
        )
      );
      return;
    }

    const card = queue[0];
    const correctAns = (card.options || [])[card.answer] ?? "-";
    const masteredInPool = sourcePool.filter((q) => masteredSet.has(Number(q.id))).length;
    const pct = Math.round(((sourcePool.length - queue.length) / sourcePool.length) * 100);

    const frontStar = buildStarButton(pack, card.id, () => backStar.syncVisual?.());
    const backStar = buildStarButton(pack, card.id, () => frontStar.syncVisual?.());

    const cardEl = h(
      "div",
      {
        class: `fc-card${flipped ? " is-flipped" : ""}`,
        onClick: () => {
          flipped = !flipped;
          cardEl.classList.toggle("is-flipped", flipped);
        },
      },
      // Sisi Depan (Pertanyaan)
      h(
        "div",
        { class: "fc-face fc-front" },
        h(
          "div",
          { class: "fc-face-head" },
          h("span", { class: "sticker st-tangerine" }, `PERTANYAAN • SISA ${queue.length}`),
          frontStar
        ),
        h("div", { class: "fc-main-text" }, card.question),
        h(
          "div",
          { class: "fc-tap-hint" },
          ic("fa-solid fa-hand-pointer"),
          "Ketuk kartu atau tekan [Spasi] untuk lihat jawaban"
        )
      ),
      // Sisi Belakang (Kunci Jawaban + Pembahasan)
      h(
        "div",
        { class: "fc-face fc-back" },
        h(
          "div",
          { class: "fc-face-head" },
          h("span", { class: "sticker st-mint" }, "JAWABAN BENAR"),
          backStar
        ),
        h("div", { class: "fc-answer-pill" }, correctAns),
        card.explanation
          ? h("div", { class: "fc-explain" }, h("strong", null, "Pembahasan: "), card.explanation)
          : null,
        h(
          "div",
          { class: "fc-tap-hint" },
          ic("fa-solid fa-rotate"),
          "Pilih Sudah Hafal atau Masih Lupa di bawah"
        )
      )
    );

    const handleLupa = () => {
      totalLupa++;
      const current = queue.shift();
      const insertAt = Math.min(4, queue.length);
      queue.splice(insertAt, 0, current);
      if (masteredSet.has(Number(current.id))) {
        masteredSet.delete(Number(current.id));
        apiSyncStudy(pack, { flash_mastered_ids: [...masteredSet] });
      }
      recordWeakOutcome(pack, current.id, false);
      flipped = false;
      renderDeck();
    };

    const handleHafal = () => {
      const current = queue.shift();
      masteredSet.add(Number(current.id));
      apiSyncStudy(pack, { flash_mastered_ids: [...masteredSet] });
      flipped = false;
      renderDeck();
    };

    stageEl._fcFlip = () => {
      flipped = !flipped;
      cardEl.classList.toggle("is-flipped", flipped);
    };
    stageEl._fcLupa = handleLupa;
    stageEl._fcHafal = handleHafal;

    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop fc-wrap" },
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
            h("span", { class: "sticker st-tangerine" }, filterWeakOnly ? "FLASHCARD PRIORITAS" : "FLASHCARD 3D"),
            h("span", null, `Hafal Cloud: ${masteredInPool}/${sourcePool.length}`)
          ),
          h(
            "div",
            { style: { display: "flex", gap: "6px" } },
            h(
              "button",
              {
                type: "button",
                class: "pbtn pbtn-paper pbtn-sm",
                title: "Acak urutan antrean kartu",
                onClick: () => {
                  queue = shuffleArray(queue);
                  flipped = false;
                  toast("Urutan kartu diacak!");
                  renderDeck();
                },
              },
              ic("fa-solid fa-shuffle"),
              "Acak"
            ),
            h(
              "button",
              {
                type: "button",
                class: "pbtn pbtn-paper pbtn-sm",
                title: "Reset status hafalan flashcard paket ini",
                onClick: () => {
                  masteredSet = new Set();
                  apiSyncStudy(pack, { flash_mastered_ids: [] });
                  queue = [...sourcePool];
                  flipped = false;
                  toast("Status hafalan direset.");
                  renderDeck();
                },
              },
              ic("fa-solid fa-rotate-left")
            )
          ),
          h("div", { class: "meter-bar" }, h("div", { class: "meter-fill", style: { width: `${pct}%` } }))
        ),
        h("div", { class: "fc-scene" }, cardEl),
        h(
          "div",
          { class: "fc-actions-bar" },
          h(
            "button",
            { type: "button", class: "pbtn pbtn-berry pbtn-lg", onClick: handleLupa },
            ic("fa-solid fa-rotate-left"),
            "Masih Lupa (Ulang Nanti)"
          ),
          h(
            "button",
            { type: "button", class: "pbtn pbtn-mint pbtn-lg", onClick: handleHafal },
            ic("fa-solid fa-check"),
            "Sudah Hafal!"
          )
        ),
        h(
          "div",
          { style: { textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--ink-muted)", marginTop: "12px" } },
          "Shortcut: [Spasi] balik kartu • [← / 1] masih lupa • [→ / 2] sudah hafal • [Esc] keluar"
        )
      )
    );

    typesetMath(stageEl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
      if (e.key === " " || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        stageEl._fcFlip && stageEl._fcFlip();
      } else if (e.key === "ArrowLeft" || e.key === "1") {
        e.preventDefault();
        stageEl._fcLupa && stageEl._fcLupa();
      } else if (e.key === "ArrowRight" || e.key === "2") {
        e.preventDefault();
        stageEl._fcHafal && stageEl._fcHafal();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cleanup();
        onExit();
      }
    },
    { signal: ac.signal }
  );

  renderDeck();
  return cleanup;
}

// ==========================================================================
// 2. CLOZE NOTES (SENSOR KATA KUNCI OTOMATIS DI CATATAN / RANGKUMAN)
// ==========================================================================
export function buildClozeNotesElement(pack, questions = []) {
  let rawHtml = pack?.notes_html && pack.notes_html.trim() ? pack.notes_html : "";
  let autoGenerated = false;

  if (!rawHtml && Array.isArray(questions) && questions.length) {
    autoGenerated = true;
    const listHtml = questions
      .slice(0, 30)
      .map((q, idx) => {
        const ans = (q.options || [])[q.answer] ?? "-";
        const safeQ = String(q.question || "").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const safeA = String(ans).replace(/</g, "&lt;").replace(/>/g, "&gt;");
        return `<li>${idx + 1}. ${safeQ} → <b>${safeA}</b></li>`;
      })
      .join("");
    rawHtml = `<p><b>Rangkuman Otomatis Bank Soal</b> — Ketuk kata kunci kuning untuk mengetes hafalanmu:</p><ol>${listHtml}</ol>`;
  }

  if (!rawHtml) {
    return h("div", { class: "empty-state" }, "Belum ada catatan materi atau soal di paket ini.");
  }

  let sensorOn = true;
  const counterBadge = h("span", { class: "sticker st-sunny" }, "0 / 0 Terbuka");
  const richEl = h("div", { class: "kisi-rich", unsafeHTML: cleanRichHTML(rawHtml) });
  const chips = [];

  // Ganti tag <b> dan <strong> menjadi tombol Cloze Chip interaktif
  richEl.querySelectorAll("b, strong").forEach((node) => {
    const txt = (node.textContent || "").trim();
    if (!txt) return;
    // Hindari menyensor heading sangat pendek berbentuk label angka saja
    const btn = h("button", {
      type: "button",
      class: "cloze-chip is-masked",
      title: "Ketuk untuk buka / tutup kata kunci",
      unsafeHTML: node.innerHTML,
    });
    btn._revealed = false;
    btn.addEventListener("click", () => {
      if (!sensorOn) return;
      btn._revealed = !btn._revealed;
      btn.classList.toggle("is-masked", !btn._revealed);
      btn.classList.toggle("is-revealed", btn._revealed);
      updateCounter();
    });
    node.replaceWith(btn);
    chips.push(btn);
  });

  function updateCounter() {
    if (!chips.length) {
      counterBadge.textContent = "Tidak ada teks bold untuk disensor";
      return;
    }
    if (!sensorOn) {
      counterBadge.textContent = `Semua Terbuka (${chips.length})`;
      return;
    }
    const revealed = chips.filter((c) => c._revealed).length;
    counterBadge.textContent = `${revealed} / ${chips.length} Terbuka`;
  }

  function applyAllMask(masked) {
    sensorOn = masked;
    chips.forEach((btn) => {
      btn._revealed = !masked;
      btn.classList.toggle("is-masked", masked);
      btn.classList.toggle("is-revealed", !masked);
    });
    updateCounter();
  }

  const toggleBtn = h(
    "button",
    {
      type: "button",
      class: "pbtn pbtn-sunny pbtn-sm",
      onClick: () => {
        applyAllMask(!sensorOn);
        mount(toggleBtn, ic("fa-solid fa-eye-slash"), sensorOn ? "Sensor: ON" : "Sensor: OFF");
      },
    },
    ic("fa-solid fa-eye-slash"),
    "Sensor: ON"
  );

  updateCounter();
  typesetMath(richEl);

  return h(
    "div",
    null,
    autoGenerated
      ? h(
          "div",
          { class: "sticker st-tangerine", style: { marginBottom: "10px" } },
          "Auto-Summary dari Bank Soal"
        )
      : null,
    h(
      "div",
      { class: "pop-card cloze-toolbar" },
      counterBadge,
      h(
        "div",
        { style: { display: "flex", gap: "8px", flexWrap: "wrap" } },
        toggleBtn,
        h(
          "button",
          {
            type: "button",
            class: "pbtn pbtn-paper pbtn-sm",
            onClick: () => {
              sensorOn = true;
              mount(toggleBtn, ic("fa-solid fa-eye-slash"), "Sensor: ON");
              applyAllMask(true);
            },
          },
          "Tutup Semua"
        ),
        h(
          "button",
          {
            type: "button",
            class: "pbtn pbtn-paper pbtn-sm",
            onClick: () => {
              applyAllMask(false);
              mount(toggleBtn, ic("fa-solid fa-eye-slash"), "Sensor: OFF");
            },
          },
          "Buka Semua"
        )
      )
    ),
    h("div", { class: "pop-card", style: { padding: "20px" } }, richEl)
  );
}

export function mountClozeMode({ stageEl, pack, questions, onExit }) {
  const ac = new AbortController();
  const cleanup = () => ac.abort();

  mount(
    stageEl,
    h(
      "div",
      { class: "view-pop", style: { maxWidth: "820px", margin: "0 auto" } },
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
          h("span", { class: "sticker st-sunny" }, "CATATAN SENSOR (CLOZE)"),
          h("span", null, pack.title)
        ),
        h("span", { class: "sticker" }, "Ketuk kata kuning")
      ),
      buildClozeNotesElement(pack, questions)
    )
  );

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        cleanup();
        onExit();
      }
    },
    { signal: ac.signal }
  );

  window.scrollTo({ top: 0, behavior: "smooth" });
  return cleanup;
}

// ==========================================================================
// 3. SPEED MATCH (PASANGKAN CEPAT + REKOR WAKTU)
// ==========================================================================
export function mountSpeedMatchMode({ stageEl, pack, questions, onExit }) {
  // Pilih sampai 6 soal dengan jawaban unik agar tidak membingungkan
  const pickBoardQuestions = () => {
    const seenAns = new Set();
    const picked = [];
    for (const q of shuffleArray(questions)) {
      const ansText = String((q.options || [])[q.answer] ?? "").trim();
      const norm = ansText.toLowerCase();
      if (!ansText || seenAns.has(norm)) continue;
      seenAns.add(norm);
      picked.push(q);
      if (picked.length >= 6) break;
    }
    return picked;
  };

  let timerInt = null;
  const ac = new AbortController();
  const cleanup = () => {
    if (timerInt) clearInterval(timerInt);
    timerInt = null;
    ac.abort();
  };

  const startRound = () => {
    if (timerInt) clearInterval(timerInt);
    timerInt = null;

    const pairs = pickBoardQuestions();
    if (pairs.length < 2) {
      mount(
        stageEl,
        h(
          "div",
          { class: "view-pop empty-state" },
          h("p", { style: { marginBottom: "14px" } }, "Minimal butuh 2 soal dengan jawaban unik untuk bermain Speed Match."),
          h("button", { type: "button", class: "pbtn pbtn-mint", onClick: onExit }, "Kembali")
        )
      );
      return;
    }

    const tiles = shuffleArray([
      ...pairs.map((q) => ({
        uid: `q_${q.id}`,
        pairId: Number(q.id),
        kind: "q",
        text: q.question,
      })),
      ...pairs.map((q) => ({
        uid: `a_${q.id}`,
        pairId: Number(q.id),
        kind: "a",
        text: String((q.options || [])[q.answer] ?? "-"),
      })),
    ]);

    let firstPick = null;
    let matchedCount = 0;
    let mistakes = 0;
    let penaltyMs = 0;
    let startAt = null;
    let lockedPair = false;

    const timerBadge = h("span", { class: "sticker st-cobalt" }, "0.0d");
    const bestRec = pack?.progress?.match_best_ms;
    const recordBadge = h(
      "span",
      { class: "sticker st-mint" },
      `Rekor: ${formatMs(bestRec)}`
    );

    const ensureTimerRunning = () => {
      if (startAt) return;
      startAt = performance.now();
      timerInt = setInterval(() => {
        const elapsed = performance.now() - startAt + penaltyMs;
        timerBadge.textContent = formatMs(elapsed);
      }, 100);
    };

    const gridEl = h("div", { class: "match-grid" });

    const tileNodes = tiles.map((tile) => {
      const btn = h(
        "button",
        {
          type: "button",
          class: `match-tile kind-${tile.kind}`,
          onClick: () => {
            if (lockedPair || tile.matched) return;
            ensureTimerRunning();

            if (firstPick && firstPick.tile.uid === tile.uid) {
              btn.classList.remove("is-selected");
              firstPick = null;
              return;
            }

            if (!firstPick) {
              firstPick = { tile, btn };
              btn.classList.add("is-selected");
              return;
            }

            // Pasangan kedua dipilih
            const prev = firstPick;
            firstPick = null;

            if (prev.tile.pairId === tile.pairId && prev.tile.kind !== tile.kind) {
              prev.tile.matched = true;
              tile.matched = true;
              prev.btn.classList.remove("is-selected");
              prev.btn.classList.add("is-matched");
              btn.classList.add("is-matched");
              prev.btn.disabled = true;
              btn.disabled = true;
              matchedCount++;

              if (matchedCount === pairs.length) {
                if (timerInt) clearInterval(timerInt);
                const finalMs = Math.round(performance.now() - startAt + penaltyMs);
                const isNewBest = bestRec == null || finalMs < bestRec;
                apiSyncStudy(pack, { match_best_ms: finalMs });

                setTimeout(() => {
                  mount(
                    stageEl,
                    h(
                      "div",
                      { class: "view-pop", style: { maxWidth: "560px", margin: "0 auto" } },
                      h(
                        "div",
                        { class: "pop-card", style: { padding: "30px 24px", textAlign: "center" } },
                        h("div", { class: "gate-icon", style: { margin: "0 auto 14px", background: "var(--pop-emerald)" } }, ic("fa-solid fa-stopwatch")),
                        isNewBest ? h("span", { class: "sticker st-sunny" }, "REKOR WAKTU BARU!") : h("span", { class: "sticker st-mint" }, "PAPAN BERSIH"),
                        h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "2.2rem", margin: "10px 0 4px" } }, formatMs(finalMs)),
                        h(
                          "p",
                          { style: { color: "var(--ink-soft)", marginBottom: "18px" } },
                          `${pairs.length} pasangan tuntas • ${mistakes} kali meleset (+${(penaltyMs / 1000).toFixed(1)}d penalti)`
                        ),
                        h(
                          "div",
                          { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" } },
                          h(
                            "button",
                            { type: "button", class: "pbtn pbtn-mint pbtn-lg", onClick: startRound },
                            ic("fa-solid fa-play"),
                            "Main Lagi (Soal Acak)"
                          ),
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
                    )
                  );
                }, 360);
              }
            } else {
              // Meleset
              mistakes++;
              penaltyMs += 1500;
              lockedPair = true;
              prev.btn.classList.remove("is-selected");
              prev.btn.classList.add("is-wrong");
              btn.classList.add("is-wrong");
              recordWeakOutcome(pack, tile.pairId, false);
              toast("Kurang pas! Penalti +1.5 detik", true);
              setTimeout(() => {
                prev.btn.classList.remove("is-wrong");
                btn.classList.remove("is-wrong");
                lockedPair = false;
              }, 380);
            }
          },
        },
        h("span", { class: `sticker ${tile.kind === "q" ? "st-cobalt" : "st-tangerine"}` }, tile.kind === "q" ? "SOAL" : "JAWABAN"),
        h("div", null, tile.text)
      );
      return btn;
    });

    mount(gridEl, tileNodes);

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
            h("span", { class: "sticker st-mint" }, "SPEED MATCH"),
            timerBadge,
            recordBadge
          ),
          h(
            "button",
            { type: "button", class: "pbtn pbtn-paper pbtn-sm", onClick: startRound },
            ic("fa-solid fa-rotate"),
            "Acak Baru"
          )
        ),
        gridEl
      )
    );

    typesetMath(stageEl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        cleanup();
        onExit();
      }
    },
    { signal: ac.signal }
  );

  startRound();
  return cleanup;
}

// ==========================================================================
// 4. RECALL TANPA OPSI (KETIK JAWABAN, HINT HURUF AWAL, & SELF-GRADE)
// ==========================================================================
function normalizeMathOrText(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/\\\(|\\\)|\\\[|\\\]|\$\$|\$/g, "")
    .replace(/\\text\s*\{([^}]*)\}/g, "$1")
    .replace(/\s+/g, "")
    .replace(/[,.;:!?]+$/g, "")
    .trim();
}

function buildSkeletonHint(ansText, revealLevel) {
  const clean = String(ansText || "").replace(/\\\(|\\\)|\\\[|\\\]|\$/g, "").trim();
  const words = clean.split(/\s+/);
  return words
    .map((w) => {
      if (w.length <= 1) return w;
      const keepChars = revealLevel >= 2 ? Math.max(2, Math.ceil(w.length * 0.55)) : 1;
      return w
        .split("")
        .map((ch, idx) => {
          if (idx < keepChars || /[+\-*/=()^0-9]/.test(ch)) return ch;
          return "_";
        })
        .join("");
    })
    .join("   ");
}

export function mountRecallMode({ stageEl, pack, questions, filterWeakOnly = false, onExit }) {
  const weakSet = idSet(pack?.progress?.weak_ids);
  const starSet = idSet(pack?.progress?.starred_ids);
  const deck = shuffleArray(
    filterWeakOnly
      ? questions.filter((q) => weakSet.has(Number(q.id)) || starSet.has(Number(q.id)))
      : questions
  );

  if (!deck.length) {
    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop empty-state" },
        h("p", { style: { marginBottom: "14px" } }, "Tidak ada soal untuk Recall mode."),
        h("button", { type: "button", class: "pbtn pbtn-violet", onClick: onExit }, "Kembali")
      )
    );
    return () => {};
  }

  let idx = 0;
  let rightCount = 0;
  const ac = new AbortController();
  const cleanup = () => ac.abort();

  const paintRecallItem = () => {
    if (idx >= deck.length) {
      const scorePct = Math.round((rightCount / deck.length) * 100);
      apiSyncStudy(pack, { recall_best_score: scorePct });
      mount(
        stageEl,
        h(
          "div",
          { class: "view-pop recall-wrap" },
          h(
            "div",
            { class: "pop-card", style: { padding: "32px 24px", textAlign: "center" } },
            h("div", { class: "gate-icon", style: { margin: "0 auto 14px", background: "var(--pop-violet)", color: "#fff" } }, ic("fa-solid fa-brain")),
            h("span", { class: "sticker st-violet" }, "SESI RECALL SELESAI"),
            h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "2.1rem", margin: "10px 0 6px" } }, `${scorePct}% (${rightCount}/${deck.length})`),
            h("p", { style: { color: "var(--ink-soft)", marginBottom: "18px" } }, "Mengingat tanpa melihat pilihan ganda terbukti memperkuat memori jangka panjang."),
            h(
              "div",
              { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" } },
              h(
                "button",
                {
                  type: "button",
                  class: "pbtn pbtn-violet pbtn-lg",
                  onClick: () => {
                    idx = 0;
                    rightCount = 0;
                    paintRecallItem();
                  },
                },
                ic("fa-solid fa-rotate-right"),
                "Ulangi Recall"
              ),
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
        )
      );
      return;
    }

    const q = deck[idx];
    const correctAns = String((q.options || [])[q.answer] ?? "-");
    let hintLevel = 0;
    let resolved = false;

    const hintBox = h("div", { class: "hint-skeleton-box", hidden: true });
    const ansInput = h("input", {
      type: "text",
      class: "form-input",
      placeholder: "Ketik jawaban ingatanmu di sini…",
      autocomplete: "off",
    });
    const resultHost = h("div", { style: { marginTop: "14px" } });
    const optionsFallbackHost = h("div", { class: "opt-stack", style: { marginTop: "14px" }, hidden: true });

    const finishQuestion = (isCorrect, userMsg = "") => {
      if (resolved) return;
      resolved = true;
      if (isCorrect) rightCount++;
      recordWeakOutcome(pack, q.id, isCorrect, filterWeakOnly);

      mount(
        resultHost,
        h(
          "div",
          {
            class: "explain-callout",
            style: {
              background: isCorrect ? "var(--ok-bg)" : "var(--bad-bg)",
              borderColor: isCorrect ? "var(--ok)" : "var(--bad)",
            },
          },
          h("strong", null, ic(isCorrect ? "fa-solid fa-circle-check" : "fa-solid fa-circle-xmark"), isCorrect ? "TEPAT SEKALI!" : "PERLU DIINGAT LAGI"),
          userMsg ? h("div", { style: { marginBottom: "6px" } }, userMsg) : null,
          h("div", null, "Kunci: ", h("strong", { style: { display: "inline", fontSize: "1rem" } }, correctAns)),
          q.explanation ? h("div", { style: { marginTop: "6px" } }, q.explanation) : null
        ),
        h(
          "div",
          { style: { display: "flex", justifyContent: "flex-end", marginTop: "12px" } },
          h(
            "button",
            {
              type: "button",
              class: "pbtn pbtn-violet",
              onClick: () => {
                idx++;
                paintRecallItem();
              },
            },
            idx + 1 >= deck.length ? "Lihat Hasil Recall " : "Soal Berikutnya ",
            ic("fa-solid fa-arrow-right")
          )
        )
      );
      typesetMath(resultHost);
    };

    const checkTyped = () => {
      if (resolved) return;
      const typed = normalizeMathOrText(ansInput.value);
      const target = normalizeMathOrText(correctAns);
      if (!typed) {
        toast("Ketik jawabanmu dulu atau klik Intip Kunci.", true);
        ansInput.focus();
        return;
      }
      const matched = typed === target || (target.length >= 6 && target.includes(typed) && typed.length >= 4);
      if (matched) {
        finishQuestion(true);
      } else {
        toast("Belum persis cocok — coba perbaiki, pakai Hint, atau Intip Kunci.", true);
        ansInput.focus();
      }
    };

    ansInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        checkTyped();
      }
    });

    const revealHint = () => {
      hintLevel = Math.min(2, hintLevel + 1);
      hintBox.hidden = false;
      hintBox.textContent = `HINT: ${buildSkeletonHint(correctAns, hintLevel)}`;
    };

    const peekAndSelfGrade = () => {
      if (resolved) return;
      mount(
        resultHost,
        h(
          "div",
          { class: "explain-callout" },
          h("strong", null, ic("fa-solid fa-eye"), "KUNCI JAWABAN"),
          h("div", { style: { fontSize: "1.05rem", fontWeight: "700", marginBottom: "6px" } }, correctAns),
          q.explanation ? h("div", null, q.explanation) : null
        ),
        h(
          "div",
          { class: "fc-actions-bar", style: { marginTop: "12px" } },
          h(
            "button",
            { type: "button", class: "pbtn pbtn-berry", onClick: () => finishQuestion(false, "Ditandai belum ingat.") },
            ic("fa-solid fa-xmark"),
            "Tadi Masih Lupa"
          ),
          h(
            "button",
            { type: "button", class: "pbtn pbtn-mint", onClick: () => finishQuestion(true, "Ditandai ingat!") },
            ic("fa-solid fa-check"),
            "Tadi Jawabanku Benar"
          )
        )
      );
      typesetMath(resultHost);
    };

    const showFallbackOptions = () => {
      if (resolved) return;
      const keys = ["A", "B", "C", "D", "E"];
      optionsFallbackHost.hidden = false;
      mount(
        optionsFallbackHost,
        (q.options || []).map((opt, oi) =>
          h(
            "button",
            {
              type: "button",
              class: "opt-choice",
              onClick: () => {
                finishQuestion(oi === q.answer, `Memilih opsi ${keys[oi]}: ${opt}`);
                optionsFallbackHost.hidden = true;
              },
            },
            h("span", { class: "opt-key" }, keys[oi] || String(oi + 1)),
            h("span", { style: { flex: "1" } }, opt)
          )
        )
      );
      typesetMath(optionsFallbackHost);
    };

    const pct = Math.round(((idx + 1) / deck.length) * 100);

    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop recall-wrap" },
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
            h("span", { class: "sticker st-violet" }, "RECALL TANPA OPSI"),
            h("span", null, `SOAL ${idx + 1} / ${deck.length}`),
            h("span", { class: "sticker st-mint" }, `Benar: ${rightCount}`)
          ),
          buildStarButton(pack, q.id),
          h("div", { class: "meter-bar" }, h("div", { class: "meter-fill", style: { width: `${pct}%`, background: "var(--pop-violet)" } }))
        ),
        h(
          "div",
          { class: "pop-card q-panel" },
          h("span", { class: "sticker st-violet" }, "COBA INGAT DULU TANPA PILIHAN"),
          h("p", { class: "q-stem" }, q.question),
          hintBox,
          h(
            "div",
            { class: "recall-input-row" },
            ansInput,
            h("button", { type: "button", class: "pbtn pbtn-violet", onClick: checkTyped }, "Cek Jawaban")
          ),
          h(
            "div",
            { class: "recall-actions" },
            h(
              "button",
              { type: "button", class: "pbtn pbtn-sunny pbtn-sm", onClick: revealHint },
              ic("fa-solid fa-lightbulb"),
              "Hint Huruf"
            ),
            h(
              "button",
              { type: "button", class: "pbtn pbtn-paper pbtn-sm", onClick: peekAndSelfGrade },
              ic("fa-solid fa-eye"),
              "Intip Kunci & Nilai Sendiri"
            ),
            h(
              "button",
              { type: "button", class: "pbtn pbtn-paper pbtn-sm", onClick: showFallbackOptions },
              ic("fa-solid fa-list-ul"),
              "Buka Pilihan A–E"
            )
          ),
          optionsFallbackHost,
          resultHost
        )
      )
    );

    typesetMath(stageEl);
    ansInput.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        cleanup();
        onExit();
      }
    },
    { signal: ac.signal }
  );

  paintRecallItem();
  return cleanup;
}

// ==========================================================================
// 5. BLITZ BENAR / SALAH + COMBO STREAK
// ==========================================================================
export function mountBlitzMode({ stageEl, pack, questions, onExit }) {
  const usable = shuffleArray(questions).filter((q) => Array.isArray(q.options) && q.options.length >= 2).slice(0, 20);
  if (!usable.length) {
    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop empty-state" },
        h("p", { style: { marginBottom: "14px" } }, "Soal belum cukup untuk mode Blitz."),
        h("button", { type: "button", class: "pbtn pbtn-berry", onClick: onExit }, "Kembali")
      )
    );
    return () => {};
  }

  const rounds = usable.map((q) => {
    const showTrue = Math.random() < 0.5;
    if (showTrue) {
      return { q, claimedText: q.options[q.answer], isTrueClaim: true };
    }
    const wrongOpts = q.options.filter((_, i) => i !== q.answer);
    const pickWrong = wrongOpts[Math.floor(Math.random() * wrongOpts.length)];
    return { q, claimedText: pickWrong, isTrueClaim: false };
  });

  let idx = 0;
  let score = 0;
  let streak = 0;
  let maxStreak = 0;
  let timedMode = true;
  let barInt = null;
  let advTimeout = null;
  const ac = new AbortController();

  const clearTimers = () => {
    if (barInt) clearInterval(barInt);
    if (advTimeout) clearTimeout(advTimeout);
    barInt = null;
    advTimeout = null;
  };
  const cleanup = () => {
    clearTimers();
    ac.abort();
  };

  const paintRound = () => {
    clearTimers();
    if (idx >= rounds.length) {
      apiSyncStudy(pack, { blitz_best_streak: maxStreak });
      mount(
        stageEl,
        h(
          "div",
          { class: "view-pop blitz-wrap" },
          h(
            "div",
            { class: "pop-card", style: { padding: "32px 24px", textAlign: "center" } },
            h("div", { class: "gate-icon", style: { margin: "0 auto 14px", background: "var(--pop-berry)", color: "#fff" } }, ic("fa-solid fa-fire")),
            h("span", { class: "sticker st-berry" }, "BLITZ SELESAI"),
            h("h2", { style: { fontFamily: "var(--font-display)", fontSize: "2rem", margin: "10px 0 6px" } }, `${score}/${rounds.length} Tepat`),
            h("p", { style: { color: "var(--ink-soft)", marginBottom: "18px" } }, `Combo Streak Tertinggi Sesi Ini: 🔥 ${maxStreak}x`),
            h(
              "div",
              { style: { display: "flex", gap: "10px", justifyContent: "center", flexWrap: "wrap" } },
              h(
                "button",
                {
                  type: "button",
                  class: "pbtn pbtn-berry pbtn-lg",
                  onClick: () => {
                    idx = 0;
                    score = 0;
                    streak = 0;
                    maxStreak = 0;
                    paintRound();
                  },
                },
                ic("fa-solid fa-bolt"),
                "Main Blitz Lagi"
              ),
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
        )
      );
      return;
    }

    const r = rounds[idx];
    const correctAns = r.q.options[r.q.answer];
    let locked = false;

    const timerFill = h("div", { class: "blitz-timer-fill", style: { width: "100%" } });
    const feedbackHost = h("div", { style: { marginTop: "14px" } });
    const trueBtn = h("button", { type: "button", class: "pbtn pbtn-mint blitz-pad" }, ic("fa-solid fa-check"), "BENAR");
    const falseBtn = h("button", { type: "button", class: "pbtn pbtn-berry blitz-pad" }, ic("fa-solid fa-xmark"), "SALAH");

    const submitJudgement = (userSaysTrue) => {
      if (locked) return;
      locked = true;
      clearTimers();
      trueBtn.disabled = true;
      falseBtn.disabled = true;

      const timedOut = userSaysTrue === null;
      const isOk = !timedOut && userSaysTrue === r.isTrueClaim;
      if (isOk) {
        score++;
        streak++;
        if (streak > maxStreak) maxStreak = streak;
      } else {
        streak = 0;
        recordWeakOutcome(pack, r.q.id, false);
      }

      const nextStep = () => {
        clearTimers();
        idx++;
        paintRound();
      };

      mount(
        feedbackHost,
        h(
          "div",
          {
            class: "explain-callout",
            style: {
              background: isOk ? "var(--ok-bg)" : "var(--bad-bg)",
              borderColor: isOk ? "var(--ok)" : "var(--bad)",
              cursor: "pointer",
            },
            onClick: nextStep,
          },
          h("strong", null, isOk ? "🔥 TEPAT!" : timedOut ? "⏰ WAKTU HABIS!" : "💥 KELIRU!"),
          h("div", null, "Jawaban Sebenarnya: ", h("strong", { style: { display: "inline", fontSize: "0.96rem" } }, correctAns))
        )
      );
      typesetMath(feedbackHost);
      advTimeout = setTimeout(nextStep, isOk ? 900 : 1800);
    };

    trueBtn.addEventListener("click", () => submitJudgement(true));
    falseBtn.addEventListener("click", () => submitJudgement(false));

    stageEl._blitzTrue = () => submitJudgement(true);
    stageEl._blitzFalse = () => submitJudgement(false);

    const LIMIT_MS = 12000;
    const tStart = performance.now();
    if (timedMode) {
      barInt = setInterval(() => {
        const rem = Math.max(0, LIMIT_MS - (performance.now() - tStart));
        timerFill.style.width = `${(rem / LIMIT_MS) * 100}%`;
        if (rem <= 0) submitJudgement(null);
      }, 80);
    }

    const timerModeBtn = h(
      "button",
      {
        type: "button",
        class: "pbtn pbtn-paper pbtn-sm",
        onClick: () => {
          timedMode = !timedMode;
          paintRound();
        },
      },
      ic(timedMode ? "fa-solid fa-stopwatch" : "fa-solid fa-infinity"),
      timedMode ? "12d/Kartu" : "Mode Santai"
    );

    mount(
      stageEl,
      h(
        "div",
        { class: "view-pop blitz-wrap" },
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
            h("span", { class: "sticker st-berry" }, `RONDE ${idx + 1}/${rounds.length}`),
            h("span", { class: `combo-pill${streak >= 3 ? " hot" : ""}` }, `🔥 STREAK ${streak}x`)
          ),
          timerModeBtn
        ),
        timedMode ? h("div", { class: "blitz-timer-bar" }, timerFill) : null,
        h(
          "div",
          { class: "pop-card q-panel" },
          h("span", { class: "sticker st-sunny" }, "APAKAH KLAIM JAWABAN INI BENAR?"),
          h("p", { class: "q-stem" }, r.q.question),
          h(
            "div",
            { class: "blitz-claim-box" },
            h("small", null, "KLAIM JAWABAN"),
            h("strong", null, r.claimedText)
          ),
          h("div", { class: "blitz-pads" }, trueBtn, falseBtn),
          feedbackHost
        ),
        h(
          "div",
          { style: { textAlign: "center", fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--ink-muted)", marginTop: "12px" } },
          "Shortcut: [B / ←] Benar • [S / →] Salah • [Esc] Keluar"
        )
      )
    );

    typesetMath(stageEl);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "b") {
        e.preventDefault();
        stageEl._blitzTrue && stageEl._blitzTrue();
      } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "s") {
        e.preventDefault();
        stageEl._blitzFalse && stageEl._blitzFalse();
      } else if (e.key === "Escape") {
        e.preventDefault();
        cleanup();
        onExit();
      }
    },
    { signal: ac.signal }
  );

  paintRound();
  return cleanup;
}
