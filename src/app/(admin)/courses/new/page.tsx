"use client";

import { Suspense } from "react";
import { CourseEditor } from "../_components/course-editor";

export default function NewCoursePage() {
  return (
    <Suspense fallback={<div className="text-muted-foreground">Loading…</div>}>
      <CourseEditor isCreate />
    </Suspense>
  );
}
