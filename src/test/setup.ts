import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom has no layout observers; real carousel interactions run in a browser.
class LayoutObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

vi.stubGlobal("IntersectionObserver", LayoutObserver);
vi.stubGlobal("ResizeObserver", LayoutObserver);

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
