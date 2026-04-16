import type { CommentScreeningResult, ScreeningSignal } from "./types.js";

const keywordRules = [
  "spam",
  "lừa đảo",
  "lua dao",
  "ngu",
  "óc chó",
  "oc cho",
  "đần",
  "dan",
  "chết đi",
  "chet di",
  "idiot",
  "scam",
];

function normalizeText(value: string) {
  return value.trim().toLocaleLowerCase("vi-VN");
}

export function screenCommentKeywords(body: string): CommentScreeningResult {
  const normalizedBody = normalizeText(body);

  const signals: ScreeningSignal[] = keywordRules.flatMap((rule) =>
    normalizedBody.includes(rule)
      ? [
          {
            source: "keyword_rule",
            label: "keyword_match",
            matchedText: rule,
          },
        ]
      : []
  );

  if (signals.length === 0) {
    return {
      category: "safe",
      riskSource: "none",
      signals,
    };
  }

  return {
    category: "review",
    riskSource: "keyword_rule",
    signals,
  };
}
