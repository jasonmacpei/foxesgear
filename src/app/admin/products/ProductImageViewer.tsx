"use client";

import { useId, useRef } from "react";
import { Button } from "@/components/ui/Button";

export function ProductImageViewer({ imageUrl, name }: { imageUrl: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        className="flex cursor-zoom-in flex-col items-start gap-1.5 rounded-md text-xs underline focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => dialog.current?.showModal()}
      >
        {/* Use the uploaded image directly, including in the original-size view. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt=""
          className="h-24 w-24 rounded-md border border-border object-cover"
        />
        View full-size image
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto max-h-[calc(100dvh-2rem)] w-max max-w-[calc(100vw-2rem)] overflow-auto rounded-lg border border-border bg-background p-4 text-foreground backdrop:bg-black/70"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id={titleId} className="text-base font-semibold">
            Product image
          </h2>
          <Button type="button" variant="outline" size="sm" onClick={() => dialog.current?.close()}>
            Close image
          </Button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={name || "Product image"}
          className="mx-auto h-auto max-h-[calc(100dvh-10rem)] w-auto max-w-full object-contain"
        />
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm underline"
        >
          Open original image in new tab
        </a>
      </dialog>
    </>
  );
}
