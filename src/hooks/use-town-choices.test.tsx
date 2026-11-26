import { act } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useTownChoices } from "@/hooks/use-town-choices";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
afterEach(() => vi.restoreAllMocks());

async function run(): Promise<string | null> {
  let error: string | null = null;
  const Probe = () => { error = useTownChoices().error; return null; };
  const root = createRoot(document.createElement("div"));
  act(() => root.render(<QueryClientProvider client={new QueryClient()}><Probe /></QueryClientProvider>));
  await vi.waitFor(async () => { await act(async () => { await new Promise(r => setTimeout(r, 10)); }); expect(error).not.toBeNull(); });
  act(() => root.unmount());
  return error;
}

describe("useTownChoices", () => {
  it.each([
    ["404", () => Promise.resolve(new Response("{}", { status: 404 }))],
    ["network", () => Promise.reject(new TypeError("offline"))],
    ["invalid JSON", () => Promise.resolve(new Response("nope", { status: 200 }))],
  ])("reports %s as error", async (_label, impl) => {
    vi.spyOn(globalThis, "fetch").mockImplementation(impl);
    expect(await run()).toEqual(expect.any(String));
  });
});
