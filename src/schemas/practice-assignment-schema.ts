import { z } from "zod";

export const practiceAssignmentDifficultySchema = z.enum([
  "intermediate",
  "advanced",
]);

export const practiceAssignmentTaskSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Question title is required"),
  difficulty: practiceAssignmentDifficultySchema,
  context: z.string(),
  question: z.string(),
  why_it_matters: z.string(),
  hint: z.string(),
});

export const practiceAssignmentFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  background: z.string(),
  mission: z.string(),
  tables_note: z.string(),
  deliverables: z.string(),
  setup_guide_title: z.string().trim().min(1, "Setup guide title is required"),
  setup_guide_url: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        value.startsWith("/") ||
        z.string().url().safeParse(value).success,
      "Enter a site path (/guides/...), a full URL, or leave blank",
    ),
  is_published: z.boolean(),
  tasks: z
    .array(practiceAssignmentTaskSchema)
    .min(1, "Add at least one question"),
});

export type PracticeAssignmentFormValues = z.infer<
  typeof practiceAssignmentFormSchema
>;

export type PracticeAssignmentDifficulty = z.infer<
  typeof practiceAssignmentDifficultySchema
>;

export function buildDefaultPracticeAssignmentFormValues(): PracticeAssignmentFormValues {
  return {
    title: "TheLook Reboot",
    background: "",
    mission: "",
    tables_note: "",
    deliverables: "",
    setup_guide_title: "Set up BigQuery",
    setup_guide_url: "/guides/bigquery-setup.pdf",
    is_published: false,
    tasks: [
      ...Array.from({ length: 3 }, (_, index) => ({
        title: `Intermediate question ${index + 1}`,
        difficulty: "intermediate" as const,
        context: "",
        question: "",
        why_it_matters: "",
        hint: "",
      })),
      ...Array.from({ length: 3 }, (_, index) => ({
        title: `Advanced question ${index + 1}`,
        difficulty: "advanced" as const,
        context: "",
        question: "",
        why_it_matters: "",
        hint: "",
      })),
    ],
  };
}
