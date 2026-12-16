"use client";

import * as React from "react";
import { useForm, type UseFormReturn } from "react-hook-form";
import {
  buildDefaultCourseFormValues,
  courseFormSchema,
  outcomesToInput,
  parseIdrAmount,
  parseOptionalInt,
  parseOutcomesInput,
  type CourseFormValues,
} from "@/schemas/course-schema";
import type {
  CreateCourseInput,
  LmsCourse,
} from "@/services/courses.service";
import { formatNumber } from "@/utils/number";
import { slugifyFromTitle } from "@/utils/slugify";

function formatIdrLabel(amount: number | undefined): string | null {
  if (amount == null) return null;
  return `Rp ${formatNumber(amount)}`;
}

export function mapCourseToFormValues(course: LmsCourse): CourseFormValues {
  return {
    title: course.title,
    slug: course.slug,
    description: course.description ?? "",
    level: course.level,
    price_label: parseIdrAmount(course.price_label),
    compare_at_price_label: parseIdrAmount(course.compare_at_price_label),
    price_idr: course.price_idr ?? undefined,
    is_purchasable: course.is_purchasable,
    whatsapp_offer_message: course.whatsapp_offer_message ?? "",
    sessions: course.sessions != null ? String(course.sessions) : "",
    instructor_ids: course.instructor_ids ?? [],
    outcomes: outcomesToInput(course.outcomes),
    included_benefits: outcomesToInput(course.included_benefits),
  };
}

export function mapFormValuesToInput(
  values: CourseFormValues,
): Omit<CreateCourseInput, "status"> {
  const nullable = (value: string) => value.trim() || null;
  return {
    slug: values.slug,
    title: values.title,
    description: values.description,
    level: values.level,
    price_label: formatIdrLabel(values.price_label),
    compare_at_price_label: formatIdrLabel(values.compare_at_price_label),
    price_idr: values.price_idr ?? null,
    is_purchasable: values.is_purchasable,
    whatsapp_offer_message: nullable(values.whatsapp_offer_message),
    sessions: parseOptionalInt(values.sessions),
    instructor_name: null,
    instructor_credentials: null,
    instructor_avatar_url: null,
    instructor_ids: values.instructor_ids,
    outcomes: parseOutcomesInput(values.outcomes),
    included_benefits: parseOutcomesInput(values.included_benefits),
  };
}

interface UseCourseEditorFormOptions {
  course?: LmsCourse | null;
  isCreate?: boolean;
}

export function useCourseEditorForm({
  course,
  isCreate = false,
}: UseCourseEditorFormOptions) {
  const [slugTouched, setSlugTouched] = React.useState(!isCreate);

  const form = useForm<CourseFormValues>({
    defaultValues: course
      ? mapCourseToFormValues(course)
      : buildDefaultCourseFormValues(),
  });

  const title = form.watch("title");

  React.useEffect(() => {
    if (!isCreate || slugTouched || !title.trim()) {
      return;
    }
    form.setValue("slug", slugifyFromTitle(title), { shouldDirty: true });
  }, [form, isCreate, slugTouched, title]);

  const validateForm = () => {
    form.clearErrors();
    const parsed = courseFormSchema.safeParse(form.getValues());

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string") {
          form.setError(field as keyof CourseFormValues, {
            message: issue.message,
          });
        }
      }
      return null;
    }

    return parsed.data;
  };

  return { form, setSlugTouched, validateForm };
}

export type CourseEditorForm = UseFormReturn<CourseFormValues>;
