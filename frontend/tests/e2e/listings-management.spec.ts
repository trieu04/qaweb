import { createElement } from "react";
import userEvent from "@testing-library/user-event";
import { MyListingsPage } from "@/pages/MyListingsPage";
import { renderWithRouter, screen, waitFor } from "../render";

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

describe("listings management journey", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.restoreAllMocks();
  });

  it("completes the member creation journey and refreshes the saved list", async () => {
    const user = userEvent.setup();
    let listLoads = 0;

    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/my/listings") && method === "GET") {
        listLoads += 1;

        return mockJsonResponse({
          items: listLoads === 1
            ? []
            : [
                {
                  id: "listing-401",
                  title: "Nhà giả kim",
                  selectedCoverImageUrl: "https://images.example.com/nha-gia-kim.jpg",
                  visibilityLabel: "public",
                  availabilityStatus: "active",
                  updatedAt: "2026-04-15T10:45:00.000Z",
                },
              ],
        });
      }

      if (url.endsWith("/api/listings/suggestions") && method === "POST") {
        return mockJsonResponse({
          title: "Nhà giả kim",
          items: [
            {
              id: "suggestion-11",
              coverImageUrl: "https://images.example.com/nha-gia-kim.jpg",
              author: "Paulo Coelho",
              genre: "Văn học",
              confidenceLabel: "high",
              sourceTitle: "Nhà giả kim",
            },
          ],
        });
      }

      if (url.endsWith("/api/my/listings") && method === "POST") {
        return mockJsonResponse({
          id: "listing-401",
          title: "Nhà giả kim",
          selectedCoverImageUrl: "https://images.example.com/nha-gia-kim.jpg",
          visibilityLabel: "public",
          availabilityStatus: "active",
          updatedAt: "2026-04-15T10:45:00.000Z",
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    renderWithRouter(createElement(MyListingsPage), { route: "/my/listings" });

    await user.type(await screen.findByPlaceholderText("Ví dụ: Dune hoặc Nhà giả kim"), "Nhà giả kim");
    await user.click(screen.getByRole("button", { name: "Lấy gợi ý bìa" }));
    await user.click(await screen.findByRole("button", { name: /Nhà giả kim/i }));
    await user.click(screen.getByLabelText(/Mình đã xem yêu cầu ảnh thật/i));
    await user.click(screen.getByRole("button", { name: "Lưu tin vào khu vực sách đã đăng" }));

    await waitFor(() => expect(screen.getByText("Đã lưu tin mới và làm mới danh sách của bạn.")).toBeInTheDocument());
    expect(await screen.findByText("Nhà giả kim")).toBeInTheDocument();
    expect(screen.getByText("Công khai")).toBeInTheDocument();
  });

  it("keeps the journey usable when no cover suggestion is returned and create falls back to the current session", async () => {
    const user = userEvent.setup();

    window.innerWidth = 390;
    window.dispatchEvent(new Event("resize"));

    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/my/listings") && method === "GET") {
        return mockJsonResponse({ items: [] });
      }

      if (url.endsWith("/api/listings/suggestions") && method === "POST") {
        return mockJsonResponse({
          title: "Sách cần rà soát",
          items: [],
        });
      }

      if (url.endsWith("/api/my/listings") && method === "POST") {
        return mockJsonResponse(
          {
            error: {
              code: "NOT_IMPLEMENTED",
              message: "Chức năng đăng sách trao đổi đang được hoàn thiện.",
              details: {},
            },
          },
          501
        );
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    renderWithRouter(createElement(MyListingsPage), { route: "/my/listings" });

    await user.type(await screen.findByPlaceholderText("Ví dụ: Dune hoặc Nhà giả kim"), "Sách cần rà soát");
    await user.click(screen.getByRole("button", { name: "Lấy gợi ý bìa" }));

    expect(await screen.findByText(/Chưa tìm thấy ảnh bìa phù hợp/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Tiếp tục không dùng ảnh bìa gợi ý/i }));
    await user.click(screen.getByRole("button", { name: /Gắn nhãn 18\+/i }));
    await user.click(screen.getByLabelText(/Mình đã xem yêu cầu ảnh thật/i));
    await user.click(screen.getByRole("button", { name: "Lưu tin vào khu vực sách đã đăng" }));

    await waitFor(() => expect(screen.getByText(/API tạo tin vẫn đang hoàn thiện/i)).toBeInTheDocument());
    expect(await screen.findByText("Sách cần rà soát")).toBeInTheDocument();
    expect(screen.getByText("Lưu tạm trong phiên")).toBeInTheDocument();
    expect(screen.getByText("Email xác minh")).toBeInTheDocument();
    expect(screen.getByText("18+")).toBeInTheDocument();
  });
});
