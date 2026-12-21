import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8).max(128),
});

export const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
});

export const optionKeySchema = z.enum(["A", "B", "C", "D"]);

export const saveAnswerSchema = z.object({
  questionId: z.string().uuid(),
  option: optionKeySchema.nullable(),
  clientSeq: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
});

export const startAttemptSchema = z.object({
  mode: z.enum(["practice", "mock", "diagnostic"]),
  subjectId: z.string().uuid().optional(),
  topicId: z.string().uuid().optional(),
  templateId: z.string().uuid().optional(),
  count: z.number().int().min(1).max(40).optional(),
  questionIds: z.array(z.string().uuid()).max(50).optional(),
});

export type SaveAnswerInput = z.infer<typeof saveAnswerSchema>;
export type StartAttemptInput = z.infer<typeof startAttemptSchema>;
