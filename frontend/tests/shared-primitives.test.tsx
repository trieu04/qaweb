import { CommentStatusNotice } from "@/components/shared/CommentStatusNotice";
import { RestrictedContentState } from "@/components/shared/RestrictedContentState";
import { renderWithRouter, screen } from "./render";

describe("shared safety primitives", () => {
  it("renders the restricted content shell with Vietnamese-first copy", () => {
    renderWithRouter(<RestrictedContentState eligibilityStatus="underage" />);

    expect(screen.getByText("Nội dung này đang được giới hạn độ tuổi")).toBeInTheDocument();
    expect(screen.getByText("Tài khoản dưới 18 tuổi")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quay lại khu vực trao đổi" })).toBeInTheDocument();
  });

  it("renders moderation status copy for pending comments", () => {
    renderWithRouter(<CommentStatusNotice status="pending_review" updatedAt="2026-04-12T08:05:00.000Z" />);

    expect(screen.getByText("Đang chờ duyệt")).toBeInTheDocument();
    expect(screen.getByText(/đội ngũ kiểm duyệt/i)).toBeInTheDocument();
  });
});
