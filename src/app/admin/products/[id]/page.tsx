import Link from "next/link";
import { requireAdminPage } from "@/lib/adminAuth";
import { supabase } from "@/lib/supabaseClient";
import { getProductVariantOptions } from "@/lib/productVariantOptions";
import { ProductForm } from "../ProductForm";
import { VariantManager } from "../VariantManager";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditProductPage({ params }: Props) {
  await requireAdminPage();
  const { id } = await params;
  const { data: product } = await supabase
    .from("products")
    .select("id, name, slug, description, image_url, active, sort_order")
    .eq("id", id)
    .single();

  if (!product) {
    return <div className="rounded-md border border-border p-4 text-sm">Product not found.</div>;
  }

  const variantOptions = await getProductVariantOptions();
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-2xl font-semibold">Edit product</h2>
        <Link
          href={`/admin/products/${product.id}/preview`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted"
          title="Opens the saved listing in a new tab"
        >
          Preview listing
        </Link>
      </div>
      <ProductForm initial={product as any} />
      <VariantManager productId={product.id} options={variantOptions ?? []} />
    </div>
  );
}


