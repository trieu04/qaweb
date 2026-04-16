import type { CommentScreeningResult, ScreeningSignal } from "./types.js";

type AiScreeningAdapter = {
  analyzeComment(input: { body: string }): CommentScreeningResult;
};

const reviewPatterns: Array<{ label: string; patterns: string[] }> = [
  {
    label: "harassment_risk",
    patterns: ["đồ ", "do ", "cút", "cut", "biến đi", "bien di"],
  },
  {
    label: "off_platform_contact_risk",
    patterns: ["zalo", "telegram", "số điện thoại", "so dien thoai", "call me", "nhắn riêng"],
  },
  {
    label: "unsafe_exchange_risk",
    patterns: ["gửi ship", "gui ship", "cod", "chuyển khoản trước", "chuyen khoan truoc"],
  },
];

function normalizeText(value: string) {
  return value.trim().toLocaleLowerCase("vi-VN");
}

function collectSignals(body: string): ScreeningSignal[] {
  const normalizedBody = normalizeText(body);
  const signals: ScreeningSignal[] = [];

  for (const group of reviewPatterns) {
    for (const pattern of group.patterns) {
      if (normalizedBody.includes(pattern)) {
        signals.push({
          source: "ai_screening",
          label: group.label,
          matchedText: pattern,
        });
        break;
      }
    }
  }

  return signals;
}

class HeuristicAiScreeningAdapter implements AiScreeningAdapter {
  analyzeComment(input: { body: string }): CommentScreeningResult {
    const signals = collectSignals(input.body);

    if (signals.length === 0) {
      return {
        category: "safe",
        riskSource: "none",
        signals,
      };
    }

    return {
      category: "review",
      riskSource: "ai_screening",
      signals,
    };
  }
}

const defaultAiScreeningAdapter: AiScreeningAdapter = new HeuristicAiScreeningAdapter();

export function screenCommentWithAi(body: string, adapter: AiScreeningAdapter = defaultAiScreeningAdapter) {
  return adapter.analyzeComment({ body });
}

export type { AiScreeningAdapter };
