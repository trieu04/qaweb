import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { AppShell, RouteBoundary } from "./App";

const HomePage = lazy(() => import("@/pages/HomePage").then((module) => ({ default: module.HomePage })));
const ExchangePage = lazy(() => import("@/pages/ExchangePage").then((module) => ({ default: module.ExchangePage })));
const ExchangeDetailPage = lazy(() => import("@/pages/ExchangeDetailPage").then((module) => ({ default: module.ExchangeDetailPage })));
const RequestsPage = lazy(() => import("@/pages/RequestsPage").then((module) => ({ default: module.RequestsPage })));
const ReviewsPage = lazy(() => import("@/pages/ReviewsPage").then((module) => ({ default: module.ReviewsPage })));

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteBoundary />,
    children: [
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
    ]
  }
]);
