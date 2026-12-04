import "server-only";
import { createSupabaseServerClient } from "./supabaseServer";

export type ProductVariantOption = {
  id: number;
  kind: "color" | "size";
  label: string;
  selected_by_default: boolean;
};

export async function getProductVariantOptions() {
  const client = await createSupabaseServerClient();
  const { data, error } = await client
    .from("product_variant_options")
    .select("id, kind, label, selected_by_default")
    .order("id")
    .returns<ProductVariantOption[]>();

  return error ? null : data;
}
