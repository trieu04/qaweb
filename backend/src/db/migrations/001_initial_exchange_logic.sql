CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  location_label TEXT,
  rating_average REAL NOT NULL DEFAULT 0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  completed_exchange_count INTEGER NOT NULL DEFAULT 0,
  trust_badges_json TEXT NOT NULL DEFAULT '[]',
  online_status TEXT NOT NULL DEFAULT 'offline',
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS book_listings (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  genre TEXT NOT NULL,
  condition TEXT NOT NULL,
  cover_image_url TEXT,
  description TEXT,
  owner_id TEXT NOT NULL REFERENCES user_profiles(id),
  owner_area_label TEXT,
  owner_latitude_approx REAL,
  owner_longitude_approx REAL,
  rating_snapshot REAL NOT NULL DEFAULT 0,
  availability_status TEXT NOT NULL DEFAULT 'available',
  reserved_by_request_id TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS discovery_location_preferences (
  member_id TEXT PRIMARY KEY REFERENCES user_profiles(id),
  source TEXT NOT NULL,
  area_label TEXT NOT NULL,
  latitude_approx REAL,
  longitude_approx REAL,
  captured_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS exchange_requests (
  id TEXT PRIMARY KEY,
  requester_id TEXT NOT NULL REFERENCES user_profiles(id),
  recipient_id TEXT NOT NULL REFERENCES user_profiles(id),
  requested_book_id TEXT NOT NULL REFERENCES book_listings(id),
  message TEXT,
  location_label TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  accepted_at TEXT,
  completed_at TEXT,
  idempotency_key TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS exchange_requests_pending_unique_idx
ON exchange_requests(requester_id, recipient_id, requested_book_id)
WHERE status = 'pending';

CREATE TABLE IF NOT EXISTS exchange_request_offered_books (
  request_id TEXT NOT NULL REFERENCES exchange_requests(id) ON DELETE CASCADE,
  book_id TEXT NOT NULL REFERENCES book_listings(id),
  created_at TEXT NOT NULL,
  PRIMARY KEY (request_id, book_id)
);

CREATE TABLE IF NOT EXISTS chat_threads (
  id TEXT PRIMARY KEY,
  exchange_request_id TEXT NOT NULL UNIQUE REFERENCES exchange_requests(id),
  participant_ids_json TEXT NOT NULL,
  context_label TEXT NOT NULL,
  unread_count_by_user_json TEXT NOT NULL DEFAULT '{}',
  last_message_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES user_profiles(id),
  body TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  delivery_state TEXT NOT NULL,
  client_message_key TEXT,
  UNIQUE(thread_id, sender_id, client_message_key)
);

CREATE TABLE IF NOT EXISTS review_entries (
  id TEXT PRIMARY KEY,
  reviewer_id TEXT NOT NULL REFERENCES user_profiles(id),
  book_id TEXT NOT NULL REFERENCES book_listings(id),
  rating INTEGER NOT NULL,
  headline TEXT,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  like_count INTEGER NOT NULL DEFAULT 0,
  comment_count INTEGER NOT NULL DEFAULT 0,
  UNIQUE(reviewer_id, book_id)
);

CREATE TABLE IF NOT EXISTS review_likes (
  review_id TEXT NOT NULL REFERENCES review_entries(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES user_profiles(id),
  created_at TEXT NOT NULL,
  PRIMARY KEY (review_id, user_id)
);

CREATE TABLE IF NOT EXISTS audit_events (
  id TEXT PRIMARY KEY,
  actor_id TEXT REFERENCES user_profiles(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS idempotency_records (
  actor_id TEXT NOT NULL REFERENCES user_profiles(id),
  route_key TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  response_status INTEGER NOT NULL,
  response_body_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  PRIMARY KEY (actor_id, route_key, idempotency_key)
);

CREATE TABLE IF NOT EXISTS rate_limit_buckets (
  subject_id TEXT NOT NULL REFERENCES user_profiles(id),
  limit_type TEXT NOT NULL,
  window_start TEXT NOT NULL,
  window_end TEXT NOT NULL,
  usage_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (subject_id, limit_type, window_start)
);
