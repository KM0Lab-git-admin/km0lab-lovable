import { beforeEach, describe, expect, it } from "vitest";
import { isDemoVideoSeen, parseDemoQrMode, setDemoVideoSeen } from "@/services/demoQr";
import { useDemoQrStore } from "@/stores/useDemoQrStore";

describe("demo QR service", () => {
  beforeEach(() => useDemoQrStore.setState({ videoSeen: false }));

  it("parses every preview mode from ?demo=", () => {
    expect(parseDemoQrMode("guest")).toBe("guest");
    expect(parseDemoQrMode("all-scanned")).toBe("all-scanned");
    expect(parseDemoQrMode("nope")).toBe("default");
  });

  it("remembers the intro video once seen", () => {
    expect(isDemoVideoSeen()).toBe(false);
    setDemoVideoSeen(true);
    expect(isDemoVideoSeen()).toBe(true);
  });
});
