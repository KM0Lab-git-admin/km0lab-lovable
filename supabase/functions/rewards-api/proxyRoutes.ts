/** Public GET routes plus the two explicitly authorized email OTP posts. */
const PUBLIC_GET_ROUTES: RegExp[] = [
  /^\/api\/v1\/(rewards|promotions|shops|towns)\/public$/,
  /^\/api\/v1\/shop-categories$/,
  /^\/api\/v1\/towns$/,
  /^\/api\/v1\/towns\/localities\/[\w-]+\/art$/,
  /^\/api\/v1\/(rewards|shops|towns)\/[\w-]+\/media(\/[\w-]+)?$/,
];

const OTP_POST_ROUTES = new Set([
  "/api/v1/auth/request-otp",
  "/api/v1/auth/verify-otp",
]);

export function isOtpPostRequest(method: string, pathname: string): boolean {
  return method === "POST" && OTP_POST_ROUTES.has(pathname);
}

export function isAllowedBusinessRequest(method: string, pathname: string): boolean {
  return (method === "GET" && PUBLIC_GET_ROUTES.some(route => route.test(pathname))) ||
    isOtpPostRequest(method, pathname);
}
