import userEvent from "@testing-library/user-event";
import { MyListingsPage } from "@/pages/MyListingsPage";
import { renderWithRouter, screen, waitFor } from "./render";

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

describe("listings management", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.restoreAllMocks();
  });

  it("renders the empty listings state with the title-first create shell", async () => {
    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/my/listings") && method === "GET") {
        return mockJsonResponse({ items: [] });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    renderWithRouter(<MyListingsPage />, { route: "/my/listings" });

    expect(await screen.findByText("Chưa có sách nào trong khu vực đã đăng")).toBeInTheDocument();
    expect(screen.getByText("Nhập tiêu đề trước, hoàn thiện tin nhanh sau đó")).toBeInTheDocument();
    expect(screen.getByText("Tín hiệu uy tín hiển thị cùng tin sách")).toBeInTheDocument();
  });

  it("renders a populated listing state with status and visibility signals", async () => {
    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/my/listings") && method === "GET") {
        return mockJsonResponse({
          items: [
            {
              id: "listing-201",
              title: "Project Hail Mary",
              selectedCoverImageUrl: "https://images.example.com/hail-mary.jpg",
              visibilityLabel: "public",
              availabilityStatus: "active",
              updatedAt: "2026-04-12T08:05:00.000Z",
            },
          ],
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    renderWithRouter(<MyListingsPage />, { route: "/my/listings" });

    expect(await screen.findByText("Project Hail Mary")).toBeInTheDocument();
    expect(screen.getAllByText("Đang hiển thị").length).toBeGreaterThan(0);
    expect(screen.getByText("Công khai")).toBeInTheDocument();
  });

  it("supports the title-first flow with cover suggestion selection, 18+ labeling, and saved-list refresh", async () => {
    const user = userEvent.setup();
    let listLoads = 0;
    let capturedVisibilityLabel = "";
    let capturedSuggestionId = "";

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
                  id: "listing-301",
                  title: "Dune",
                  selectedCoverImageUrl: "https://images.example.com/dune.jpg",
                  visibilityLabel: "restricted_18_plus",
                  availabilityStatus: "active",
                  updatedAt: "2026-04-15T11:00:00.000Z",
                },
              ],
        });
      }

      if (url.endsWith("/api/listings/suggestions") && method === "POST") {
        return mockJsonResponse({
          title: "Dune",
          items: [
            {
              id: "suggestion-1",
              coverImageUrl: "https://images.example.com/dune.jpg",
              author: "Frank Herbert",
              genre: "Sci-Fi",
              confidenceLabel: "high",
              sourceTitle: "Dune",
            },
          ],
        });
      }

      if (url.endsWith("/api/my/listings") && method === "POST") {
        const payload = JSON.parse(String(init?.body ?? "{}")) as { visibilityLabel?: string; selectedSuggestionId?: string };
        capturedVisibilityLabel = payload.visibilityLabel ?? "";
        capturedSuggestionId = payload.selectedSuggestionId ?? "";

        return mockJsonResponse({
          id: "listing-301",
          title: "Dune",
          selectedCoverImageUrl: "https://images.example.com/dune.jpg",
          visibilityLabel: "restricted_18_plus",
          availabilityStatus: "active",
          updatedAt: "2026-04-15T11:00:00.000Z",
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    renderWithRouter(<MyListingsPage />, { route: "/my/listings" });

    await screen.findByText("Chưa có sách nào trong khu vực đã đăng");

    await user.type(screen.getByPlaceholderText("Ví dụ: Dune hoặc Nhà giả kim"), "Dune");
    await user.click(screen.getByRole("button", { name: "Lấy gợi ý bìa" }));

    const suggestionButton = await screen.findByRole("button", { name: /Dune/ });
    await user.click(suggestionButton);
    await user.click(screen.getByRole("button", { name: /Gắn nhãn 18\+/i }));
    await user.click(screen.getByLabelText(/Mình đã xem yêu cầu ảnh thật/i));

    expect(screen.getByLabelText("Tác giả")).toHaveValue("Frank Herbert");
    expect(screen.getByLabelText("Thể loại")).toHaveValue("Sci-Fi");

    await user.click(screen.getByRole("button", { name: "Lưu tin vào khu vực sách đã đăng" }));

    await waitFor(() => expect(screen.getByText("Đã lưu tin mới và làm mới danh sách của bạn.")).toBeInTheDocument());
    expect(await screen.findByText("Dune")).toBeInTheDocument();
    expect(screen.getByText("18+")).toBeInTheDocument();
    expect(capturedVisibilityLabel).toBe("restricted_18_plus");
    expect(capturedSuggestionId).toBe("suggestion-1");
  });
});
