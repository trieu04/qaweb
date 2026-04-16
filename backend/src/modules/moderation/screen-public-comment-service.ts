import { screenCommentWithAi } from "./ai-screening-service.js";
import { screenCommentKeywords } from "./keyword-screening-service.js";

import type { CommentScreeningResult } from "./types.js";

export function screenPublicComment(body: string): CommentScreeningResult {
  const keywordResult = screenCommentKeywords(body);
  const aiResult = screenCommentWithAi(body);
  const signals = [...keywordResult.signals, ...aiResult.signals];

  if (signals.length === 0) {
    return {
      category: "safe",
      riskSource: "none",
      signals,
    };
  }

  return {
    category: "review",
    riskSource:
      keywordResult.signals.length > 0 && aiResult.signals.length > 0
        ? "multiple"
        : keywordResult.signals.length > 0
          ? "keyword_rule"
          : "ai_screening",
    signals,
  };
}
