import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(80, "Slug must be at most 80 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and hyphens only",
  );

export const instructorFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  slug: slugSchema,
  role: z.string().trim(),
  company: z.string().trim(),
  image_url: z.string().trim().min(1, "Image URL / path is required"),
  sort_order: z.string().trim(),
  is_active: z.boolean(),
  show_on_landing: z.boolean(),
  is_landing_lead: z.boolean(),
});

export type InstructorFormValues = z.infer<typeof instructorFormSchema>;

export function buildDefaultInstructorFormValues(): InstructorFormValues {
  return {
    name: "",
    slug: "",
    role: "",
    company: "",
    image_url: "/images/instructors/",
    sort_order: "0",
    is_active: true,
    show_on_landing: true,
    is_landing_lead: false,
  };
}
