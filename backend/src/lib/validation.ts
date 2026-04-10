import { z } from "zod";

export const vietnameseTextSchema = z
  .string()
  .trim()
  .min(1, "Giá trị không được để trống.");

export function parseWithSchema<T>(schema: z.ZodType<T>, input: unknown): T {
  return schema.parse(input);
}

export function optionalTrimmedString(maxLength: number) {
  return z
    .string()
    .trim()
    .max(maxLength, `Giá trị không được vượt quá ${maxLength} ký tự.`)
    .optional();
}
