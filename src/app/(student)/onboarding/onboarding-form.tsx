"use client";

import { useActionState, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import type { OnboardingState } from "./actions";

type Subject = { id: string; name: string; code: string };

export function OnboardingForm({
  subjects,
  action,
}: {
  subjects: Subject[];
  action: (
    state: OnboardingState,
    formData: FormData,
  ) => Promise<OnboardingState>;
}) {
  const english = useMemo(
    () => subjects.find((subject) => subject.code === "ENG"),
    [subjects],
  );
  const others = useMemo(
    () => subjects.filter((subject) => subject.code !== "ENG"),
    [subjects],
  );

  const [selected, setSelected] = useState<string[]>(() =>
    english ? [english.id] : [],
  );
  const [state, formAction, pending] = useActionState(action, {});

  function toggle(id: string) {
    setSelected((current) => {
      if (current.includes(id)) {
        return current.filter((value) => value !== id);
      }
      if (current.length >= 4) return current;
      return [...current, id];
    });
  }

  const remaining = 4 - selected.length;

  return (
    <form action={formAction} className="mt-8">
      <fieldset>
        <legend className="text-[1.0625rem] font-semibold text-ink">
          Subjects ({selected.length} of 4 chosen)
        </legend>
        {english ? (
          <p className="mt-1 text-[0.8125rem] text-ink-muted">
            {english.name} is included in every paper.
          </p>
        ) : null}

        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {english ? <SubjectOption subject={english} checked locked /> : null}
          {others.map((subject) => (
            <SubjectOption
              key={subject.id}
              subject={subject}
              checked={selected.includes(subject.id)}
              disabled={!selected.includes(subject.id) && remaining === 0}
              onToggle={() => toggle(subject.id)}
            />
          ))}
        </div>
      </fieldset>

      {selected.map((id) => (
        <input key={id} type="hidden" name="subjectIds" value={id} />
      ))}

      {state.error ? <FieldError>{state.error}</FieldError> : null}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button
          type="submit"
          size="lg"
          disabled={pending || selected.length !== 4}
        >
          {pending ? "Saving" : "Save subjects"}
        </Button>
        <p className="text-[0.8125rem] text-ink-muted">
          {remaining > 0
            ? `Choose ${remaining} more subject${remaining === 1 ? "" : "s"}.`
            : "Ready. The short diagnostic comes next."}
        </p>
      </div>
    </form>
  );
}

function SubjectOption({
  subject,
  checked,
  disabled = false,
  locked = false,
  onToggle,
}: {
  subject: Subject;
  checked: boolean;
  disabled?: boolean;
  locked?: boolean;
  onToggle?: () => void;
}) {
  return (
    <label
      className={[
        "flex min-h-16 cursor-pointer items-center gap-3 rounded-[18px] px-5 shadow-[var(--shadow-soft)] transition-colors",
        checked ? "bg-primary-tint" : "bg-surface hover:bg-surface-muted",
        disabled ? "cursor-not-allowed opacity-50" : "",
      ].join(" ")}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled || locked}
        onChange={onToggle}
        className="size-5 accent-[var(--primary)]"
      />
      <span className="text-[1.0625rem] font-medium text-ink">
        {subject.name}
      </span>
      {locked ? (
        <span className="ml-auto text-[0.8125rem] text-ink-muted">Required</span>
      ) : null}
    </label>
  );
}
