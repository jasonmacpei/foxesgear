import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { ProductListing } from "@/components/ProductListing";
import { requireAdminPage } from "@/lib/adminAuth";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

type Props = { params: Promise<{ id: string }> };

export default async function AdminProductPreviewPage({ params }: Props) {
  await requireAdminPage();
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id, name, slug, description, image_url")
    .eq("id", id)
    .maybeSingle();

  if (!product) {
    return (
      <div className="space-y-3">
        <Link href="/admin/products" className="text-sm underline">
          Back to products
        </Link>
        <p role="alert">
          {productError ? "The listing could not load. Refresh to retry." : "Product not found."}
        </p>
      </div>
    );
  }

  const { data: variants, error: variantsError } = await supabase
    .from("product_variants")
    .select("id, size_value, color_value, price_cents, active")
    .eq("product_id", product.id);
  const lowestPriceCents = (variants ?? []).reduce<number | null>(
    (lowest, variant) =>
      lowest === null ? variant.price_cents : Math.min(lowest, variant.price_cents),
    null,
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link href={`/admin/products/${product.id}`} className="text-sm underline">
          Back to edit product
        </Link>
        <h2 className="text-2xl font-semibold">Listing preview</h2>
        <p className="text-sm text-muted-foreground">Showing the saved product and variants.</p>
        {variantsError && (
          <p role="alert" className="text-sm">
            Prices and variants could not load. Refresh to retry.
          </p>
        )}
      </div>
      <section aria-labelledby="shop-card-heading" className="space-y-3">
        <h3 id="shop-card-heading" className="font-semibold">
          Shop card
        </h3>
        <div className="max-w-sm">
          <ProductCard
            name={product.name}
            slug={product.slug}
            description={product.description}
            imageUrl={product.image_url}
            lowestPriceCents={lowestPriceCents}
            preview
          />
        </div>
      </section>
      <section
        aria-labelledby="product-page-heading"
        className="space-y-3 border-t border-border pt-5"
      >
        <h3 id="product-page-heading" className="font-semibold">
          Product page
        </h3>
        <ProductListing
          product={product}
          variants={(variants ?? []).filter((variant) => variant.active)}
          preview
        />
      </section>
    </div>
  );
}
