import { resetDatabase, getDatabase } from "../connection.js";

export function seedBookflowFixtureData() {
  resetDatabase();
  const db = getDatabase();
  const now = new Date().toISOString();

  const users = [
    ["user-1", "Quỳnh Anh", "https://i.pravatar.cc/160?img=32", "Thành phố Hồ Chí Minh", 4.9, 54, 18, '["verified-email","trusted-member"]', "online", "1996-06-18", "verified", "member"],
    ["user-2", "Clara Thorne", "https://i.pravatar.cc/160?img=12", "Hồ Chí Minh", 4.7, 31, 11, '["verified-email","verified-phone"]', "recently-active", "1992-08-02", "verified", "moderator"],
    ["user-3", "Sarah Chen", "https://i.pravatar.cc/160?img=44", "Đà Nẵng", 4.8, 42, 15, '["verified-phone","trusted-member"]', "offline", "2011-03-25", "verified", "member"],
    ["user-4", "Lucas Gray", "https://i.pravatar.cc/160?img=16", "Hà Nội", 4.6, 26, 9, '["verified-email"]', "recently-active", null, "unverified", "admin"],
  ] as const;

  for (const [id, name, avatarUrl, location, ratingAverage, ratingCount, completedExchangeCount, trustBadgesJson, onlineStatus, birthDate, ageVerificationState, role] of users) {
    db.prepare(
      `INSERT INTO user_profiles (
        id, display_name, avatar_url, location_label, rating_average, rating_count, completed_exchange_count, trust_badges_json, online_status, birth_date, age_verification_state, role, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(id, name, avatarUrl, location, ratingAverage, ratingCount, completedExchangeCount, trustBadgesJson, onlineStatus, birthDate, ageVerificationState, role);
  }

  const insertListing = db.prepare(
    `INSERT INTO book_listings (
      id, title, author, genre, condition, cover_image_url, description, owner_id,
      owner_area_label, owner_latitude_approx, owner_longitude_approx,
      rating_snapshot, availability_status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  insertListing.run("listing-1", "Nhà giả kim", "Paolo Coelho", "Fiction", "like-new", "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80", "Một bản in rất sạch, gáy đẹp, phù hợp cho người muốn bắt đầu lại hành trình đọc văn học truyền cảm hứng.", "user-2", "Hồ Chí Minh", 10.786, 106.687, 4.8, "available", now);
  insertListing.run("listing-2", "Project Hail Mary", "Andy Weir", "Sci-Fi & Fantasy", "good", "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80", "Sách còn chắc tay, có vài nếp gấp nhẹ ở bìa nhưng phần ruột sạch và rất dễ đọc.", "user-1", "Thành phố Hồ Chí Minh", 10.776, 106.701, 4.6, "pending", now);
  insertListing.run("listing-3", "The Name of the Rose", "Umberto Eco", "Mystery & Crime", "new", "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=800&q=80", "Bản mới, rất hợp cho ai thích không khí cổ điển và trinh thám đậm đặc biểu tượng học.", "user-3", "Đà Nẵng", 16.0544, 108.2022, 4.9, "available", now);
  insertListing.run("listing-4", "The Shadow of the Wind", "Carlos Ruiz Zafón", "Fiction", "like-new", "https://images.unsplash.com/photo-1511108690759-009324a90311?auto=format&fit=crop&w=800&q=80", "Bản bìa mềm rất đẹp, cảm giác đọc êm tay, thích hợp để đổi cùng sách văn học châu Âu.", "user-4", "Hà Nội", 21.0278, 105.8342, 4.7, "available", now);
  insertListing.run("listing-5", "Sapiens", "Yuval Noah Harari", "Non-Fiction", "good", "https://images.unsplash.com/photo-1605732021795-68ea025c3d37?auto=format&fit=crop&w=800&q=80", "Có bookmark và ghi chú nhẹ, vẫn rất phù hợp cho người muốn đọc nonfiction nền tảng.", "user-2", "Hồ Chí Minh", 10.786, 106.687, 4.8, "available", now);
  insertListing.run("listing-6", "Circe", "Madeline Miller", "Sci-Fi & Fantasy", "like-new", "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80", "Bản in dày dặn, mép sách sạch, phù hợp để trao đổi với các đầu sách fantasy đậm chất thần thoại.", "user-3", "Đà Nẵng", 16.0544, 108.2022, 4.5, "available", now);
  insertListing.run("owned-1", "Project Hail Mary", "Andy Weir", "Sci-Fi & Fantasy", "good", "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80", "Bản cá nhân của bạn để dùng khi gửi yêu cầu trao đổi.", "user-1", "Thành phố Hồ Chí Minh", 10.776, 106.701, 4.6, "available", now);
  insertListing.run("owned-2", "The Midnight Library", "Matt Haig", "Fiction", "like-new", "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80", "Sách cá nhân đang sẵn sàng để bạn đề xuất trao đổi.", "user-1", "Thành phố Hồ Chí Minh", 10.776, 106.701, 4.4, "available", now);
  insertListing.run("owned-3", "Sapiens", "Yuval Noah Harari", "Non-Fiction", "good", "https://images.unsplash.com/photo-1605732021795-68ea025c3d37?auto=format&fit=crop&w=800&q=80", "Một bản đọc cá nhân phù hợp để trao đổi.", "user-1", "Thành phố Hồ Chí Minh", 10.776, 106.701, 4.5, "available", now);
  insertListing.run("owned-4", "The Shadow of the Wind", "Carlos Ruiz Zafón", "Fiction", "like-new", "https://images.unsplash.com/photo-1511108690759-009324a90311?auto=format&fit=crop&w=800&q=80", "Bản bọc plastic thuộc bộ sưu tập cá nhân của bạn.", "user-1", "Thành phố Hồ Chí Minh", 10.776, 106.701, 4.7, "available", now);

  const listingSafetyProfiles = [
    ["listing-1", "active", "public", now, now, JSON.stringify([]), null],
    ["listing-2", "active", "public", now, now, JSON.stringify([]), null],
    ["listing-3", "active", "public", now, now, JSON.stringify([]), null],
    ["listing-4", "active", "public", now, now, JSON.stringify([]), null],
    ["listing-5", "active", "public", now, now, JSON.stringify([]), null],
    ["listing-6", "active", "restricted_18_plus", now, now, JSON.stringify(["https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80"]), now],
    ["owned-1", "active", "public", now, now, JSON.stringify([]), null],
    ["owned-2", "active", "public", now, now, JSON.stringify([]), null],
    ["owned-3", "active", "public", now, now, JSON.stringify([]), null],
    ["owned-4", "active", "public", now, now, JSON.stringify([]), null],
  ] as const;

  const updateListingSafetyProfile = db.prepare(
    `UPDATE book_listings
     SET posting_status = ?, visibility_label = ?, created_at = ?, published_at = ?, photo_image_urls_json = ?, photo_guidance_shown_at = ?
     WHERE id = ?`
  );

  for (const [listingId, postingStatus, visibilityLabel, createdAt, publishedAt, photoImageUrlsJson, photoGuidanceShownAt] of listingSafetyProfiles) {
    updateListingSafetyProfile.run(postingStatus, visibilityLabel, createdAt, publishedAt, photoImageUrlsJson, photoGuidanceShownAt, listingId);
  }

  db.prepare(
    `INSERT INTO age_visibility_policies (
      id, resource_type, resource_id, restriction_label, policy_version, applied_at
    ) VALUES (?, ?, ?, ?, ?, ?)`
  ).run("policy-listing-6", "listing", "listing-6", "restricted_18_plus", "2026-04-14", now);

  const insertSuggestion = db.prepare(
    `INSERT INTO book_cover_suggestions (
      id, listing_draft_key, source_title, cover_image_url, subtitle, author, genre, confidence_label, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertSuggestion.run("suggestion-seed-1", "draft-owned-1", "Project Hail Mary", "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80", "A Novel", "Andy Weir", "Sci-Fi & Fantasy", "high", now);
  insertSuggestion.run("suggestion-seed-2", "draft-owned-2", "The Midnight Library", "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80", null, "Matt Haig", "Fiction", "medium", now);

  db.prepare(`UPDATE book_listings SET reserved_by_request_id = ? WHERE id = ?`).run("request-2", "listing-2");

  const insertRequest = db.prepare(
    `INSERT INTO exchange_requests (
      id, requester_id, recipient_id, requested_book_id, message, location_label,
      status, created_at, updated_at, expires_at, accepted_at, completed_at, idempotency_key
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  insertRequest.run("request-1", "user-2", "user-1", "listing-2", "Mình rất muốn đổi Nhà giả kim lấy Project Hail Mary nếu bạn thấy ổn.", "Hồ Chí Minh · 2 giờ trước", "pending", "2026-04-07T09:00:00.000Z", "2026-04-07T09:00:00.000Z", "2026-04-14T09:00:00.000Z", null, null, "seed-request-1");
  insertRequest.run("request-2", "user-2", "user-1", "listing-2", null, "ID: #BF88291", "accepted", "2026-04-03T09:00:00.000Z", "2026-04-04T09:00:00.000Z", "2026-04-10T09:00:00.000Z", "2026-04-04T09:00:00.000Z", null, "seed-request-2");
  insertRequest.run("request-3", "user-1", "user-4", "listing-3", null, "Bạn đã gửi yêu cầu", "pending", "2026-04-06T09:00:00.000Z", "2026-04-06T09:00:00.000Z", "2026-04-13T09:00:00.000Z", null, null, "seed-request-3");
  insertRequest.run("request-4", "user-4", "user-1", "listing-2", null, "Lời mời đã bị từ chối", "rejected", "2026-04-01T09:00:00.000Z", "2026-04-01T12:00:00.000Z", "2026-04-08T09:00:00.000Z", null, null, "seed-request-4");
  insertRequest.run("request-5", "user-3", "user-1", "listing-2", null, "Thư viện Tổng hợp Quận 1", "expired", "2026-03-26T09:00:00.000Z", "2026-03-29T09:00:00.000Z", "2026-04-02T09:00:00.000Z", null, null, "seed-request-5");
  insertRequest.run("request-6", "user-3", "user-1", "listing-2", null, "Nhà sách Hải An", "completed", "2026-03-20T08:30:00.000Z", "2026-03-25T15:30:00.000Z", "2026-03-27T08:30:00.000Z", "2026-03-22T08:30:00.000Z", "2026-03-25T15:30:00.000Z", "seed-request-6");
  insertRequest.run("request-7", "user-1", "user-2", "listing-5", null, "Yêu cầu đã bị từ chối", "rejected", "2026-03-27T10:00:00.000Z", "2026-03-28T11:30:00.000Z", "2026-04-03T10:00:00.000Z", null, null, "seed-request-7");

  const insertOfferedBook = db.prepare(`INSERT INTO exchange_request_offered_books (request_id, book_id, created_at) VALUES (?, ?, ?)`);
  insertOfferedBook.run("request-1", "listing-1", now);
  insertOfferedBook.run("request-2", "listing-1", now);
  insertOfferedBook.run("request-3", "listing-4", now);
  insertOfferedBook.run("request-4", "listing-6", now);
  insertOfferedBook.run("request-5", "listing-3", now);
  insertOfferedBook.run("request-6", "listing-6", now);
  insertOfferedBook.run("request-7", "listing-4", now);

  db.prepare(
    `INSERT INTO chat_threads (id, exchange_request_id, participant_ids_json, context_label, unread_count_by_user_json, last_message_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run("thread-1", "request-1", JSON.stringify(["user-1", "user-2"]), "Nhà giả kim đổi lấy Project Hail Mary", JSON.stringify({ "user-1": 2, "user-2": 0 }), "2026-04-08T05:30:00.000Z", now);
  db.prepare(
    `INSERT INTO chat_threads (id, exchange_request_id, participant_ids_json, context_label, unread_count_by_user_json, last_message_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run("thread-2", "request-3", JSON.stringify(["user-1", "user-4"]), "The Shadow of the Wind đổi lấy The Name of the Rose", JSON.stringify({ "user-1": 0, "user-4": 0 }), "2026-04-07T13:40:00.000Z", now);

  const insertMessage = db.prepare(
    `INSERT INTO chat_messages (id, thread_id, sender_id, body, sent_at, delivery_state, client_message_key)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  insertMessage.run("message-1", "thread-1", "user-2", "Chào bạn, mình muốn hỏi Project Hail Mary hiện còn chắc tay không? Có ghi chú hay gấp mép nhiều không?", "2026-04-08T05:20:00.000Z", "read", null);
  insertMessage.run("message-2", "thread-1", "user-1", "Sách còn rất ổn nhé, chỉ có vài vết xước nhẹ ở bìa thôi, bên trong không có ghi chú gì cả 😊", "2026-04-08T05:30:00.000Z", "sent", null);
  insertMessage.run("message-3", "thread-1", "user-2", "Perfect. Nếu tiện, mình muốn hẹn ở thư viện công cộng cuối tuần này nhé.", "2026-04-08T05:34:00.000Z", "read", null);
  insertMessage.run("message-4", "thread-2", "user-4", "Mình đang giữ The Name of the Rose và có thể gặp ở quán cà phê sáng rõ gần trung tâm vào chiều thứ bảy.", "2026-04-07T13:34:00.000Z", "read", null);
  insertMessage.run("message-5", "thread-2", "user-1", "Tuyệt vời, mình sẽ mang The Shadow of the Wind bản bọc plastic. Tối nay mình xác nhận lại điểm hẹn công cộng nhé.", "2026-04-07T13:40:00.000Z", "read", null);

  const insertReview = db.prepare(
    `INSERT INTO review_entries (id, reviewer_id, book_id, rating, headline, body, created_at, updated_at, like_count, comment_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertReview.run("review-1", "user-1", "listing-2", 5, "Một kiệt tác khoa học viễn tưởng", "Project Hail Mary giữ nhịp cực kỳ cuốn hút, nhân vật giàu năng lượng và cách triển khai khoa học vừa thông minh vừa giàu cảm xúc.", "2026-04-02T09:00:00.000Z", "2026-04-02T09:00:00.000Z", 24, 5);
  insertReview.run("review-2", "user-3", "listing-1", 4, "Bầu không khí huyền hoặc và rất khó quên", "Circe có giọng kể mềm nhưng rất sắc, khiến mình cảm nhận rõ sức mạnh, nỗi cô đơn và cách một nhân vật tự tái định nghĩa bản thân.", "2026-03-28T09:00:00.000Z", "2026-03-28T09:00:00.000Z", 18, 3);
  insertReview.run("review-3", "user-4", "listing-6", 5, "Một cuốn sách khiến mình dừng lại rất nhiều lần để suy nghĩ", "Sapiens không phải cuốn sách dễ đọc nhanh, nhưng cách tác giả kết nối lịch sử, niềm tin và cấu trúc xã hội khiến mình thấy cực kỳ đáng giá.", "2026-03-21T09:00:00.000Z", "2026-03-21T09:00:00.000Z", 30, 9);
  insertReview.run("review-4", "user-2", "listing-5", 5, "Nhịp kể ấm áp và chữa lành đúng lúc", "The Midnight Library cho mình cảm giác được lùi lại để nhìn đời sống từ một góc khác. Phù hợp với ai đang muốn đọc thứ gì đó dịu nhưng vẫn gợi suy nghĩ.", "2026-03-17T08:00:00.000Z", "2026-03-17T08:00:00.000Z", 22, 6);
  insertReview.run("review-5", "user-3", "listing-3", 3, "Ý tưởng hay nhưng nhịp đọc hơi chậm ở giữa sách", "Mình thích cách cuốn sách đặt ra câu hỏi về ký ức và lựa chọn, tuy nhiên phần giữa hơi dài. Dù vậy đoạn kết vẫn đủ mạnh để giữ cảm xúc lại.", "2026-03-10T14:30:00.000Z", "2026-03-10T14:30:00.000Z", 9, 2);

  const insertReviewLike = db.prepare(`INSERT INTO review_likes (review_id, user_id, created_at) VALUES (?, ?, ?)`);
  for (const [reviewId, userId] of [
    ["review-1", "user-2"], ["review-1", "user-3"], ["review-1", "user-4"],
    ["review-2", "user-1"], ["review-2", "user-2"],
    ["review-3", "user-1"], ["review-3", "user-2"],
  ] as const) {
    insertReviewLike.run(reviewId, userId, now);
  }

  const insertPublicComment = db.prepare(
    `INSERT INTO public_comments (
      id, surface_type, surface_id, listing_id, author_id, body, visibility_status, risk_source, submitted_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  insertPublicComment.run("comment-1", "listing", "listing-1", "listing-1", "user-3", "Cuốn này còn sẵn để trao đổi không?", "published", "none", now, now);
  insertPublicComment.run("comment-2", "listing", "listing-6", "listing-6", "user-1", "Mình muốn hỏi thêm về tình trạng sách trước khi trao đổi.", "pending_review", "keyword_rule", now, now);
  insertPublicComment.run("comment-3", "review", "review-1", null, "user-2", "Bình luận này đã được ẩn để kiểm duyệt nội dung công khai.", "hidden", "multiple", now, now);

  const insertModerationDecision = db.prepare(
    `INSERT INTO moderation_decisions (
      id, comment_id, moderator_id, decision, reason_code, reason_detail, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`
  );

  insertModerationDecision.run("decision-1", "comment-3", "user-4", "hide", "ABUSIVE_LANGUAGE", "Nội dung có dấu hiệu công kích cá nhân.", now);
}

export function ensureBookflowFixtureData() {
  const db = getDatabase();
  const row = db.prepare(`SELECT COUNT(*) AS total FROM user_profiles`).get() as { total: number };

  if (row.total === 0) {
    seedBookflowFixtureData();
  }
}
