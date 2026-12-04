import { ProductPurchaseOptions, type ListingVariant } from "./ProductPurchaseOptions";

type ListingProduct = { name: string; description: string | null; image_url: string | null };

export function ProductListing({
  product,
  variants,
  preview = false,
}: {
  product: ListingProduct;
  variants: ListingVariant[];
  preview?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      <div>
        <div className="aspect-square w-full overflow-hidden rounded-lg bg-muted">
          {product.image_url && (
            // The same merchant-uploaded image URL is used by the shop and preview.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-contain"
            />
          )}
        </div>
      </div>
      <div>
        <h2 className="mb-2 text-2xl font-semibold tracking-tight">{product.name}</h2>
        {product.description && (
          <p className="mb-6 max-w-2xl text-muted-foreground">{product.description}</p>
        )}
        <ProductPurchaseOptions productName={product.name} variants={variants} preview={preview} />
      </div>
    </div>
  );
}
