"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { homepageFields, homepageLogoMaxBytes, type HomepageCopy } from "@/lib/homepageContent";
import { saveHomepage } from "./actions";

export function HomepageForm({
  copy,
  logoUrl,
  hasCustomLogo,
}: {
  copy: HomepageCopy;
  logoUrl: string;
  hasCustomLogo: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const logoInput = form.elements.namedItem("logo");
    const logo = logoInput instanceof HTMLInputElement ? logoInput.files?.[0] : undefined;
    if (!logo) data.delete("logo");
    if (logo?.size === 0) {
      setStatus({ text: "Choose a PNG, JPG, or WebP image.", error: true });
      return;
    }
    if (logo && logo.size > homepageLogoMaxBytes) {
      setStatus({ text: "Choose a logo that is 3 MB or smaller.", error: true });
      return;
    }

    setStatus(null);
    startTransition(async () => {
      try {
        const result = await saveHomepage(data);
        if (result.error) {
          setStatus({ text: result.error, error: true });
          return;
        }
        if (logoInput instanceof HTMLInputElement) logoInput.value = "";
        setStatus({ text: "Homepage published." });
      } catch {
        setStatus({ text: "The homepage could not be saved. Try again.", error: true });
      }
    });
  }

  return (
    <form method="post" onSubmit={onSubmit} className="rounded-lg border border-border bg-card p-4 sm:p-6">
      <fieldset disabled={pending} className="min-w-0 space-y-5">
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={logoUrl}
            alt="Current homepage logo"
            className="h-24 max-w-full object-contain"
          />
          <label className="block text-sm font-medium" htmlFor="homepage-logo">
            Replace homepage logo
          </label>
          <Input
            id="homepage-logo"
            name="logo"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-describedby="homepage-logo-formats"
          />
          <p id="homepage-logo-formats" className="text-sm text-muted-foreground">
            PNG, JPG, or WebP up to 3 MB.
          </p>
          {hasCustomLogo && (
            <label className="flex items-center gap-2 text-sm">
              <input key={logoUrl} name="useOriginalLogo" type="checkbox" /> Use original Foxes logo
            </label>
          )}
        </div>
        {homepageFields.map(({ name, label, maxLength, required }) => (
          <label key={name} className="block space-y-1 text-sm font-medium">
            <span>{label}</span>
            {required ? (
              <Input name={name} defaultValue={copy[name]} maxLength={maxLength} required />
            ) : (
              <textarea
                name={name}
                defaultValue={copy[name]}
                maxLength={maxLength}
                rows={2}
                className="block w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              />
            )}
          </label>
        ))}
        <p className="text-sm text-muted-foreground">
          Edit the closure message under{" "}
          <Link className="underline" href="/admin#store-controls">
            Store Controls
          </Link>
          .
        </p>
        <Button type="submit">{pending ? "Publishing…" : "Publish homepage"}</Button>
      </fieldset>
      {status && (
        <p className="mt-3 text-sm" role={status.error ? "alert" : "status"}>
          {status.text}
        </p>
      )}
    </form>
  );
}
