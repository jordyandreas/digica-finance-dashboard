"use client";

import { TextInputController } from "@/components/controllers/text-input-controller";
import { TextareaController } from "@/components/controllers/textarea-controller";
import { SelectController } from "@/components/controllers/select-controller";
import { COURSE_LEVEL_OPTIONS } from "@/constants/course-levels";
import { useNumberInput } from "@/hooks/use-number-input";
import type { LmsInstructor } from "@/services/instructors.service";
import type { CourseEditorForm } from "../_hooks/use-course-editor-form";
import { CourseInstructorsField } from "./course-instructors-field";

interface CourseFormProps {
  form: CourseEditorForm;
  onSlugManualEdit?: () => void;
  instructors?: LmsInstructor[];
  instructorsLoading?: boolean;
}

export function CourseForm({
  form,
  onSlugManualEdit,
  instructors = [],
  instructorsLoading = false,
}: CourseFormProps) {
  const isPurchasable = form.watch("is_purchasable");
  const priceLabel = form.watch("price_label");
  const compareAtPriceLabel = form.watch("compare_at_price_label");
  const priceIdr = form.watch("price_idr");
  const { formatNumberValue, createNumberInputHandler } = useNumberInput();

  return (
    <div className="space-y-6">
      <TextInputController
        form={form}
        name="title"
        label="Title"
        required
        placeholder="Course title"
      />

      <TextInputController
        form={form}
        name="slug"
        label="Slug"
        required
        placeholder="course-slug"
        description="Used in the learner URL. Lowercase letters, numbers, hyphens."
        componentProps={{
          input: { onChange: () => onSlugManualEdit?.() },
        }}
      />

      <TextareaController
        form={form}
        name="description"
        label="Description"
        placeholder="What learners get from this course"
        componentProps={{ textarea: { rows: 4 } }}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <SelectController
          form={form}
          name="level"
          label="Level"
          options={COURSE_LEVEL_OPTIONS}
          placeholder="Select level"
        />
        <TextInputController
          form={form}
          name="sessions"
          label="Sessions"
          placeholder="e.g. 12"
          componentProps={{
            input: { type: "number", min: 0, inputMode: "numeric" },
          }}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <TextInputController
          form={form}
          name="price_label"
          label="Price label"
          placeholder="e.g. 499.000"
          description="Shown to learners."
          componentProps={{
            input: {
              type: "text",
              inputMode: "numeric",
              value: formatNumberValue(priceLabel),
              onChange: createNumberInputHandler(form, "price_label", true),
            },
          }}
        />
        <TextInputController
          form={form}
          name="compare_at_price_label"
          label="Compare-at price"
          placeholder="e.g. 799.000"
          description="Optional strike-through price. Digits only."
          componentProps={{
            input: {
              type: "text",
              inputMode: "numeric",
              value: formatNumberValue(compareAtPriceLabel),
              onChange: createNumberInputHandler(
                form,
                "compare_at_price_label",
                true,
              ),
            },
          }}
        />
        <TextInputController
          form={form}
          name="price_idr"
          label="Price (IDR)"
          placeholder="e.g. 499.000"
          description="Numeric IDR for ops/WhatsApp. Digits only."
          componentProps={{
            input: {
              type: "text",
              inputMode: "numeric",
              value: formatNumberValue(priceIdr),
              onChange: createNumberInputHandler(form, "price_idr", true),
            },
          }}
        />
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-input"
          checked={isPurchasable}
          onChange={(event) =>
            form.setValue("is_purchasable", event.target.checked, {
              shouldDirty: true,
            })
          }
        />
        Purchasable (show the buy / WhatsApp CTA)
      </label>

      <TextareaController
        form={form}
        name="whatsapp_offer_message"
        label="WhatsApp offer message"
        placeholder="Hi Digica, saya mau beli course ..."
        description="Optional custom message snippet for the WhatsApp request."
        componentProps={{ textarea: { rows: 3 } }}
      />

      <CourseInstructorsField
        form={form}
        instructors={instructors}
        isLoading={instructorsLoading}
      />

      <TextareaController
        form={form}
        name="outcomes"
        label="Learning outcomes"
        placeholder="One outcome per line"
        description="Shown under “What you’ll achieve”. One outcome per line."
        componentProps={{ textarea: { rows: 5 } }}
      />

      <TextareaController
        form={form}
        name="included_benefits"
        label="What's included"
        placeholder="Lifetime access to this course plan."
        description="Plan benefits near the buy CTA (e.g. lifetime access). One benefit per line."
        componentProps={{ textarea: { rows: 4 } }}
      />
    </div>
  );
}
