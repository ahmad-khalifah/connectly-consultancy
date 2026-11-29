import { z } from "zod";

import { ENQUIRY_TYPES } from "@/content/company";

const types = ENQUIRY_TYPES.map((t) => t.value) as [string, ...string[]];

// Strip control characters (except newlines and tabs) from free text.
const clean = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ""));

export const enquirySchema = z.object({
  type: z.enum(types, { message: "Choose what you need help with." }),
  name: clean(120).pipe(z.string().min(2, "Enter your name.")),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
  company: clean(160).pipe(z.string().min(2, "Enter your company name.")),
  role: clean(120).optional().default(""),
  phone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => !v || /^[+()\d\s-]{7,30}$/.test(v), "Enter a valid phone number, or leave it blank.")
    .optional()
    .default(""),
  website: clean(200).optional().default(""),
  message: clean(4000).pipe(z.string().min(20, "Tell us a little more (at least 20 characters).")),
  consent: z.literal(true, { message: "Please agree so we can reply to you." }),
  tool: z
    .object({
      name: z.enum(["opportunity-explorer", "readiness-assessment"]),
      summary: clean(20_000),
    })
    .optional(),
  // Spam protection: honeypot must be empty; token comes from /api/form-token.
  fax: z.string().max(200).optional().default(""),
  formToken: z.string().max(200).optional().default(""),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
