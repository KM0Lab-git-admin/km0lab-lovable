import { describe, expect, test } from "bun:test";
import { isAllowedBusinessRequest, isOtpPostRequest } from "./proxyRoutes";

describe("UAT proxy route allow-list", () => {
  test.each([
    "/api/v1/rewards/public", "/api/v1/promotions/public", "/api/v1/shops/public", "/api/v1/towns/public",
    "/api/v1/towns", "/api/v1/shop-categories", "/api/v1/towns/localities/892d1fc1/art",
    "/api/v1/towns/a23a4b98/media/art", "/api/v1/shops/be7bd4ff/media/logo", "/api/v1/rewards/ac7db88b/media",
  ])("forwards GET %s", path => {
    expect(isAllowedBusinessRequest("GET", path)).toBe(true);
  });

  test.each(["/api/v1/auth/request-otp", "/api/v1/auth/verify-otp"])("allows only the authorized POST %s", path => {
    expect(isAllowedBusinessRequest("POST", path)).toBe(true);
    expect(isOtpPostRequest("POST", path)).toBe(true);
    expect(isAllowedBusinessRequest("GET", path)).toBe(false);
  });

  test.each(["POST", "PUT", "PATCH", "DELETE", "HEAD"])("refuses %s on a public route", method => {
    expect(isAllowedBusinessRequest(method, "/api/v1/rewards/public")).toBe(false);
  });

  test.each([
    "/", "/api/v1/shops/public-signup", "/api/v1/towns/me", "/api/v1/towns/a23a4b98", "/api/v1/redemptions",
    "/api/v1/auth/login", "/api/v1/auth/signup", "/api/v1/auth/request-otp/extra", "/api/v1/shops/public/../me", "/api/v1/rewards/public/extra", "/api/v1/users/me/media",
  ])("refuses GET %s", path => {
    expect(isAllowedBusinessRequest("GET", path)).toBe(false);
  });

  test.each([
    "/api/v1/auth/login", "/api/v1/auth/signup", "/api/v1/auth/request-otp/extra", "/api/v1/rewards/public",
  ])("refuses POST %s", path => {
    expect(isAllowedBusinessRequest("POST", path)).toBe(false);
  });
});
