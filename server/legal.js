import { z } from "zod";

export const POLICY_VERSION = "2026-12-06";

export const consentField = z
  .boolean()
  .default(false)
  .refine((value) => value === true, {
    message: "Please accept the Privacy Policy and Terms and Conditions.",
  });

export function consentEvidence() {
  return { consentAt: new Date(), consentVersion: POLICY_VERSION };
}
