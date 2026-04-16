import { ExchangeDetailView } from "@/features/exchange/ExchangeDetailView";
import { ReviewsFeed, type EnrichedReview } from "@/features/reviews/ReviewsFeed";
import { listings } from "@/fixtures/listings";
import { reviews } from "@/fixtures/reviews";
import { users } from "@/fixtures/users";
import { ModerationQueuePage } from "@/pages/ModerationQueuePage";
import { clearStoredPublicComments } from "@/lib/publicCommentSession";
import userEvent from "@testing-library/user-event";
import { act, renderWithRouter, screen, waitFor } from "../render";

function mockJsonResponse(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json",
      },
    })
  );
}

function getRequestUrl(input: string | URL | Request) {
  if (typeof input === "string") {
    return input;
  }

  if (input instanceof URL) {
    return input.toString();
  }

  return input.url;
}

function buildReviewFeedItems(): EnrichedReview[] {
  return [
    {
      book: listings[0],
      review: reviews[0],
      reviewer: users[0],
    },
  ];
}

describe("public comment moderation journeys", () => {
  const fetchMock = vi.fn<typeof fetch>();
  let now = new Date("2026-04-15T09:00:00.000Z").getTime();

  beforeEach(() => {
    now = new Date("2026-04-15T09:00:00.000Z").getTime();
    vi.spyOn(Date, "now").mockImplementation(() => now);
    vi.stubGlobal("fetch", fetchMock);
    clearStoredPublicComments();
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.restoreAllMocks();
  });

  it("keeps a risky reviews-feed comment pending until a moderator approves it within 30 seconds", async () => {
    const user = userEvent.setup();
    let approveCalled = false;

    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/public-comments") && method === "POST") {
        return mockJsonResponse({
          id: "comment-risky-review",
          visibilityStatus: "pending_review",
          message: "Bình luận của bạn đang chờ duyệt.",
        });
      }

      if (url.includes("/api/moderation/comments?status=pending_review") && method === "GET") {
        return mockJsonResponse({
          items: [
            {
              id: "comment-risky-review",
              surfaceType: "public_feed",
              surfaceId: "reviews-feed",
              surfaceLabel: "Bảng tin Góc độc giả",
              body: "Cho mình xin số điện thoại để hẹn giao sách nhé.",
              visibilityStatus: "pending_review",
              riskSource: "multiple",
              submittedAt: "2026-04-15T09:00:00.000Z",
              updatedAt: "2026-04-15T09:00:00.000Z",
              author: {
                id: "user-1",
                displayName: "Quỳnh Anh",
                avatarUrl: "https://example.com/avatar.jpg",
                locationLabel: "Thành phố Hồ Chí Minh",
              },
              latestDecision: null,
            },
          ],
        });
      }

      if (url.endsWith("/api/moderation/comments/comment-risky-review/approve") && method === "POST") {
        approveCalled = true;

        return mockJsonResponse({
          id: "comment-risky-review",
          visibilityStatus: "published",
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    const initialRender = renderWithRouter(
      <ReviewsFeed items={buildReviewFeedItems()} onCreateReview={vi.fn()} onToggleLike={vi.fn()} trendingBooks={listings.slice(0, 2)} />,
      { route: "/reviews" }
    );

    await user.type(screen.getByLabelText("Nội dung bình luận"), "Cho mình xin số điện thoại để hẹn giao sách nhé.");
    await user.click(screen.getByRole("button", { name: "Gửi bình luận cho bảng tin" }));

    await waitFor(() => expect(screen.getAllByText("Bình luận của bạn đang chờ duyệt.").length).toBeGreaterThan(0));

    initialRender.unmount();

    const queueRender = renderWithRouter(<ModerationQueuePage />, { route: "/moderation/queue" });

    await waitFor(() => expect(screen.getAllByText("Bảng tin Góc độc giả").length).toBeGreaterThan(0));

    now += 22_000;

    await user.click(screen.getByRole("button", { name: "Duyệt hiển thị" }));

    await waitFor(() => expect(approveCalled).toBe(true));

    queueRender.unmount();

    const finalRender = renderWithRouter(
      <ReviewsFeed items={buildReviewFeedItems()} onCreateReview={vi.fn()} onToggleLike={vi.fn()} trendingBooks={listings.slice(0, 2)} />,
      { route: "/reviews" }
    );

    expect(await screen.findByText("Cho mình xin số điện thoại để hẹn giao sách nhé.")).toBeInTheDocument();
    finalRender.unmount();
  });

  it("keeps exchange-surface handoff guidance visible and records an over-target hide decision on mobile", async () => {
    const user = userEvent.setup();
    let hideCalled = false;

    window.innerWidth = 390;
    window.dispatchEvent(new Event("resize"));

    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/public-comments") && method === "POST") {
        return mockJsonResponse({
          id: "comment-risky-listing",
          visibilityStatus: "pending_review",
          message: "Bình luận của bạn đang chờ duyệt.",
        });
      }

      if (url.includes("/api/moderation/comments?status=pending_review") && method === "GET") {
        return mockJsonResponse({
          items: [
            {
              id: "comment-risky-listing",
              surfaceType: "listing",
              surfaceId: "listing-1",
              surfaceLabel: "Trao đổi quanh Nhà giả kim",
              body: "Cho mình địa chỉ riêng và số điện thoại để giao sách luôn nhé.",
              visibilityStatus: "pending_review",
              riskSource: "multiple",
              submittedAt: "2026-04-15T09:00:00.000Z",
              updatedAt: "2026-04-15T09:00:00.000Z",
              author: {
                id: "user-1",
                displayName: "Quỳnh Anh",
                avatarUrl: "https://example.com/avatar.jpg",
                locationLabel: "Thành phố Hồ Chí Minh",
              },
              latestDecision: null,
            },
          ],
        });
      }

      if (url.endsWith("/api/moderation/comments/comment-risky-listing/hide") && method === "POST") {
        hideCalled = true;

        return mockJsonResponse({
          id: "comment-risky-listing",
          visibilityStatus: "hidden",
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    const exchangeRender = renderWithRouter(
      <ExchangeDetailView
        comments={[]}
        listing={listings[0]}
        offeredBooks={listings.slice(1, 3)}
        onSubmitRequest={async () => undefined}
        owner={users[1]}
      />,
      { route: "/exchange/listing-1" }
    );

    expect(screen.getByText("Nhắc nhanh về handoff an toàn")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Nội dung bình luận"), "Cho mình địa chỉ riêng và số điện thoại để giao sách luôn nhé.");
    await user.click(screen.getByRole("button", { name: "Gửi bình luận cho trang sách này" }));

    await waitFor(() => expect(screen.getAllByText("Bình luận của bạn đang chờ duyệt.").length).toBeGreaterThan(0));

    exchangeRender.unmount();

    const queueRender = renderWithRouter(<ModerationQueuePage />, { route: "/moderation/queue" });

    await waitFor(() => expect(screen.getAllByText("Trao đổi quanh Nhà giả kim").length).toBeGreaterThan(0));

    now += 35_000;

    await user.selectOptions(screen.getByLabelText("Lý do ẩn"), "UNSAFE_HANDOFF");
    await user.type(screen.getByLabelText("Ghi chú cho log nội bộ"), "Yêu cầu chia sẻ thông tin liên hệ riêng trong bình luận mở.");
    await user.click(screen.getByRole("button", { name: "Ẩn khỏi bề mặt công khai" }));

    await waitFor(() => expect(hideCalled).toBe(true));

    queueRender.unmount();

    const finalRender = renderWithRouter(
      <ExchangeDetailView
        comments={[]}
        listing={listings[0]}
        offeredBooks={listings.slice(1, 3)}
        onSubmitRequest={async () => undefined}
        owner={users[1]}
      />,
      { route: "/exchange/listing-1" }
    );

    expect(await screen.findByText("Đã ẩn")).toBeInTheDocument();
    finalRender.unmount();
  });
});
