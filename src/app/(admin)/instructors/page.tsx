"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/ui/card";
import { useInstructors } from "./_hooks/use-instructors";

export default function InstructorsPage() {
  const { data: instructors = [], isPending, error } = useInstructors(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Instructors</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Catalog used when assigning teachers to LMS courses.
          </p>
        </div>
        <Button asChild>
          <Link href="/instructors/new">
            <Plus className="mr-2 h-4 w-4" />
            New instructor
          </Link>
        </Button>
      </div>

      {error ? (
        <p className="text-sm text-destructive">
          Failed to load instructors. Apply the latest Supabase migration if
          this table is missing.
        </p>
      ) : null}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {isPending ? (
                <tr>
                  <td className="px-4 py-6 text-muted-foreground" colSpan={5}>
                    Loading…
                  </td>
                </tr>
              ) : instructors.length === 0 ? (
                <tr>
                  <td className="px-4 py-6 text-muted-foreground" colSpan={5}>
                    No instructors yet.
                  </td>
                </tr>
              ) : (
                instructors.map((instructor) => (
                  <tr
                    key={instructor.id}
                    className="border-b last:border-0 hover:bg-muted/20"
                  >
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {instructor.name}
                      <p className="text-xs font-normal text-muted-foreground">
                        {instructor.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-zinc-700">{instructor.role}</td>
                    <td className="px-4 py-3 text-zinc-700">
                      {instructor.company}
                    </td>
                    <td className="px-4 py-3">
                      {instructor.is_active ? (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/instructors/${instructor.id}/edit`}>
                          Edit
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
