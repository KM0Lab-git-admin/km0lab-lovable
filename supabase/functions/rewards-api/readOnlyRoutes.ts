/** Production is read-only here: public GET routes and their images, nothing else. */
const PUBLIC_ROUTES: RegExp[] = [
  /^\/api\/v1\/(rewards|promotions|shops|towns)\/public$/,
  /^\/api\/v1\/shop-categories$/,
  /^\/api\/v1\/towns$/,
  /^\/api\/v1\/towns\/localities\/[\w-]+\/art$/,
  /^\/api\/v1\/(rewards|shops|towns)\/[\w-]+\/media(\/[\w-]+)?$/,
];

export function isReadOnlyPublicRequest(method: string, pathname: string): boolean {
  return method === "GET" && PUBLIC_ROUTES.some(route => route.test(pathname));
}
