import { Outlet, RouterProvider } from "react-router-dom";
import { FloatingChatWidget } from "@/components/shared/FloatingChatWidget";
import { router } from "./router";

export function AppShell() {
  return (
    <>
      <Outlet />
      <FloatingChatWidget />
    </>
  );
}

export function App() {
  return <RouterProvider router={router} />;
}
