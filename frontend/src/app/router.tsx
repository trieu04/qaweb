import { lazy } from "react";
import { createBrowserRouter } from "react-router-dom";
import { routes } from "@/lib/routes";
import { AppShell, RouteBoundary } from "./App";

const HomePage = lazy(() => import("@/pages/HomePage").then((module) => ({ default: module.HomePage })));
const ExchangePage = lazy(() => import("@/pages/ExchangePage").then((module) => ({ default: module.ExchangePage })));
const ExchangeDetailPage = lazy(() => import("@/pages/ExchangeDetailPage").then((module) => ({ default: module.ExchangeDetailPage })));
const MyListingsPage = lazy(() => import("@/pages/MyListingsPage").then((module) => ({ default: module.MyListingsPage })));
const ModerationQueuePage = lazy(() => import("@/pages/ModerationQueuePage").then((module) => ({ default: module.ModerationQueuePage })));
const RequestsPage = lazy(() => import("@/pages/RequestsPage").then((module) => ({ default: module.RequestsPage })));
const ReviewsPage = lazy(() => import("@/pages/ReviewsPage").then((module) => ({ default: module.ReviewsPage })));

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteBoundary />,
    children: [
      {
        path: routes.home,
        element: <HomePage />
      },
      {
        path: routes.exchange,
        element: <ExchangePage />
      },
      {
        path: "/exchange/:listingId",
        element: <ExchangeDetailPage />
      },
      {
        path: "/exchange/:listingId/restricted",
        element: <ExchangeDetailPage />
      },
      {
        path: routes.myListings,
        element: <MyListingsPage />
      },
      {
        path: routes.moderationQueue,
        element: <ModerationQueuePage />
      },
      {
        path: routes.requests,
        element: <RequestsPage />
      },
      {
        path: routes.reviews,
        element: <ReviewsPage />
      }
    ]
  }
]);
