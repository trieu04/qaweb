import { Fragment, createElement } from "react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { ExchangeDetailPage } from "@/pages/ExchangeDetailPage";
import { render, screen, waitFor } from "../render";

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

function LocationProbe() {
  const location = useLocation();
  return createElement("div", { "data-testid": "current-path" }, location.pathname);
}

function renderExchangeDetailRoute(route: string) {
  return render(
    createElement(
      MemoryRouter,
      { initialEntries: [route] },
      createElement(
        Routes,
        null,
        createElement(Route, {
          path: "/exchange/:listingId",
          element: createElement(Fragment, null, createElement(ExchangeDetailPage), createElement(LocationProbe)),
        }),
        createElement(Route, {
          path: "/exchange/:listingId/restricted",
          element: createElement(Fragment, null, createElement(ExchangeDetailPage), createElement(LocationProbe)),
        })
      )
    )
  );
}

describe("age visibility journey", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    fetchMock.mockReset();
    vi.restoreAllMocks();
  });

  it("blocks an underage direct link and redirects to the restricted route without exposing listing content", async () => {
    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/listings/listing-18") && method === "GET") {
        return mockJsonResponse({
          restricted: true,
          reason: "AGE_RESTRICTED",
          message: "Nội dung này chỉ hiển thị cho thành viên đủ 18 tuổi.",
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    renderExchangeDetailRoute("/exchange/listing-18");

    expect(await screen.findByText("Tin sách này chỉ hiển thị cho thành viên đủ 18 tuổi")).toBeInTheDocument();
    expect(screen.getByText(/Bookflow đang ẩn hoàn toàn bìa sách, tiêu đề, mô tả/i)).toBeInTheDocument();
    expect(screen.queryByText("Bóng đêm sau cửa sổ")).not.toBeInTheDocument();
    expect(screen.queryByAltText("Bóng đêm sau cửa sổ")).not.toBeInTheDocument();
    expect(screen.queryByText("Clara Thorne")).not.toBeInTheDocument();
    expect(screen.queryByText(/Một cuốn sách được gắn nhãn 18\+ với phần mô tả/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Bình luận công khai không được lộ")).not.toBeInTheDocument();

    await waitFor(() => expect(screen.getByTestId("current-path")).toHaveTextContent("/exchange/listing-18/restricted"));
  });

  it("renders the adult-allowed 18+ detail state with warning copy and full listing content", async () => {
    fetchMock.mockImplementation((input, init) => {
      const url = getRequestUrl(input);
      const method = init?.method ?? "GET";

      if (url.endsWith("/api/listings/listing-18") && method === "GET") {
        return mockJsonResponse({
          id: "listing-18",
          title: "Bóng đêm sau cửa sổ",
          author: "Tác giả N",
          genre: "Fiction",
          condition: "good",
          coverImageUrl: "https://images.example.com/adult-listing.jpg",
          description: "Một cuốn sách được gắn nhãn 18+ với phần mô tả chỉ dành cho thành viên đủ tuổi.",
          ownerId: "user-2",
          ownerAreaLabel: "Hồ Chí Minh",
          ratingSnapshot: 4.8,
          availabilityStatus: "available",
          visibilityLabel: "restricted_18_plus",
          owner: {
            id: "user-2",
            displayName: "Clara Thorne",
            avatarUrl: "https://images.example.com/clara.jpg",
            locationLabel: "Hồ Chí Minh",
            ratingAverage: 4.7,
            ratingCount: 31,
            completedExchangeCount: 11,
            trustBadges: ["verified-email", "verified-phone"],
            onlineStatus: "recently-active",
          },
          comments: [
            {
              id: "comment-18",
              surfaceType: "listing",
              surfaceId: "listing-18",
              authorId: "user-3",
              body: "Bình luận công khai an toàn cho thành viên đủ tuổi.",
              visibilityStatus: "published",
              riskSource: "none",
              submittedAt: "2026-04-15T09:00:00.000Z",
              updatedAt: "2026-04-15T09:05:00.000Z",
              author: {
                id: "user-3",
                displayName: "Sarah Chen",
                avatarUrl: "https://images.example.com/sarah.jpg",
                locationLabel: "Đà Nẵng",
              },
            },
          ],
        });
      }

      if (url.endsWith("/api/listings") && method === "GET") {
        return mockJsonResponse({
          items: [
            {
              id: "listing-own-1",
              title: "Cuốn mình mang đi đổi",
              author: "Bookflow Member",
              genre: "Fiction",
              condition: "like-new",
              coverImageUrl: "https://images.example.com/owned-book.jpg",
              description: "Sách của mình để gửi kèm yêu cầu trao đổi.",
              ownerId: "user-1",
              ownerAreaLabel: "Thành phố Hồ Chí Minh",
              distanceKm: null,
              distancePriorityRank: null,
              ratingSnapshot: 4.6,
              availabilityStatus: "available",
              visibilityLabel: "public",
            },
          ],
          sort: "default",
          distanceSource: "unavailable",
        });
      }

      throw new Error(`Unexpected request: ${method} ${url}`);
    });

    renderExchangeDetailRoute("/exchange/listing-18");

    expect(await screen.findByText("Nội dung 18+ đang được hiển thị")).toBeInTheDocument();
    expect(screen.getAllByText("Bóng đêm sau cửa sổ").length).toBeGreaterThan(0);
    expect(screen.getByText("Clara Thorne")).toBeInTheDocument();
    expect(screen.getByText("Bình luận công khai an toàn cho thành viên đủ tuổi.")).toBeInTheDocument();
    expect(screen.getByTestId("current-path")).toHaveTextContent("/exchange/listing-18");
  });
});
