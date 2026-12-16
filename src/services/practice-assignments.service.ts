import { supabase } from "@/lib/supabase";
import type { PostgrestError } from "@supabase/supabase-js";

export type PracticeAssignmentDifficulty = "intermediate" | "advanced";

export type LmsPracticeAssignmentTask = {
  id: string;
  assignment_id: string;
  title: string;
  difficulty: PracticeAssignmentDifficulty;
  context: string;
  question: string;
  why_it_matters: string;
  hint: string;
  sort_order: number;
};

export type LmsPracticeAssignment = {
  id: string;
  course_id: string;
  title: string;
  background: string;
  mission: string;
  tables_note: string;
  deliverables: string;
  setup_guide_title: string;
  setup_guide_url: string;
  is_published: boolean;
  tasks: LmsPracticeAssignmentTask[];
};

export type UpsertPracticeAssignmentInput = {
  title: string;
  background: string;
  mission: string;
  tables_note: string;
  deliverables: string;
  setup_guide_title: string;
  setup_guide_url: string;
  is_published: boolean;
  tasks: Array<{
    id?: string;
    title: string;
    difficulty: PracticeAssignmentDifficulty;
    context: string;
    question: string;
    why_it_matters: string;
    hint: string;
  }>;
};

function makeError(message: string, code: string): PostgrestError {
  return {
    message,
    details: "",
    hint: "",
    code,
    name: "PostgrestError",
  } as PostgrestError;
}

function asDifficulty(value: unknown): PracticeAssignmentDifficulty {
  return value === "advanced" ? "advanced" : "intermediate";
}

export async function getPracticeAssignmentByCourseId(courseId: string): Promise<{
  data: LmsPracticeAssignment | null;
  error: PostgrestError | null;
}> {
  const { data, error } = await supabase
    .from("lms_practice_assignments")
    .select(
      `*,
      lms_practice_assignment_tasks (
        id, assignment_id, title, difficulty, context, question,
        why_it_matters, hint, sort_order, prompt
      )`,
    )
    .eq("course_id", courseId)
    .maybeSingle();

  if (error) return { data: null, error };
  if (!data) return { data: null, error: null };

  const row = data as Record<string, unknown>;
  const rawTasks = (row.lms_practice_assignment_tasks ?? []) as Array<
    Record<string, unknown>
  >;
  const tasks: LmsPracticeAssignmentTask[] = rawTasks
    .map((task) => ({
      id: String(task.id),
      assignment_id: String(task.assignment_id),
      title: String(task.title ?? ""),
      difficulty: asDifficulty(task.difficulty),
      context: String(task.context ?? ""),
      question: String(
        task.question || task.prompt || "",
      ),
      why_it_matters: String(task.why_it_matters ?? ""),
      hint: String(task.hint ?? ""),
      sort_order: Number(task.sort_order ?? 0),
    }))
    .sort((a, b) => a.sort_order - b.sort_order);

  const { lms_practice_assignment_tasks: _tasks, ...rest } = row;
  void _tasks;

  return {
    data: {
      id: String(rest.id),
      course_id: String(rest.course_id),
      title: String(rest.title ?? ""),
      background: String(rest.background ?? ""),
      mission: String(rest.mission ?? ""),
      tables_note: String(rest.tables_note ?? ""),
      deliverables: String(rest.deliverables ?? ""),
      setup_guide_title: String(rest.setup_guide_title ?? "Set up BigQuery"),
      setup_guide_url: String(rest.setup_guide_url ?? ""),
      is_published: Boolean(rest.is_published),
      tasks,
    },
    error: null,
  };
}

async function replaceChildren<T extends { id?: string }>(options: {
  assignmentId: string;
  existingIds: Set<string>;
  items: T[];
  table: string;
  toRow: (
    item: T,
    index: number,
  ) => Record<string, unknown>;
}): Promise<PostgrestError | null> {
  const keptIds = new Set(
    options.items
      .map((item) => item.id)
      .filter((id): id is string => Boolean(id && options.existingIds.has(id))),
  );
  const removed = [...options.existingIds].filter((id) => !keptIds.has(id));
  if (removed.length) {
    const { error } = await supabase.from(options.table).delete().in("id", removed);
    if (error) return error;
  }

  const existingRows: Array<Record<string, unknown>> = [];
  const newRows: Array<Record<string, unknown>> = [];

  options.items.forEach((item, index) => {
    const row = options.toRow(item, index);
    if (item.id && options.existingIds.has(item.id)) {
      existingRows.push({ id: item.id, ...row });
    } else {
      newRows.push(row);
    }
  });

  if (existingRows.length) {
    const { error } = await supabase
      .from(options.table)
      .upsert(existingRows, { onConflict: "id" });
    if (error) return error;
  }
  if (newRows.length) {
    const { error } = await supabase.from(options.table).insert(newRows);
    if (error) return error;
  }
  return null;
}

export async function upsertPracticeAssignment(
  courseId: string,
  input: UpsertPracticeAssignmentInput,
): Promise<{
  data: LmsPracticeAssignment | null;
  error: PostgrestError | null;
}> {
  const tasks = input.tasks
    .map((item) => ({
      id: item.id,
      title: item.title.trim(),
      difficulty: item.difficulty,
      context: item.context.trim(),
      question: item.question.trim(),
      why_it_matters: item.why_it_matters.trim(),
      hint: item.hint.trim(),
    }))
    .filter((item) => item.title);

  if (tasks.length === 0) {
    return {
      data: null,
      error: makeError("Add at least one question with a title.", "INVALID_TASKS"),
    };
  }

  const existing = await getPracticeAssignmentByCourseId(courseId);
  if (existing.error) return { data: null, error: existing.error };

  let assignmentId = existing.data?.id;

  const assignmentPayload = {
    title: input.title.trim(),
    background: input.background,
    mission: input.mission,
    tables_note: input.tables_note,
    deliverables: input.deliverables,
    setup_guide_title: input.setup_guide_title.trim() || "Set up BigQuery",
    setup_guide_url: input.setup_guide_url.trim(),
    intro: input.mission.trim() || input.background.trim(),
    is_published: input.is_published,
    updated_at: new Date().toISOString(),
  };

  if (assignmentId) {
    const { error } = await supabase
      .from("lms_practice_assignments")
      .update(assignmentPayload)
      .eq("id", assignmentId);
    if (error) return { data: null, error };
  } else {
    const { data, error } = await supabase
      .from("lms_practice_assignments")
      .insert({
        course_id: courseId,
        ...assignmentPayload,
      })
      .select("id")
      .single();
    if (error || !data) return { data: null, error };
    assignmentId = (data as { id: string }).id;
  }

  const taskError = await replaceChildren({
    assignmentId,
    existingIds: new Set((existing.data?.tasks ?? []).map((t) => t.id)),
    items: tasks,
    table: "lms_practice_assignment_tasks",
    toRow: (item, index) => ({
      assignment_id: assignmentId,
      title: item.title,
      difficulty: item.difficulty,
      context: item.context,
      question: item.question,
      why_it_matters: item.why_it_matters,
      hint: item.hint,
      prompt: item.question,
      sort_order: index,
      updated_at: new Date().toISOString(),
    }),
  });
  if (taskError) return { data: null, error: taskError };

  return getPracticeAssignmentByCourseId(courseId);
}

export async function deletePracticeAssignment(courseId: string): Promise<{
  error: PostgrestError | null;
}> {
  const { error } = await supabase
    .from("lms_practice_assignments")
    .delete()
    .eq("course_id", courseId);
  return { error };
}
