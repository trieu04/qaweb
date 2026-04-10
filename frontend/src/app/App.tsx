import { RouterProvider } from "react-router-dom";
import { FloatingChatWidget } from "@/components/shared/FloatingChatWidget";
import { router } from "./router";

export function App() {
  return (
    <>
      <RouterProvider router={router} />
      <FloatingChatWidget />
    </>
  );
}
