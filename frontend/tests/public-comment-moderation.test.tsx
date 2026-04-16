import { CommentStatusNotice } from "@/components/shared/CommentStatusNotice";
import { PublicCommentForm } from "@/components/shared/PublicCommentForm";
import { ModerationQueueView } from "@/features/moderation";
import { clearStoredPublicComments } from "@/lib/publicCommentSession";
import type { ModerationQueueItem, ModerationQueueState } from "@/lib/types";
import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "./render";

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

describe("public comment moderation components", () => {
  const fetchMock = vi.fn<typeof fetch>();

  const queueItem: ModerationQueueItem = {
    id: "comment-901",
    surfaceType: "listing",
    surfaceId: "listing-1",
    surfaceLabel: "Trao đổi quanh Nhà giả kim",
    body: "Cho mình xin số điện thoại để hẹn giao sách tối nay nhé.",
    visibilityStatus: "pending_review",
    riskSource: "multiple",
    submittedAt: "2026-04-15T08:00:00.000Z",
    updatedAt: "2026-04-15T08:00:00.000Z",
    author: {
      id: "user-2",
      displayName: "Clara Thorne",
      avatarUrl: "https://example.com/avatar.jpg",
      locationLabel: "Hồ Chí Minh",
    },
    latestDecision: null,
  };

  const readyQueueState: ModerationQueueState = {
    items: [queueItem],
    filter: "pending_review",
    status: "ready",
    errorMessage: null,
  };

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    clearStoredPublicComments();
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.restoreAllMocks();
  });

  it("renders comment status banners with status-specific copy", () => {
    render(
      <div>
        <CommentStatusNotice status="pending_review" title="Trạng thái chờ duyệt" updatedAt="2026-04-15T08:00:00.000Z" />
        <CommentStatusNotice status="restored" />
      </div>
    );

    expect(screen.getByText("Trạng thái chờ duyệt")).toBeInTheDocument();
    expect(screen.getByText("Đang chờ duyệt")).toBeInTheDocument();
    expect(screen.getByText("Đã khôi phục")).toBeInTheDocument();
  });

  it("shows safe-handoff guidance and pending feedback in the reusable public comment form", async () => {
    const user = userEvent.setup();

    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/public-comments") && method === "POST") {
        return mockJsonResponse({
          id: "comment-902",
          visibilityStatus: "pending_review",
          message: "Bình luận của bạn đang chờ duyệt.",
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    render(
      <PublicCommentForm
        guidanceMode="auto"
        surfaceId="reviews-feed"
        surfaceLabel="Bảng tin Góc độc giả"
        surfaceType="public_feed"
      />
    );

    await user.type(screen.getByLabelText("Nội dung bình luận"), "Cho mình xin số điện thoại để hẹn giao sách nhé.");

    expect(screen.getByText("Nhắc nhanh về handoff an toàn")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Gửi bình luận công khai" }));

    await waitFor(() => expect(screen.getByText("Bình luận của bạn đang chờ duyệt.")).toBeInTheDocument());
    expect(screen.getByText("Trạng thái bình luận vừa gửi")).toBeInTheDocument();
  });

  it("renders the empty moderation queue state", () => {
    render(
      <ModerationQueueView
        hideReasonCode="ABUSIVE_LANGUAGE"
        hideReasonDetail=""
        onApproveSelectedItem={vi.fn()}
        onBrowseReviews={vi.fn()}
        onChangeFilter={vi.fn()}
        onChangeHideReasonCode={vi.fn()}
        onChangeHideReasonDetail={vi.fn()}
        onHideSelectedItem={vi.fn()}
        onRestoreSelectedItem={vi.fn()}
        onRetryLoad={vi.fn()}
        onSelectItem={vi.fn()}
        queueState={{ items: [], filter: "pending_review", status: "ready", errorMessage: null }}
        reviewElapsedMs={0}
        reviewTargetMs={30_000}
        selectedItem={null}
        selectedItemId={null}
      />
    );

    expect(screen.getByText("Chưa có mục kiểm duyệt phù hợp")).toBeInTheDocument();
  });

  it("renders a selected queue item with safe-handoff and moderator controls", () => {
    render(
      <ModerationQueueView
        hideReasonCode="UNSAFE_HANDOFF"
        hideReasonDetail="Yêu cầu chia sẻ số điện thoại trong bình luận mở."
        onApproveSelectedItem={vi.fn()}
        onBrowseReviews={vi.fn()}
        onChangeFilter={vi.fn()}
        onChangeHideReasonCode={vi.fn()}
        onChangeHideReasonDetail={vi.fn()}
        onHideSelectedItem={vi.fn()}
        onRestoreSelectedItem={vi.fn()}
        onRetryLoad={vi.fn()}
        onSelectItem={vi.fn()}
        queueState={readyQueueState}
        reviewElapsedMs={12_000}
        reviewTargetMs={30_000}
        selectedItem={queueItem}
        selectedItemId={queueItem.id}
      />
    );

    expect(screen.getAllByText("Cho mình xin số điện thoại để hẹn giao sách tối nay nhé.").length).toBeGreaterThan(0);
    expect(screen.getByText("Nhắc nhanh về handoff an toàn")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Duyệt hiển thị" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ẩn khỏi bề mặt công khai" })).toBeInTheDocument();
  });

  it("shows moderation timing summaries for over-target completion", () => {
    render(
      <ModerationQueueView
        hideReasonCode="UNSAFE_HANDOFF"
        hideReasonDetail=""
        lastCompletionMetric={{ completedWithinTarget: false, decision: "hide", durationMs: 35_000 }}
        onApproveSelectedItem={vi.fn()}
        onBrowseReviews={vi.fn()}
        onChangeFilter={vi.fn()}
        onChangeHideReasonCode={vi.fn()}
        onChangeHideReasonDetail={vi.fn()}
        onHideSelectedItem={vi.fn()}
        onRestoreSelectedItem={vi.fn()}
        onRetryLoad={vi.fn()}
        onSelectItem={vi.fn()}
        queueState={readyQueueState}
        reviewElapsedMs={35_000}
        reviewTargetMs={30_000}
        selectedItem={queueItem}
        selectedItemId={queueItem.id}
      />
    );

    expect(screen.getByText(/Vượt mục tiêu/i)).toBeInTheDocument();
    expect(screen.getByText("Vượt mục tiêu · 35 giây")).toBeInTheDocument();
  });
});
