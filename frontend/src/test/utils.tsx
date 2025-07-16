/* eslint-disable react-refresh/only-export-components */
import { type ReactElement } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { TestWrapper } from "./test-wrapper";

// Custom render function
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">
) => {
  return render(ui, { wrapper: TestWrapper, ...options });
};

// Re-export everything
export * from "@testing-library/react";
export { customRender as render };
