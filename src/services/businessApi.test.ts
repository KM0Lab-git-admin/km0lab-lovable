import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BUSINESS_API_HOST, toBusinessApiUrl } from "@/lib/businessApi";
import { listPublicRewards } from "@/services/rewardsApi";

afterEach(() => vi.unstubAllGlobals());

const reward = (type: string) => ({ id: type, name: `[DEMO] ${type}`, description: "d", type, points_required: 100, status: "active", image_url: `/api/v1/rewards/${type}/media?v=1` });

describe("production business API, read-only", () => {
  it("names the production host once in src and keeps the proxy on the same host", () => {
    expect(BUSINESS_API_HOST).toBe("https://api.km0lab.com");
    expect(readFileSync("supabase/functions/rewards-api/index.ts", "utf8")).toContain(`const UPSTREAM = "${BUSINESS_API_HOST}";`);
    expect(toBusinessApiUrl("/api/v1/shops/a/media/logo")).toBe("https://api.km0lab.com/api/v1/shops/a/media/logo");
    expect(toBusinessApiUrl(null)).toBeNull();
  });

  it("asks for demo rewards with postal code 00000 and demo=true, and shows them untouched", async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL) => new Response(JSON.stringify([reward("service"), reward("merchandise")])));
    vi.stubGlobal("fetch", fetchMock);
    const rewards = await listPublicRewards({ postalCode: "00000", lang: "ca", demo: true });
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain("/api/v1/rewards/public?postal_code=00000&lang=ca&demo=true");
    expect(rewards.map(item => item.title)).toEqual(["[DEMO] service", "[DEMO] merchandise"]);
    expect(rewards[0]?.imageUrl).toBe("https://api.km0lab.com/api/v1/rewards/service/media?v=1");
  });

  it("a real town asks without demo; empty stays empty and a failure is an error", async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL) => new Response("[]"));
    vi.stubGlobal("fetch", fetchMock);
    await expect(listPublicRewards({ postalCode: "08380", lang: "es" })).resolves.toEqual([]);
    expect(String(fetchMock.mock.calls[0]?.[0])).toMatch(/postal_code=08380&lang=es$/);
    vi.stubGlobal("fetch", vi.fn(async () => new Response("{}", { status: 502 })));
    await expect(listPublicRewards({ postalCode: "08380" })).rejects.toThrow("502");
  });
});
