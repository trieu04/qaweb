ALTER TABLE user_profiles ADD COLUMN birth_date TEXT;
ALTER TABLE user_profiles ADD COLUMN age_verification_state TEXT NOT NULL DEFAULT 'unverified';
ALTER TABLE user_profiles ADD COLUMN role TEXT NOT NULL DEFAULT 'member';

ALTER TABLE book_listings ADD COLUMN created_at TEXT NOT NULL DEFAULT '1970-01-01T00:00:00.000Z';
ALTER TABLE book_listings ADD COLUMN published_at TEXT;
ALTER TABLE book_listings ADD COLUMN posting_status TEXT NOT NULL DEFAULT 'active';
ALTER TABLE book_listings ADD COLUMN visibility_label TEXT NOT NULL DEFAULT 'public';
ALTER TABLE book_listings ADD COLUMN photo_image_urls_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE book_listings ADD COLUMN photo_guidance_shown_at TEXT;
ALTER TABLE book_listings ADD COLUMN source_suggestion_id TEXT;

CREATE TABLE IF NOT EXISTS book_cover_suggestions (
  id TEXT PRIMARY KEY,
  listing_draft_key TEXT NOT NULL,
  source_title TEXT NOT NULL,
  cover_image_url TEXT,
  subtitle TEXT,
  author TEXT,
  genre TEXT,
  confidence_label TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS book_cover_suggestions_draft_key_idx
ON book_cover_suggestions(listing_draft_key, created_at DESC);

CREATE INDEX IF NOT EXISTS book_cover_suggestions_source_title_idx
ON book_cover_suggestions(source_title, created_at DESC);

CREATE TABLE IF NOT EXISTS public_comments (
  id TEXT PRIMARY KEY,
  surface_type TEXT NOT NULL,
  surface_id TEXT NOT NULL,
  listing_id TEXT REFERENCES book_listings(id) ON DELETE SET NULL,
  author_id TEXT NOT NULL REFERENCES user_profiles(id),
  body TEXT NOT NULL,
  visibility_status TEXT NOT NULL,
  risk_source TEXT NOT NULL DEFAULT 'none',
  submitted_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS public_comments_surface_idx
ON public_comments(surface_type, surface_id, submitted_at DESC);

CREATE INDEX IF NOT EXISTS public_comments_visibility_idx
ON public_comments(visibility_status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS moderation_decisions (
  id TEXT PRIMARY KEY,
  comment_id TEXT NOT NULL REFERENCES public_comments(id) ON DELETE CASCADE,
  moderator_id TEXT NOT NULL REFERENCES user_profiles(id),
  decision TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  reason_detail TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS moderation_decisions_comment_idx
ON moderation_decisions(comment_id, created_at DESC);

CREATE TABLE IF NOT EXISTS age_visibility_policies (
  id TEXT PRIMARY KEY,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  restriction_label TEXT NOT NULL,
  policy_version TEXT NOT NULL,
  applied_at TEXT NOT NULL,
  UNIQUE(resource_type, resource_id)
);

CREATE INDEX IF NOT EXISTS book_listings_posting_status_idx
ON book_listings(posting_status, updated_at DESC);

CREATE INDEX IF NOT EXISTS book_listings_visibility_idx
ON book_listings(visibility_label, updated_at DESC);
