import "@testing-library/jest-dom";

// Radix Switch measures its hidden input in browsers; jsdom has no layout observer.
globalThis.ResizeObserver = class implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};
HTMLElement.prototype.scrollIntoView = () => {};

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

// Tests never reach the network: every remote read must be mocked by the test that needs it.
globalThis.fetch = async () => { throw new Error("Network is disabled in tests"); };
