"use client";

import type { ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/atoms/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type {
  PracticeAssignmentDifficulty,
  PracticeAssignmentFormValues,
} from "@/schemas/practice-assignment-schema";

const inputClassName =
  "flex h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

type PracticeAssignmentEditorProps = {
  value: PracticeAssignmentFormValues;
  onChange: (value: PracticeAssignmentFormValues) => void;
  disabled?: boolean;
};

function FieldLabel({ children }: { children: ReactNode }) {
  return <label className="text-sm font-medium">{children}</label>;
}

export function PracticeAssignmentEditor({
  value,
  onChange,
  disabled = false,
}: PracticeAssignmentEditorProps) {
  const update = (patch: Partial<PracticeAssignmentFormValues>) => {
    onChange({ ...value, ...patch });
  };

  const updateTask = (
    index: number,
    patch: Partial<PracticeAssignmentFormValues["tasks"][number]>,
  ) => {
    const tasks = value.tasks.map((item, i) =>
      i === index ? { ...item, ...patch } : item,
    );
    update({ tasks });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <FieldLabel>Title</FieldLabel>
          <input
            className={inputClassName}
            value={value.title}
            disabled={disabled}
            onChange={(event) => update({ title: event.target.value })}
          />
        </div>
        <div className="flex items-end pb-1">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border"
              checked={value.is_published}
              disabled={disabled}
              onChange={(event) =>
                update({ is_published: event.target.checked })
              }
            />
            Published on LMS
          </label>
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-border p-4">
        <div>
          <p className="text-sm font-medium">Brief</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Background, mission, tables, and deliverables.
          </p>
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Background</FieldLabel>
          <Textarea
            rows={4}
            value={value.background}
            disabled={disabled}
            onChange={(event) => update({ background: event.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Your mission</FieldLabel>
          <Textarea
            rows={3}
            value={value.mission}
            disabled={disabled}
            onChange={(event) => update({ mission: event.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Tables you&apos;ll use most</FieldLabel>
          <input
            className={inputClassName}
            value={value.tables_note}
            disabled={disabled}
            placeholder="users, orders, order_items, …"
            onChange={(event) => update({ tables_note: event.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Deliverables</FieldLabel>
          <Textarea
            rows={4}
            value={value.deliverables}
            disabled={disabled}
            placeholder="One bullet per line…"
            onChange={(event) => update({ deliverables: event.target.value })}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-border p-4">
        <div>
          <p className="text-sm font-medium">Setup guide</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Shown early on the course page (before lessons) and again on the
            practice hub. Leave URL blank to hide.
          </p>
        </div>
        <div className="space-y-1.5">
          <FieldLabel>Title</FieldLabel>
          <input
            className={inputClassName}
            value={value.setup_guide_title}
            disabled={disabled}
            onChange={(event) =>
              update({ setup_guide_title: event.target.value })
            }
          />
        </div>
        <div className="space-y-1.5">
          <FieldLabel>PDF / PPT URL</FieldLabel>
          <input
            className={`${inputClassName} font-mono text-xs`}
            value={value.setup_guide_url}
            disabled={disabled}
            placeholder="/guides/bigquery-setup.pdf"
            onChange={(event) =>
              update({ setup_guide_url: event.target.value })
            }
          />
          <p className="text-xs text-muted-foreground">
            Local LMS path{" "}
            <span className="font-mono">/guides/bigquery-setup.pdf</span> is
            served only to entitled learners (not publicly). External URLs work
            after entitlement too.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-sm font-medium">Questions</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Context, question, why it matters, and hint — Intermediate then
            Advanced.
          </p>
        </div>
        {value.tasks.map((task, index) => (
          <Card key={task.id ?? `task-${index}`} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold">Question {index + 1}</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={disabled}
                onClick={() =>
                  update({
                    tasks: value.tasks.filter((_, i) => i !== index),
                  })
                }
                aria-label={`Remove question ${index + 1}`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <FieldLabel>Title</FieldLabel>
                <input
                  className={inputClassName}
                  value={task.title}
                  disabled={disabled}
                  onChange={(event) =>
                    updateTask(index, { title: event.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <FieldLabel>Difficulty</FieldLabel>
                <select
                  className={inputClassName}
                  value={task.difficulty}
                  disabled={disabled}
                  onChange={(event) =>
                    updateTask(index, {
                      difficulty: event.target
                        .value as PracticeAssignmentDifficulty,
                    })
                  }
                >
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <FieldLabel>Context</FieldLabel>
              <Textarea
                rows={3}
                value={task.context}
                disabled={disabled}
                onChange={(event) =>
                  updateTask(index, { context: event.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <FieldLabel>Question</FieldLabel>
              <Textarea
                rows={5}
                value={task.question}
                disabled={disabled}
                onChange={(event) =>
                  updateTask(index, { question: event.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <FieldLabel>Why it matters</FieldLabel>
              <Textarea
                rows={2}
                value={task.why_it_matters}
                disabled={disabled}
                onChange={(event) =>
                  updateTask(index, { why_it_matters: event.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <FieldLabel>Hint</FieldLabel>
              <Textarea
                rows={3}
                value={task.hint}
                disabled={disabled}
                onChange={(event) =>
                  updateTask(index, { hint: event.target.value })
                }
              />
            </div>
          </Card>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() =>
            update({
              tasks: [
                ...value.tasks,
                {
                  title: `Question ${value.tasks.length + 1}`,
                  difficulty: "intermediate",
                  context: "",
                  question: "",
                  why_it_matters: "",
                  hint: "",
                },
              ],
            })
          }
        >
          <Plus className="h-4 w-4" />
          Add question
        </Button>
      </div>
    </div>
  );
}
