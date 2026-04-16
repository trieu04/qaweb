import type { ReactElement, ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";

interface RenderWithRouterOptions {
  route?: string;
}

function Wrapper({ children, route = "/" }: { children: ReactNode; route?: string }) {
  return <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>;
}

export function renderWithRouter(ui: ReactElement, options: RenderWithRouterOptions = {}) {
  return render(ui, {
    wrapper: ({ children }) => <Wrapper route={options.route}>{children}</Wrapper>,
  });
}

export * from "@testing-library/react";
