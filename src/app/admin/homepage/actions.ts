"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getAdminAccess } from "@/lib/adminAuth";
import { homepageFields, homepageLogoMaxBytes } from "@/lib/homepageContent";
import { homepageImageBucket } from "@/lib/homepageSettings";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

function getLogoFormat(image: Buffer) {
  if (image.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") {
    return { extension: "png", mimeType: "image/png" };
  }
  if (image.subarray(0, 3).toString("hex") === "ffd8ff") {
    return { extension: "jpg", mimeType: "image/jpeg" };
  }
  if (image.toString("ascii", 0, 4) === "RIFF" && image.toString("ascii", 8, 12) === "WEBP") {
    return { extension: "webp", mimeType: "image/webp" };
  }
  return null;
}

export async function saveHomepage(form: FormData): Promise<{ error?: string }> {
  const access = await getAdminAccess();
  if (!access.user) return { error: "Sign in with an admin account to save the homepage." };

  const copy: Record<string, string> = {};
  for (const { name, label, required, maxLength } of homepageFields) {
    const field = form.get(name);
    const value = typeof field === "string" ? field.trim() : "";
    if (required && !value) return { error: `${label} is required.` };
    if (value.length > maxLength)
      return { error: `${label} must be ${maxLength} characters or fewer.` };
    copy[name] = value;
  }

  const update: { id: number; homepage_copy: typeof copy; homepage_logo_path?: string | null } = {
    id: 1,
    homepage_copy: copy,
  };
  const logo = form.get("logo");
  const useOriginalLogo = form.get("useOriginalLogo") === "on";
  if (logo instanceof File && logo.size > 0) {
    if (useOriginalLogo) return { error: "Choose either a replacement logo or the original logo." };
    if (logo.size > homepageLogoMaxBytes)
      return { error: "Choose a logo that is 3 MB or smaller." };
    const image = await logo.arrayBuffer();
    const format = getLogoFormat(Buffer.from(image));
    if (!format) return { error: "Choose a PNG, JPG, or WebP image." };

    const path = `homepage/${randomUUID()}.${format.extension}`;
    const { error } = await supabaseAdmin.storage.from(homepageImageBucket).upload(path, image, {
      contentType: format.mimeType,
      cacheControl: "3600",
    });
    if (error) return { error: "The logo could not be uploaded. Try again." };
    update.homepage_logo_path = path;
  } else if (useOriginalLogo) {
    update.homepage_logo_path = null;
  }

  const { error } = await supabaseAdmin.from("settings").upsert(update, { onConflict: "id" });
  if (error) return { error: "The homepage could not be saved. Try again." };

  revalidatePath("/");
  revalidatePath("/admin/homepage");
  return {};
}
