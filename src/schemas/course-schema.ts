import { z } from "zod";
import { COURSE_LEVELS } from "@/constants/course-levels";
import { slugifyFromTitle } from "@/utils/slugify";
import { isValidYouTubeVideoRef } from "@/utils/youtube";

const slugSchema = z
  .string()
  .trim()
  .min(3, "Slug must be at least 3 characters")
  .max(120, "Slug must be at most 120 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and hyphens only",
  );

export const courseSlugSchema = slugSchema;

const optionalWholeNumber = (message: string) =>
  z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d+$/.test(value), { message });

const optionalNonNegativeInt = z
  .number({ message: "Enter a whole number" })
  .int("Enter a whole number")
  .nonnegative("Cannot be negative")
  .optional();

export const courseFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  slug: courseSlugSchema,
  description: z.string().trim(),
  level: z.enum(COURSE_LEVELS, { message: "Level is required" }),
  /** Display price amount (formatted with Rp on save). */
  price_label: optionalNonNegativeInt,
  /** Strike-through price amount (formatted with Rp on save). */
  compare_at_price_label: optionalNonNegativeInt,
  price_idr: optionalNonNegativeInt,
  is_purchasable: z.boolean(),
  whatsapp_offer_message: z.string().trim(),
  sessions: optionalWholeNumber("Enter sessions as a whole number"),
  /** Ordered instructor ids assigned to this course. */
  instructor_ids: z.array(z.string().uuid()),
  /** One learning outcome per line. */
  outcomes: z.string(),
  /** One plan benefit per line (e.g. lifetime access). */
  included_benefits: z.string(),
});

export type CourseFormValues = z.infer<typeof courseFormSchema>;

export function buildDefaultCourseFormValues(): CourseFormValues {
  return {
    title: "",
    slug: "",
    description: "",
    level: "beginner",
    price_label: undefined,
    compare_at_price_label: undefined,
    price_idr: undefined,
    is_purchasable: true,
    whatsapp_offer_message: "",
    sessions: "",
    instructor_ids: [],
    outcomes: "",
    included_benefits: [
      "Lifetime access to this course plan.",
      "Self-paced video lessons — learn anytime.",
      "Full curriculum and materials included.",
    ].join("\n"),
  };
}

/** Digits-only parse for legacy label strings like "Rp 499.000". */
export function parseIdrAmount(
  value: string | number | null | undefined,
): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? Math.trunc(value) : undefined;
  }
  if (value == null) return undefined;
  const digits = String(value).replace(/\D/g, "");
  if (!digits) return undefined;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function parseOptionalInt(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function parseOutcomesInput(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function outcomesToInput(outcomes: unknown): string {
  if (!Array.isArray(outcomes)) {
    return "";
  }
  return outcomes.filter((item) => typeof item === "string").join("\n");
}

export function normalizeCourseSlug(value: string | null | undefined): string {
  const trimmed = (value ?? "").trim().toLowerCase();
  return trimmed || slugifyFromTitle("");
}

// ---------------------------------------------------------------------------
// Curriculum
// ---------------------------------------------------------------------------

export const quizOptionDraftSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1, "Option text is required"),
  is_correct: z.boolean(),
});

export const quizQuestionDraftSchema = z
  .object({
    id: z.string().optional(),
    prompt: z.string().trim().min(1, "Question prompt is required"),
    explanation: z.string().trim(),
    options: z
      .array(quizOptionDraftSchema)
      .min(2, "Each question needs at least 2 options")
      .max(4, "Each question can have at most 4 options"),
  })
  .superRefine((question, ctx) => {
    const correctCount = question.options.filter((option) => option.is_correct)
      .length;
    if (correctCount !== 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Mark exactly one correct option",
        path: ["options"],
      });
    }
  });

export const lessonDraftSchema = z.object({
  id: z.string().optional(),
  slug: slugSchema,
  title: z.string().trim().min(1, "Lesson title is required"),
  excerpt: z.string().trim(),
  duration_minutes: z
    .number({ message: "Duration must be a number" })
    .int("Duration must be a whole number")
    .min(0, "Duration cannot be negative"),
  cover_image_url: z.string().trim(),
  video_url: z
    .string()
    .trim()
    .refine(isValidYouTubeVideoRef, "Paste a valid YouTube link or video id"),
  content: z.string(),
  /** Instructor for this sub-bab; empty string = unset. */
  instructor_id: z
    .string()
    .refine(
      (value) => value === "" || z.string().uuid().safeParse(value).success,
      "Pick a valid instructor",
    ),
  quiz_questions: z
    .array(quizQuestionDraftSchema)
    .max(3, "At most 3 quiz questions per lesson")
    .default([]),
});

export const moduleDraftSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Module title is required"),
  lessons: z.array(lessonDraftSchema),
});

export const curriculumSchema = z.array(moduleDraftSchema);

export type QuizOptionDraft = z.infer<typeof quizOptionDraftSchema>;
export type QuizQuestionDraft = z.infer<typeof quizQuestionDraftSchema>;
export type LessonDraft = z.infer<typeof lessonDraftSchema>;
export type ModuleDraft = z.infer<typeof moduleDraftSchema>;

/** Returns the first human-readable curriculum problem, or null when valid. */
export function validateCurriculum(modules: ModuleDraft[]): string | null {
  const parsed = curriculumSchema.safeParse(modules);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const [moduleIndex, , lessonIndex] = issue.path;
    const location =
      typeof moduleIndex === "number"
        ? typeof lessonIndex === "number"
          ? `Module ${moduleIndex + 1}, lesson ${lessonIndex + 1}: `
          : `Module ${moduleIndex + 1}: `
        : "";
    return `${location}${issue.message}`;
  }

  for (const [moduleIndex, moduleDraft] of parsed.data.entries()) {
    const seen = new Set<string>();
    for (const [lessonIndex, lesson] of moduleDraft.lessons.entries()) {
      if (seen.has(lesson.slug)) {
        return `Module ${moduleIndex + 1}, lesson ${lessonIndex + 1}: duplicate slug "${lesson.slug}" in this module`;
      }
      seen.add(lesson.slug);
    }
  }

  return null;
}
