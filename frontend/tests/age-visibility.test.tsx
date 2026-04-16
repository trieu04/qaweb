import { RestrictedContentState } from "@/components/shared/RestrictedContentState";
import { ExchangeListView } from "@/features/exchange/ExchangeListView";
import { AdultContentWarning } from "@/features/listings/AdultContentWarning";
import type { BookListing } from "@/lib/types";
import { render, renderWithRouter, screen } from "./render";

const restrictedListing: BookListing = {
  id: "listing-18",
  title: "Tựa sách 18+",
  author: "Tác giả A",
  genre: "Fiction",
  condition: "good",
  coverImageUrl: "https://images.example.com/restricted-book.jpg",
  description: "Một mô tả đã được kiểm duyệt độ tuổi.",
  ownerId: "user-2",
  ratingSnapshot: 4.7,
  availabilityStatus: "available",
  visibilityLabel: "restricted_18_plus",
};

describe("age visibility states", () => {
  it("renders the restricted-content state with eligibility context and hidden-content summary", () => {
    render(
      <RestrictedContentState
        description="Nội dung này chỉ hiển thị cho thành viên đủ 18 tuổi."
        eligibilityStatus="underage"
        hiddenContentSummary="Bookflow đang ẩn bìa, tiêu đề, mô tả, người đăng và bình luận công khai của tin này."
        title="Tin sách này đang bị giới hạn"
      />
    );

    expect(screen.getByText("Tin sách này đang bị giới hạn")).toBeInTheDocument();
    expect(screen.getByText("Tài khoản dưới 18 tuổi")).toBeInTheDocument();
    expect(screen.getByText(/Bookflow đang ẩn bìa, tiêu đề/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quay lại khu vực trao đổi" })).toBeInTheDocument();
  });

  it("renders the adult warning state for eligible viewers", () => {
    render(
      <AdultContentWarning
        description="Tài khoản của bạn đủ điều kiện nên Bookflow vẫn hiển thị chi tiết và bình luận công khai của tin sách này."
        title="Nội dung 18+ đang được hiển thị"
      />
    );

    expect(screen.getByText("Cảnh báo độ tuổi")).toBeInTheDocument();
    expect(screen.getByText("18+")).toBeInTheDocument();
    expect(screen.getByText("Tài khoản của bạn đủ điều kiện xem")).toBeInTheDocument();
  });

  it("renders adult-visible exchange results with a warning banner and per-card 18+ badge", () => {
    renderWithRouter(
      <ExchangeListView
        adultVisibleCount={1}
        availableCount={1}
        isLoading={false}
        items={[restrictedListing]}
        onBrowseExchange={vi.fn()}
        onBrowseHome={vi.fn()}
        onResetFilters={vi.fn()}
        previewState={null}
      />
    );

    expect(screen.getByText("Danh sách này có tin sách 18+")).toBeInTheDocument();
    expect(screen.getByText("Tựa sách 18+")).toBeInTheDocument();
    expect(screen.getAllByText("18+").length).toBeGreaterThan(1);
  });
});
