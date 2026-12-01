import { z } from "zod";
import { MAX_QUANTITY, MIN_QUANTITY } from "@/config/pricing";
import { FILAMENT_COLORS } from "@/config/colors";

const colorIds = FILAMENT_COLORS.map((c) => c.id) as [string, ...string[]];

const trimmed = (max: number) => z.string().trim().max(max);

/** Strips control characters (keeps newlines/tabs for multi-line fields). */
const clean = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");

export const MAX_PREVIEW_DATA_URL = 2_800_000; // ~2 MB PNG once decoded

export const checkoutSchema = z
  .object({
    uploadId: z.string().regex(/^[A-Za-z0-9_-]{20,64}$/, "Please upload your logo."),
    quantity: z.coerce
      .number({ message: "Enter how many lids you need." })
      .int("Enter a whole number of lids.")
      .min(MIN_QUANTITY, `The minimum order is ${MIN_QUANTITY} lid.`)
      .max(MAX_QUANTITY, `For more than ${MAX_QUANTITY} lids, please contact us for a quote.`),
    lidColor: z.enum(colorIds, { message: "Choose a lid color." }),
    logoColor: z.enum(colorIds, { message: "Choose a logo color." }),
    logoMode: z.enum(["shape", "dark", "light"]).default("shape"),
    logoThreshold: z.coerce.number().int().min(0).max(255).default(128),
    logoScale: z.coerce.number().int().min(50).max(100).default(100),
    businessName: trimmed(120).min(1, "Enter your business name.").transform(clean),
    contactName: trimmed(120).min(1, "Enter a contact name.").transform(clean),
    email: z.string().trim().toLowerCase().max(254).pipe(z.email({ message: "Enter a valid email address." })),
    phone: trimmed(40)
      .regex(/^[0-9+().\-\s x]*$/, "Enter a valid phone number.")
      .optional()
      .transform((v) => (v ? v : undefined)),
    notes: trimmed(1000).optional().transform((v) => (v ? clean(v) : undefined)),
    permission: z.literal(true, { message: "Please confirm you own or have permission to use this logo." }),
    previewDataUrl: z
      .string()
      .max(MAX_PREVIEW_DATA_URL)
      .startsWith("data:image/png;base64,")
      .optional(),
    /** Honeypot — real people never fill this in. */
    website: z.string().max(0).optional(),
  })
  .refine((d) => d.lidColor !== d.logoColor, {
    message: "Pick a logo color that differs from the lid color.",
    path: ["logoColor"],
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const createUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  contentType: z.enum(["image/png", "image/jpeg", "image/svg+xml"], {
    message: "Upload a PNG, JPG or SVG file.",
  }),
  size: z.number().int().positive(),
});

export const contactSchema = z.object({
  name: trimmed(120).min(1, "Enter your name.").transform(clean),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email({ message: "Enter a valid email address." })),
  company: trimmed(120).optional().transform((v) => (v ? clean(v) : undefined)),
  topic: z.enum(["quote", "order", "wholesale", "other"]).optional(),
  message: trimmed(4000).min(10, "Tell us a little more (at least 10 characters).").transform(clean),
  website: z.string().max(0).optional(),
});

export const proofResponseSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve"), confirm: z.literal(true, { message: "Please confirm the proof is correct." }) }),
  z.object({
    action: z.literal("changes"),
    message: trimmed(2000).min(5, "Describe the changes you'd like.").transform(clean),
  }),
]);

/** Flattens zod issues into { field: message } for forms. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
