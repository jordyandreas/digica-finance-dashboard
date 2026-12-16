"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getInstructorById } from "@/services/instructors.service";
import { InstructorEditor } from "../../_components/instructor-editor";

export default function EditInstructorPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const { data, isPending, error } = useQuery({
    queryKey: ["lms-instructors", id],
    queryFn: async () => {
      const { data: instructor, error: loadError } =
        await getInstructorById(id);
      if (loadError) throw loadError;
      return instructor;
    },
    enabled: Boolean(id),
  });

  if (isPending) {
    return <p className="text-sm text-muted-foreground">Loading instructor…</p>;
  }

  if (error || !data) {
    return (
      <p className="text-sm text-destructive">
        Instructor not found or failed to load.
      </p>
    );
  }

  return <InstructorEditor instructor={data} />;
}
