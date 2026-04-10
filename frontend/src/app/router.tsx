import { createBrowserRouter } from "react-router-dom";
import { ExchangeDetailPage } from "@/pages/ExchangeDetailPage";
import { ExchangePage } from "@/pages/ExchangePage";
import { HomePage } from "@/pages/HomePage";
import { RequestsPage } from "@/pages/RequestsPage";
import { ReviewsPage } from "@/pages/ReviewsPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />
  },
  {
    path: "/exchange",
    element: <ExchangePage />
  },
  {
    path: "/exchange/:listingId",
    element: <ExchangeDetailPage />
  },
  {
    path: "/requests",
    element: <RequestsPage />
  },
  {
    path: "/reviews",
    element: <ReviewsPage />
  }
]);
