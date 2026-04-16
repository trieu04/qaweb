import { createHash } from "node:crypto";

import { insertBookCoverSuggestions, listBookCoverSuggestionsBySourceTitle } from "../../db/queries/listings-queries.js";

import type { BookCoverSuggestionRecord } from "./types.js";

const fallbackGenreRules = [
  { pattern: /hobbit|ring|wizard|dragon|fantasy|phù thủy|rồng/i, genre: "Fantasy" },
  { pattern: /space|mars|dune|galaxy|sci[- ]?fi|khoa học viễn tưởng/i, genre: "Sci-Fi" },
  { pattern: /history|lịch sử|sapiens|civilization/i, genre: "Lịch sử" },
  { pattern: /love|romance|tình yêu/i, genre: "Romance" },
  { pattern: /crime|murder|detective|trinh thám/i, genre: "Mystery & Crime" },
];

function normalizeTitle(title: string) {
  return title.trim().replace(/\s+/g, " ");
}

function buildTitleAnchorSuggestion(sourceTitle: string): BookCoverSuggestionRecord {
  const normalizedTitle = normalizeTitle(sourceTitle);
  const anchorHash = createHash("sha256").update(normalizedTitle.toLocaleLowerCase("vi")).digest("hex").slice(0, 12);
  const genre = fallbackGenreRules.find((rule) => rule.pattern.test(normalizedTitle))?.genre ?? "Chưa phân loại";
  const createdAt = new Date().toISOString();

  return {
    id: `suggestion-title-anchor-${anchorHash}`,
    listingDraftKey: `title-anchor-${anchorHash}`,
    sourceTitle: normalizedTitle,
    coverImageUrl: null,
    subtitle: "Gợi ý tham khảo từ tiêu đề đã nhập.",
    author: null,
    genre,
    confidenceLabel: "low",
    createdAt,
  };
}

export function generateCoverSuggestions(input: { title: string }) {
  const title = normalizeTitle(input.title);
  const cachedSuggestions = listBookCoverSuggestionsBySourceTitle(title);

  if (cachedSuggestions.length > 0) {
    return {
      title,
      items: cachedSuggestions,
    };
  }

  const fallbackSuggestion = buildTitleAnchorSuggestion(title);

  insertBookCoverSuggestions([fallbackSuggestion]);

  return {
    title,
    items: [fallbackSuggestion],
  };
}
