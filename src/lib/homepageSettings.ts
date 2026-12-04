import "server-only";
import { defaultHomepageCopy, defaultHomepageLogo, homepageFields } from "./homepageContent";
import { supabaseAdmin } from "./supabaseAdmin";

export const homepageImageBucket = "product-images";

export async function getHomepageContent() {
  const { data, error } = await supabaseAdmin
    .from("settings")
    .select("homepage_copy, homepage_logo_path")
    .eq("id", 1)
    .maybeSingle();
  if (error) return null;

  const copy = { ...defaultHomepageCopy };
  for (const { name, required } of homepageFields) {
    const saved = data?.homepage_copy?.[name];
    if (typeof saved === "string" && (!required || saved.trim())) copy[name] = saved;
  }

  const logoPath = data?.homepage_logo_path;
  const logoUrl = logoPath
    ? supabaseAdmin.storage.from(homepageImageBucket).getPublicUrl(logoPath).data.publicUrl
    : defaultHomepageLogo;
  return { copy, logoUrl, hasCustomLogo: Boolean(logoPath) };
}
