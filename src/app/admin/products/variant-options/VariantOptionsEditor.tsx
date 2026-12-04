"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ProductVariantOption } from "@/lib/productVariantOptions";
import { supabase } from "@/lib/supabaseClient";

const groups = [
  { kind: "color", title: "Colours", singular: "colour", example: "e.g. Navy" },
  { kind: "size", title: "Sizes", singular: "size", example: "e.g. Adult XXXL" },
] as const;

type Kind = ProductVariantOption["kind"];

export function VariantOptionsEditor({ options }: { options: ProductVariantOption[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>();

  function save(event: FormEvent<HTMLFormElement>, kind: Kind, option?: ProductVariantOption) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const label = String(formData.get("label") ?? "").trim();
    const selectedByDefault = formData.has("selected_by_default");
    if (!label) {
      setFeedback({ text: "Enter a name for the option.", error: true });
      return;
    }

    setFeedback(undefined);
    startTransition(async () => {
      const table = supabase.from("product_variant_options");
      const values = { label, selected_by_default: selectedByDefault };
      const query = option
        ? table
            .update(values)
            .eq("id", option.id)
            .eq("label", option.label)
            .eq("selected_by_default", option.selected_by_default)
        : table.insert({ kind, ...values });
      const { data, error } = await query.select("id").maybeSingle();
      if (error?.code === "23505") {
        setFeedback({ text: `“${label}” is already on this list.`, error: true });
      } else if (error) {
        setFeedback({ text: "Could not save the option. Please try again.", error: true });
      } else if (!data) {
        setFeedback({
          text: "This option changed in another session. Review the refreshed list.",
          error: true,
        });
        router.refresh();
      } else {
        if (!option) form.reset();
        setFeedback({ text: option ? `Saved “${label}”.` : `Added “${label}”.` });
        router.refresh();
      }
    });
  }

  function remove(option: ProductVariantOption) {
    setFeedback(undefined);
    startTransition(async () => {
      const { data, error } = await supabase
        .from("product_variant_options")
        .delete()
        .eq("id", option.id)
        .eq("label", option.label)
        .eq("selected_by_default", option.selected_by_default)
        .select("id")
        .maybeSingle();
      if (error) {
        setFeedback({ text: "Could not delete the option. Please try again.", error: true });
        return;
      }
      setFeedback(
        data
          ? { text: `Deleted “${option.label}”.` }
          : {
              text: "This option changed in another session. Review the refreshed list.",
              error: true,
            },
      );
      router.refresh();
    });
  }

  return (
    <>
      <p
        role={feedback?.error ? "alert" : "status"}
        className={`min-h-5 text-sm ${feedback?.error ? "text-red-700 dark:text-red-400" : ""}`}
      >
        {feedback?.text}
      </p>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        {groups.map(({ kind, title, singular, example }) => {
          const rows = options.filter((option) => option.kind === kind);
          return (
            <section
              key={kind}
              aria-labelledby={`${kind}-options`}
              className="space-y-3 rounded-lg border border-border p-4"
            >
              <h3 id={`${kind}-options`} className="font-semibold">
                {title}
              </h3>
              <form onSubmit={(event) => save(event, kind)}>
                <fieldset disabled={pending} className="flex flex-wrap items-center gap-2">
                  <Input
                    name="label"
                    aria-label={`New ${singular}`}
                    placeholder={example}
                    maxLength={80}
                    required
                    className="h-8 min-w-28 flex-1 text-sm"
                  />
                  <Button type="submit" size="sm">
                    Add {singular}
                  </Button>
                </fieldset>
              </form>
              <p className="text-xs text-muted-foreground">
                Default options are preselected for new products.
              </p>
              {rows.length === 0 && (
                <p className="text-sm text-muted-foreground">No {title.toLowerCase()} yet.</p>
              )}
              <ul className="divide-y divide-border">
                {rows.map((option) => (
                  <li
                    key={`${option.id}:${option.label}:${option.selected_by_default}`}
                    className="py-2"
                  >
                    <form onSubmit={(event) => save(event, kind, option)}>
                      <fieldset disabled={pending} className="flex flex-wrap items-center gap-2">
                        <Input
                          name="label"
                          aria-label={`Name for ${option.label}`}
                          defaultValue={option.label}
                          maxLength={80}
                          required
                          className="h-8 min-w-28 flex-1 text-sm"
                        />
                        <label className="flex items-center gap-1.5 text-sm">
                          <input
                            type="checkbox"
                            name="selected_by_default"
                            defaultChecked={option.selected_by_default}
                            aria-label={`Select ${option.label} by default`}
                          />
                          Default
                        </label>
                        <Button
                          type="submit"
                          size="sm"
                          variant="outline"
                          aria-label={`Save ${option.label}`}
                        >
                          Save
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          aria-label={`Delete ${option.label}`}
                          onClick={() => remove(option)}
                        >
                          Delete
                        </Button>
                      </fieldset>
                    </form>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
