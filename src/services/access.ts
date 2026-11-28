/** Stable access boundary; all operations remain local prototype implementations. */
export { requestOtp, verifyOtp, loginWithProvider, logoutEverywhere } from "@/services/mock/auth";
import { DEMO_OTP_CODE } from "@/services/mock/auth";
export const getAccessPreviewCode = (): string => DEMO_OTP_CODE;