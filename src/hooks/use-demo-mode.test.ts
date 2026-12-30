import { describe, expect, it } from "vitest";
import { parseDemoQrMode } from "@/services/demoQr";
import { isDemoModeRequest } from "@/stores/useDemoModeStore";

describe("demo mode link", () => {
  it("only ?demo=1 turns demo mode on", () => {
    expect(isDemoModeRequest("1")).toBe(true);
    for (const value of [null, "", "0", "guest", "error", "loading", "video-first"]) expect(isDemoModeRequest(value)).toBe(false);
  });

  it("?demo=1 does not force any preview state, and the existing ones keep working", () => {
    expect(parseDemoQrMode("1")).toBe("default");
    for (const mode of ["guest", "error", "loading", "video-first"] as const) expect(parseDemoQrMode(mode)).toBe(mode);
  });
});
