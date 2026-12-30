/** Social networks that can open an account; order comes from configuration. */
export type AccessProvider = "google" | "facebook" | "apple";

/** Server-decided access outcomes delivered as error codes. */
export type AccessErrorCode =
  | "pilot_full"
  | "ip_limited"
  | "provider_failed"
  | "email_missing"
  | "offline"
  | "identifier_taken"
  | "invalid_code"
  | "send_failed";

export interface AccessError {
  message: string;
  code?: AccessErrorCode;
}

export interface AccessResult {
  /** First local registration in the Malgrat pilot, never a returning sign-in. */
  registrationWelcome?: boolean;
  /** Exact points_awarded returned by UAT, when present. */
  pointsAwarded?: number;
  error: AccessError | null;
  cancelled?: boolean;
}

export interface SignInMethods {
  createdWith: "email" | AccessProvider;
  email: { address: string; linkedAt: string };
  providers: { provider: AccessProvider; linkedAt: string }[];
}
