/** Stable access boundary; only requestOtp and verifyOtp use the UAT API. */
export { requestOtp, verifyOtp } from "@/services/accessApi";
export { loginWithProvider, logoutEverywhere } from "@/services/mock/auth";
