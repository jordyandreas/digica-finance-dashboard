"use client";

import type { UseFormReturn } from "react-hook-form";
import { TextInputController } from "@/components/controllers/text-input-controller";
import type { InstructorFormValues } from "@/schemas/instructor-schema";

type InstructorFormProps = {
  form: UseFormReturn<InstructorFormValues>;
  onSlugManualEdit?: () => void;
};

export function InstructorForm({
  form,
  onSlugManualEdit,
}: InstructorFormProps) {
  const isActive = form.watch("is_active");
  const showOnLanding = form.watch("show_on_landing");
  const isLandingLead = form.watch("is_landing_lead");

  return (
    <div className="space-y-6">
      <TextInputController
        form={form}
        name="name"
        label="Name"
        required
        placeholder="Stephanie"
      />

      <TextInputController
        form={form}
        name="slug"
        label="Slug"
        required
        placeholder="stephanie"
        description="Stable id used in ops. Lowercase letters, numbers, hyphens."
        componentProps={{
          input: { onChange: () => onSlugManualEdit?.() },
        }}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <TextInputController
          form={form}
          name="role"
          label="Role"
          placeholder="Data Science Lead"
        />
        <TextInputController
          form={form}
          name="company"
          label="Company"
          placeholder="JULO | Ex. GOJEK & UNILEVER"
        />
      </div>

      <TextInputController
        form={form}
        name="image_url"
        label="Image URL / path"
        required
        placeholder="/images/instructors/stephanie.jpg"
        description="Prefer LMS public path, e.g. /images/instructors/name.jpg"
      />

      <TextInputController
        form={form}
        name="sort_order"
        label="Sort order"
        placeholder="0"
        componentProps={{
          input: { type: "number", min: 0, inputMode: "numeric" },
        }}
      />

      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            checked={isActive}
            onChange={(event) =>
              form.setValue("is_active", event.target.checked, {
                shouldDirty: true,
              })
            }
          />
          Active (can be assigned to courses)
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            checked={showOnLanding}
            onChange={(event) =>
              form.setValue("show_on_landing", event.target.checked, {
                shouldDirty: true,
              })
            }
          />
          Show on LMS landing instructor section
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-input"
            checked={isLandingLead}
            onChange={(event) =>
              form.setValue("is_landing_lead", event.target.checked, {
                shouldDirty: true,
              })
            }
          />
          Landing lead instructor
        </label>
      </div>
    </div>
  );
}
