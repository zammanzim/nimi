-- ============================================================================
-- QUIZ//LAB — 100% STANDALONE PRIVATE CLOUD VAULT SCHEMA (NON-DESTRUCTIVE)
-- Terpisah penuh dari tabel publik exam_* (tidak pernah tampil ke siswa lain).
-- Semua tabel berada di skema tertutup `quizlab_private` + RLS aktif penuh,
-- hanya bisa diakses melalui RPC bertoken sesi password pemilik.
-- ============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- ---------- 1. SKEMA TERTUTUP (TIDAK TEREKSPOS KE REST API ANON) ----------
CREATE SCHEMA IF NOT EXISTS quizlab_private;

REVOKE ALL ON SCHEMA quizlab_private FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON SCHEMA quizlab_private FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON SCHEMA quizlab_private FROM authenticated';
  END IF;
END $$;

-- ---------- 2. TABEL PRIVAT ----------
CREATE TABLE IF NOT EXISTS quizlab_private.config (
    key         TEXT PRIMARY KEY,
    value       TEXT NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quizlab_private.auth_attempts (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    attempted_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quizlab_private.sessions (
    token_hash  TEXT PRIMARY KEY,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at  TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS quizlab_private.packs (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug           TEXT NOT NULL UNIQUE,
    title          TEXT NOT NULL,
    category       TEXT NOT NULL DEFAULT 'Pribadi',
    icon           TEXT NOT NULL DEFAULT 'fa-bolt',
    notes_html     TEXT NOT NULL DEFAULT '',
    display_order  INTEGER NOT NULL DEFAULT 0,
    is_active      BOOLEAN NOT NULL DEFAULT true,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quizlab_private.questions (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    pack_slug      TEXT NOT NULL REFERENCES quizlab_private.packs(slug) ON UPDATE CASCADE,
    question       TEXT NOT NULL,
    options        JSONB NOT NULL DEFAULT '[]'::jsonb,
    answer         INTEGER NOT NULL DEFAULT 0,
    explanation    TEXT NOT NULL DEFAULT '',
    display_order  INTEGER NOT NULL DEFAULT 0,
    is_active      BOOLEAN NOT NULL DEFAULT true,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS quizlab_private.progress (
    pack_slug          TEXT PRIMARY KEY REFERENCES quizlab_private.packs(slug) ON UPDATE CASCADE,
    draft_idx          INTEGER NOT NULL DEFAULT 0,
    draft_answers      JSONB,
    best_score         INTEGER,
    best_benar         INTEGER,
    best_total         INTEGER,
    last_score         INTEGER,
    attempts_count     INTEGER NOT NULL DEFAULT 0,
    weak_ids           JSONB NOT NULL DEFAULT '[]'::jsonb,
    starred_ids        JSONB NOT NULL DEFAULT '[]'::jsonb,
    flash_mastered_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    match_best_ms      INTEGER,
    blitz_best_streak  INTEGER NOT NULL DEFAULT 0,
    recall_best_score  INTEGER,
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE quizlab_private.progress
  ADD COLUMN IF NOT EXISTS weak_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS starred_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS flash_mastered_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS match_best_ms INTEGER,
  ADD COLUMN IF NOT EXISTS blitz_best_streak INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS recall_best_score INTEGER;

-- Indeks performa query panas
CREATE INDEX IF NOT EXISTS quizlab_auth_attempts_time_idx
    ON quizlab_private.auth_attempts (attempted_at DESC);
CREATE INDEX IF NOT EXISTS quizlab_sessions_exp_idx
    ON quizlab_private.sessions (expires_at);
CREATE INDEX IF NOT EXISTS quizlab_packs_order_idx
    ON quizlab_private.packs (is_active, display_order, id);
CREATE INDEX IF NOT EXISTS quizlab_questions_pack_order_idx
    ON quizlab_private.questions (pack_slug, is_active, display_order, id);

-- Defense-in-depth: aktifkan RLS & cabut akses langsung seluruh tabel privat
ALTER TABLE quizlab_private.config ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizlab_private.auth_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizlab_private.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizlab_private.packs ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizlab_private.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizlab_private.progress ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA quizlab_private FROM PUBLIC;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA quizlab_private FROM PUBLIC;

DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['config','auth_attempts','sessions','packs','questions','progress']
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies WHERE schemaname = 'quizlab_private' AND tablename = t AND policyname = 'deny_direct_access'
    ) THEN
      EXECUTE format('CREATE POLICY deny_direct_access ON quizlab_private.%I FOR ALL USING (false) WITH CHECK (false)', t);
    END IF;
  END LOOP;
END $$;

-- ---------- 3. HELPER VALIDASI TOKEN INTERNAL ----------
CREATE OR REPLACE FUNCTION quizlab_private.assert_session(p_token text)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_clean text := trim(COALESCE(p_token, ''));
    v_hash  text;
BEGIN
    IF length(v_clean) < 32 THEN
        RAISE EXCEPTION 'Vault terkunci. Masukkan password terlebih dahulu.'
            USING ERRCODE = '42501';
    END IF;

    v_hash := encode(extensions.digest(v_clean, 'sha256'), 'hex');

    IF NOT EXISTS (
        SELECT 1
        FROM quizlab_private.sessions s
        WHERE s.token_hash = v_hash
          AND s.expires_at > now()
    ) THEN
        RAISE EXCEPTION 'Sesi vault berakhir atau tidak valid. Silakan buka kunci ulang.'
            USING ERRCODE = '42501';
    END IF;
END;
$$;

REVOKE ALL ON FUNCTION quizlab_private.assert_session(text) FROM PUBLIC;

-- ---------- 4. RPC PUBLIK: STATUS & AUTENTIKASI PASSWORD STANDALONE ----------
CREATE OR REPLACE FUNCTION public.quizlab_status()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT jsonb_build_object(
        'initialized',
        EXISTS (SELECT 1 FROM quizlab_private.config WHERE key = 'pass_hash')
    );
$$;

REVOKE ALL ON FUNCTION public.quizlab_status() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quizlab_status() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.quizlab_auth(
    p_action text,
    p_password text DEFAULT NULL,
    p_token text DEFAULT NULL,
    p_new_password text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_act       text := lower(trim(COALESCE(p_action, '')));
    v_pw        text := trim(COALESCE(p_password, ''));
    v_new_pw    text := trim(COALESCE(p_new_password, ''));
    v_tok       text := trim(COALESCE(p_token, ''));
    v_stored    text;
    v_fails     integer;
    v_raw_tok   text;
    v_tok_hash  text;
    v_exp       timestamptz;
BEGIN
    -- 1. CEK SESI AKTIF
    IF v_act = 'check' THEN
        IF length(v_tok) < 32 THEN
            RETURN jsonb_build_object('ok', false);
        END IF;
        v_tok_hash := encode(extensions.digest(v_tok, 'sha256'), 'hex');
        RETURN jsonb_build_object(
            'ok',
            EXISTS (
                SELECT 1 FROM quizlab_private.sessions s
                WHERE s.token_hash = v_tok_hash AND s.expires_at > now()
            )
        );
    END IF;

    -- 2. KUNCI VAULT / LOGOUT (NON-DESTRUCTIVE EXPIRE)
    IF v_act = 'logout' THEN
        IF length(v_tok) >= 32 THEN
            v_tok_hash := encode(extensions.digest(v_tok, 'sha256'), 'hex');
            UPDATE quizlab_private.sessions
            SET expires_at = now() - interval '1 second'
            WHERE token_hash = v_tok_hash;
        END IF;
        RETURN jsonb_build_object('ok', true);
    END IF;

    -- 3. SETUP PASSWORD PERTAMA KALI (HANYA JIKA BELUM ADA PASSWORD)
    IF v_act = 'setup' THEN
        IF EXISTS (SELECT 1 FROM quizlab_private.config WHERE key = 'pass_hash') THEN
            RETURN jsonb_build_object('ok', false, 'error', 'Password vault sudah pernah diatur.');
        END IF;
        IF length(v_pw) < 4 THEN
            RETURN jsonb_build_object('ok', false, 'error', 'Password minimal 4 karakter.');
        END IF;

        INSERT INTO quizlab_private.config (key, value, updated_at)
        VALUES ('pass_hash', extensions.crypt(v_pw, extensions.gen_salt('bf', 10)), now());

        v_raw_tok  := encode(extensions.gen_random_bytes(32), 'hex');
        v_tok_hash := encode(extensions.digest(v_raw_tok, 'sha256'), 'hex');
        v_exp      := now() + interval '365 days';

        INSERT INTO quizlab_private.sessions (token_hash, expires_at)
        VALUES (v_tok_hash, v_exp);

        RETURN jsonb_build_object('ok', true, 'token', v_raw_tok, 'expires_at', v_exp);
    END IF;

    -- 4. UNLOCK VAULT DENGAN PASSWORD
    IF v_act = 'unlock' THEN
        SELECT count(*)::int INTO v_fails
        FROM quizlab_private.auth_attempts
        WHERE attempted_at > now() - interval '10 minutes';

        IF v_fails >= 10 THEN
            RETURN jsonb_build_object('ok', false, 'error', 'Terlalu banyak percobaan salah. Tunggu 10 menit.');
        END IF;

        SELECT c.value INTO v_stored
        FROM quizlab_private.config c
        WHERE c.key = 'pass_hash';

        IF v_stored IS NULL THEN
            RETURN jsonb_build_object('ok', false, 'needs_setup', true, 'error', 'Password belum diatur.');
        END IF;

        IF v_pw = '' OR v_stored <> extensions.crypt(v_pw, v_stored) THEN
            INSERT INTO quizlab_private.auth_attempts DEFAULT VALUES;
            RETURN jsonb_build_object('ok', false, 'error', 'Password salah.');
        END IF;

        v_raw_tok  := encode(extensions.gen_random_bytes(32), 'hex');
        v_tok_hash := encode(extensions.digest(v_raw_tok, 'sha256'), 'hex');
        v_exp      := now() + interval '365 days';

        INSERT INTO quizlab_private.sessions (token_hash, expires_at)
        VALUES (v_tok_hash, v_exp);

        RETURN jsonb_build_object('ok', true, 'token', v_raw_tok, 'expires_at', v_exp);
    END IF;

    -- 5. GANTI PASSWORD VAULT
    IF v_act = 'change_pw' THEN
        PERFORM quizlab_private.assert_session(v_tok);

        SELECT c.value INTO v_stored
        FROM quizlab_private.config c
        WHERE c.key = 'pass_hash';

        IF v_stored IS NULL OR v_pw = '' OR v_stored <> extensions.crypt(v_pw, v_stored) THEN
            RETURN jsonb_build_object('ok', false, 'error', 'Password lama tidak sesuai.');
        END IF;

        IF length(v_new_pw) < 4 THEN
            RETURN jsonb_build_object('ok', false, 'error', 'Password baru minimal 4 karakter.');
        END IF;

        UPDATE quizlab_private.config
        SET value = extensions.crypt(v_new_pw, extensions.gen_salt('bf', 10)),
            updated_at = now()
        WHERE key = 'pass_hash';

        RETURN jsonb_build_object('ok', true);
    END IF;

    RETURN jsonb_build_object('ok', false, 'error', 'Aksi tidak dikenali.');
END;
$$;

REVOKE ALL ON FUNCTION public.quizlab_auth(text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quizlab_auth(text, text, text, text) TO anon, authenticated;

-- ---------- 5. RPC PUBLIK BERTOKEN: AMBIL BUNDLE & SOAL ----------
CREATE OR REPLACE FUNCTION public.quizlab_bundle(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    PERFORM quizlab_private.assert_session(p_token);

    RETURN jsonb_build_object(
        'packs',
        COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', p.id,
                    'slug', p.slug,
                    'title', p.title,
                    'category', p.category,
                    'icon', p.icon,
                    'notes_html', p.notes_html,
                    'display_order', p.display_order,
                    'question_count', (
                        SELECT count(*)::int
                        FROM quizlab_private.questions q
                        WHERE q.pack_slug = p.slug AND q.is_active = true
                    ),
                    'progress', (
                        SELECT jsonb_build_object(
                            'draft_idx', pr.draft_idx,
                            'draft_answers', pr.draft_answers,
                            'best_score', pr.best_score,
                            'best_benar', pr.best_benar,
                            'best_total', pr.best_total,
                            'last_score', pr.last_score,
                            'attempts_count', pr.attempts_count,
                            'weak_ids', COALESCE(pr.weak_ids, '[]'::jsonb),
                            'starred_ids', COALESCE(pr.starred_ids, '[]'::jsonb),
                            'flash_mastered_ids', COALESCE(pr.flash_mastered_ids, '[]'::jsonb),
                            'match_best_ms', pr.match_best_ms,
                            'blitz_best_streak', COALESCE(pr.blitz_best_streak, 0),
                            'recall_best_score', pr.recall_best_score,
                            'updated_at', pr.updated_at
                        )
                        FROM quizlab_private.progress pr
                        WHERE pr.pack_slug = p.slug
                    )
                )
                ORDER BY p.display_order, p.id
            )
            FROM quizlab_private.packs p
            WHERE p.is_active = true
        ), '[]'::jsonb)
    );
END;
$$;

REVOKE ALL ON FUNCTION public.quizlab_bundle(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quizlab_bundle(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.quizlab_get_pack(p_token text, p_slug text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_slug text := lower(trim(COALESCE(p_slug, '')));
    v_pack jsonb;
BEGIN
    PERFORM quizlab_private.assert_session(p_token);

    SELECT jsonb_build_object(
        'id', p.id,
        'slug', p.slug,
        'title', p.title,
        'category', p.category,
        'icon', p.icon,
        'notes_html', p.notes_html
    )
    INTO v_pack
    FROM quizlab_private.packs p
    WHERE lower(p.slug) = v_slug AND p.is_active = true;

    IF v_pack IS NULL THEN
        RETURN jsonb_build_object('error', 'Paket soal tidak ditemukan.');
    END IF;

    RETURN jsonb_build_object(
        'pack', v_pack,
        'questions', COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'id', q.id,
                    'question', q.question,
                    'options', q.options,
                    'answer', q.answer,
                    'explanation', q.explanation,
                    'display_order', q.display_order
                )
                ORDER BY q.display_order, q.id
            )
            FROM quizlab_private.questions q
            WHERE lower(q.pack_slug) = v_slug AND q.is_active = true
        ), '[]'::jsonb),
        'progress', (
            SELECT jsonb_build_object(
                'draft_idx', pr.draft_idx,
                'draft_answers', pr.draft_answers,
                'best_score', pr.best_score,
                'best_benar', pr.best_benar,
                'best_total', pr.best_total,
                'last_score', pr.last_score,
                'attempts_count', pr.attempts_count,
                'weak_ids', COALESCE(pr.weak_ids, '[]'::jsonb),
                'starred_ids', COALESCE(pr.starred_ids, '[]'::jsonb),
                'flash_mastered_ids', COALESCE(pr.flash_mastered_ids, '[]'::jsonb),
                'match_best_ms', pr.match_best_ms,
                'blitz_best_streak', COALESCE(pr.blitz_best_streak, 0),
                'recall_best_score', pr.recall_best_score,
                'updated_at', pr.updated_at
            )
            FROM quizlab_private.progress pr
            WHERE lower(pr.pack_slug) = v_slug
        )
    );
END;
$$;

REVOKE ALL ON FUNCTION public.quizlab_get_pack(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quizlab_get_pack(text, text) TO anon, authenticated;

-- ---------- 6. RPC PUBLIK BERTOKEN: SINKRONISASI PROGRES LAPTOP <-> HP ----------
CREATE OR REPLACE FUNCTION public.quizlab_sync_progress(
    p_token text,
    p_slug text,
    p_op text,
    p_idx integer DEFAULT 0,
    p_answers jsonb DEFAULT NULL,
    p_score integer DEFAULT NULL,
    p_benar integer DEFAULT NULL,
    p_total integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_slug text := lower(trim(COALESCE(p_slug, '')));
    v_op   text := lower(trim(COALESCE(p_op, '')));
BEGIN
    PERFORM quizlab_private.assert_session(p_token);

    IF NOT EXISTS (SELECT 1 FROM quizlab_private.packs WHERE slug = v_slug AND is_active = true) THEN
        RETURN jsonb_build_object('ok', false, 'error', 'Paket tidak ditemukan.');
    END IF;

    IF v_op = 'draft' THEN
        INSERT INTO quizlab_private.progress (pack_slug, draft_idx, draft_answers, updated_at)
        VALUES (v_slug, GREATEST(0, COALESCE(p_idx, 0)), p_answers, now())
        ON CONFLICT (pack_slug) DO UPDATE SET
            draft_idx     = EXCLUDED.draft_idx,
            draft_answers = EXCLUDED.draft_answers,
            updated_at    = now();
        RETURN jsonb_build_object('ok', true);
    END IF;

    IF v_op = 'clear_draft' THEN
        INSERT INTO quizlab_private.progress (pack_slug, draft_idx, draft_answers, updated_at)
        VALUES (v_slug, 0, NULL, now())
        ON CONFLICT (pack_slug) DO UPDATE SET
            draft_idx     = 0,
            draft_answers = NULL,
            updated_at    = now();
        RETURN jsonb_build_object('ok', true);
    END IF;

    IF v_op = 'finish' THEN
        INSERT INTO quizlab_private.progress (
            pack_slug, draft_idx, draft_answers,
            best_score, best_benar, best_total,
            last_score, attempts_count, updated_at
        )
        VALUES (
            v_slug, 0, NULL,
            p_score, p_benar, p_total,
            p_score, 1, now()
        )
        ON CONFLICT (pack_slug) DO UPDATE SET
            draft_idx      = 0,
            draft_answers  = NULL,
            last_score     = EXCLUDED.last_score,
            attempts_count = quizlab_private.progress.attempts_count + 1,
            best_score     = CASE
                               WHEN quizlab_private.progress.best_score IS NULL OR EXCLUDED.best_score >= quizlab_private.progress.best_score
                               THEN EXCLUDED.best_score
                               ELSE quizlab_private.progress.best_score
                             END,
            best_benar     = CASE
                               WHEN quizlab_private.progress.best_score IS NULL OR EXCLUDED.best_score >= quizlab_private.progress.best_score
                               THEN EXCLUDED.best_benar
                               ELSE quizlab_private.progress.best_benar
                             END,
            best_total     = CASE
                               WHEN quizlab_private.progress.best_score IS NULL OR EXCLUDED.best_score >= quizlab_private.progress.best_score
                               THEN EXCLUDED.best_total
                               ELSE quizlab_private.progress.best_total
                             END,
            updated_at     = now();
        RETURN jsonb_build_object('ok', true);
    END IF;

    RETURN jsonb_build_object('ok', false, 'error', 'Operasi progres tidak dikenali.');
END;
$$;

REVOKE ALL ON FUNCTION public.quizlab_sync_progress(text, text, text, integer, jsonb, integer, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quizlab_sync_progress(text, text, text, integer, jsonb, integer, integer, integer) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.quizlab_sync_study(
    p_token text,
    p_slug text,
    p_patch jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_slug       text := lower(trim(COALESCE(p_slug, '')));
    v_patch      jsonb := COALESCE(p_patch, '{}'::jsonb);
    v_weak       jsonb;
    v_starred    jsonb;
    v_flash      jsonb;
    v_match_ms   integer;
    v_blitz      integer;
    v_recall     integer;
BEGIN
    PERFORM quizlab_private.assert_session(p_token);

    IF NOT EXISTS (SELECT 1 FROM quizlab_private.packs WHERE slug = v_slug AND is_active = true) THEN
        RETURN jsonb_build_object('ok', false, 'error', 'Paket tidak ditemukan.');
    END IF;

    v_weak     := CASE WHEN v_patch ? 'weak_ids' AND jsonb_typeof(v_patch->'weak_ids') = 'array' THEN v_patch->'weak_ids' ELSE '[]'::jsonb END;
    v_starred  := CASE WHEN v_patch ? 'starred_ids' AND jsonb_typeof(v_patch->'starred_ids') = 'array' THEN v_patch->'starred_ids' ELSE '[]'::jsonb END;
    v_flash    := CASE WHEN v_patch ? 'flash_mastered_ids' AND jsonb_typeof(v_patch->'flash_mastered_ids') = 'array' THEN v_patch->'flash_mastered_ids' ELSE '[]'::jsonb END;
    v_match_ms := CASE WHEN (v_patch ? 'match_best_ms') AND COALESCE(v_patch->>'match_best_ms', '') ~ '^[0-9]+$' THEN (v_patch->>'match_best_ms')::int ELSE NULL END;
    v_blitz    := CASE WHEN (v_patch ? 'blitz_best_streak') AND COALESCE(v_patch->>'blitz_best_streak', '') ~ '^[0-9]+$' THEN (v_patch->>'blitz_best_streak')::int ELSE 0 END;
    v_recall   := CASE WHEN (v_patch ? 'recall_best_score') AND COALESCE(v_patch->>'recall_best_score', '') ~ '^[0-9]+$' THEN (v_patch->>'recall_best_score')::int ELSE NULL END;

    INSERT INTO quizlab_private.progress (
        pack_slug, weak_ids, starred_ids, flash_mastered_ids,
        match_best_ms, blitz_best_streak, recall_best_score, updated_at
    )
    VALUES (
        v_slug, v_weak, v_starred, v_flash,
        v_match_ms, v_blitz, v_recall, now()
    )
    ON CONFLICT (pack_slug) DO UPDATE SET
        weak_ids = CASE
            WHEN v_patch ? 'weak_ids' AND jsonb_typeof(v_patch->'weak_ids') = 'array'
            THEN v_patch->'weak_ids'
            ELSE quizlab_private.progress.weak_ids
        END,
        starred_ids = CASE
            WHEN v_patch ? 'starred_ids' AND jsonb_typeof(v_patch->'starred_ids') = 'array'
            THEN v_patch->'starred_ids'
            ELSE quizlab_private.progress.starred_ids
        END,
        flash_mastered_ids = CASE
            WHEN v_patch ? 'flash_mastered_ids' AND jsonb_typeof(v_patch->'flash_mastered_ids') = 'array'
            THEN v_patch->'flash_mastered_ids'
            ELSE quizlab_private.progress.flash_mastered_ids
        END,
        match_best_ms = CASE
            WHEN v_match_ms IS NOT NULL THEN
                CASE
                    WHEN quizlab_private.progress.match_best_ms IS NULL THEN v_match_ms
                    ELSE LEAST(quizlab_private.progress.match_best_ms, v_match_ms)
                END
            ELSE quizlab_private.progress.match_best_ms
        END,
        blitz_best_streak = CASE
            WHEN (v_patch ? 'blitz_best_streak') AND COALESCE(v_patch->>'blitz_best_streak', '') ~ '^[0-9]+$' THEN
                GREATEST(COALESCE(quizlab_private.progress.blitz_best_streak, 0), v_blitz)
            ELSE quizlab_private.progress.blitz_best_streak
        END,
        recall_best_score = CASE
            WHEN v_recall IS NOT NULL THEN
                CASE
                    WHEN quizlab_private.progress.recall_best_score IS NULL THEN v_recall
                    ELSE GREATEST(quizlab_private.progress.recall_best_score, v_recall)
                END
            ELSE quizlab_private.progress.recall_best_score
        END,
        updated_at = now();

    RETURN jsonb_build_object(
        'ok', true,
        'progress', (
            SELECT jsonb_build_object(
                'weak_ids', COALESCE(pr.weak_ids, '[]'::jsonb),
                'starred_ids', COALESCE(pr.starred_ids, '[]'::jsonb),
                'flash_mastered_ids', COALESCE(pr.flash_mastered_ids, '[]'::jsonb),
                'match_best_ms', pr.match_best_ms,
                'blitz_best_streak', COALESCE(pr.blitz_best_streak, 0),
                'recall_best_score', pr.recall_best_score,
                'updated_at', pr.updated_at
            )
            FROM quizlab_private.progress pr
            WHERE pr.pack_slug = v_slug
        )
    );
END;
$$;

REVOKE ALL ON FUNCTION public.quizlab_sync_study(text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quizlab_sync_study(text, text, jsonb) TO anon, authenticated;

-- ---------- 7. RPC PUBLIK BERTOKEN: KELOLA & IMPORT PAKET SOAL ----------
CREATE OR REPLACE FUNCTION public.quizlab_mutate(
    p_token text,
    p_op text,
    p_payload jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_op    text := lower(trim(COALESCE(p_op, '')));
    v_slug  text;
    v_title text;
    v_cat   text;
    v_icon  text;
    v_notes text;
    v_ord   integer;
    v_q     jsonb;
    v_idx   integer := 0;
BEGIN
    PERFORM quizlab_private.assert_session(p_token);

    -- 1. BUAT / UPDATE PAKET (+ OPSIONAL DAFTAR SOAL SEKALIGUS)
    IF v_op = 'upsert_pack' THEN
        v_slug  := regexp_replace(lower(trim(COALESCE(p_payload->>'slug', ''))), '[^a-z0-9_-]', '', 'g');
        v_title := trim(COALESCE(p_payload->>'title', ''));
        v_cat   := COALESCE(NULLIF(trim(COALESCE(p_payload->>'category', '')), ''), 'Pribadi');
        v_icon  := COALESCE(NULLIF(trim(COALESCE(p_payload->>'icon', '')), ''), 'fa-bolt');
        v_notes := COALESCE(p_payload->>'notes_html', '');
        v_ord   := COALESCE((p_payload->>'display_order')::int, 0);

        IF v_slug = '' AND v_title <> '' THEN
            v_slug := regexp_replace(lower(v_title), '[^a-z0-9]+', '-', 'g');
            v_slug := trim(BOTH '-' FROM v_slug);
        END IF;

        IF v_slug = '' OR v_title = '' THEN
            RETURN jsonb_build_object('ok', false, 'error', 'Judul dan slug paket wajib diisi.');
        END IF;

        INSERT INTO quizlab_private.packs (slug, title, category, icon, notes_html, display_order, is_active, updated_at)
        VALUES (v_slug, v_title, v_cat, v_icon, v_notes, v_ord, true, now())
        ON CONFLICT (slug) DO UPDATE SET
            title         = EXCLUDED.title,
            category      = EXCLUDED.category,
            icon          = EXCLUDED.icon,
            notes_html    = EXCLUDED.notes_html,
            display_order = EXCLUDED.display_order,
            is_active     = true,
            updated_at    = now();

        IF jsonb_typeof(p_payload->'questions') = 'array' THEN
            UPDATE quizlab_private.questions SET is_active = false WHERE pack_slug = v_slug;
            INSERT INTO quizlab_private.progress (pack_slug, draft_idx, draft_answers, updated_at)
            VALUES (v_slug, 0, NULL, now())
            ON CONFLICT (pack_slug) DO UPDATE SET draft_idx = 0, draft_answers = NULL, updated_at = now();

            FOR v_q IN SELECT * FROM jsonb_array_elements(p_payload->'questions')
            LOOP
                v_idx := v_idx + 1;
                INSERT INTO quizlab_private.questions (
                    pack_slug, question, options, answer, explanation, display_order, is_active
                )
                VALUES (
                    v_slug,
                    COALESCE(v_q->>'question', ''),
                    COALESCE(v_q->'options', '[]'::jsonb),
                    COALESCE((v_q->>'answer')::int, 0),
                    COALESCE(v_q->>'explanation', ''),
                    v_idx,
                    true
                );
            END LOOP;
        END IF;

        RETURN jsonb_build_object('ok', true, 'slug', v_slug, 'imported_questions', v_idx);
    END IF;

    -- 2. NONAKTIFKAN PAKET BESERTA SOALNYA
    IF v_op = 'delete_pack' THEN
        v_slug := lower(trim(COALESCE(p_payload->>'slug', '')));
        UPDATE quizlab_private.packs SET is_active = false, updated_at = now() WHERE slug = v_slug;
        UPDATE quizlab_private.questions SET is_active = false WHERE pack_slug = v_slug;
        RETURN jsonb_build_object('ok', true);
    END IF;

    -- 3. TAMBAH / EDIT SATU SOAL
    IF v_op = 'save_question' THEN
        v_slug := lower(trim(COALESCE(p_payload->>'pack_slug', '')));
        IF (p_payload ? 'id') AND COALESCE(p_payload->>'id', '') ~ '^[0-9]+$' THEN
            UPDATE quizlab_private.questions
            SET question      = COALESCE(p_payload->>'question', question),
                options       = COALESCE(p_payload->'options', options),
                answer        = COALESCE((p_payload->>'answer')::int, answer),
                explanation   = COALESCE(p_payload->>'explanation', explanation),
                display_order = COALESCE((p_payload->>'display_order')::int, display_order),
                is_active     = true
            WHERE id = (p_payload->>'id')::bigint;
        ELSE
            SELECT COALESCE(max(display_order), 0) + 1 INTO v_ord
            FROM quizlab_private.questions
            WHERE pack_slug = v_slug AND is_active = true;

            INSERT INTO quizlab_private.questions (
                pack_slug, question, options, answer, explanation, display_order, is_active
            )
            VALUES (
                v_slug,
                COALESCE(p_payload->>'question', ''),
                COALESCE(p_payload->'options', '[]'::jsonb),
                COALESCE((p_payload->>'answer')::int, 0),
                COALESCE(p_payload->>'explanation', ''),
                v_ord,
                true
            );
        END IF;
        RETURN jsonb_build_object('ok', true);
    END IF;

    -- 4. NONAKTIFKAN SATU SOAL
    IF v_op = 'delete_question' THEN
        IF COALESCE(p_payload->>'id', '') ~ '^[0-9]+$' THEN
            UPDATE quizlab_private.questions SET is_active = false WHERE id = (p_payload->>'id')::bigint;
        END IF;
        RETURN jsonb_build_object('ok', true);
    END IF;

    RETURN jsonb_build_object('ok', false, 'error', 'Operasi mutasi tidak dikenali.');
END;
$$;

REVOKE ALL ON FUNCTION public.quizlab_mutate(text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quizlab_mutate(text, text, jsonb) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
