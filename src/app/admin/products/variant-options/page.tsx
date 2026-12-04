import Link from "next/link";
import { requireAdminPage } from "@/lib/adminAuth";
import { getProductVariantOptions } from "@/lib/productVariantOptions";
import { VariantOptionsEditor } from "./VariantOptionsEditor";

export default async function VariantOptionsPage() {
  await requireAdminPage();
  const options = await getProductVariantOptions();

  return (
    <div className="space-y-4">
      <Link href="/admin/products" className="text-sm underline">
        Back to products
      </Link>
      <div>
        <h2 className="text-2xl font-semibold">Variant options</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage the colours and sizes available when creating variants. Edit a product to change
          its existing variants.
        </p>
      </div>
      {options ? (
        <VariantOptionsEditor options={options} />
      ) : (
        <p role="alert" className="text-sm">
          Variant options could not load. Refresh to retry.
        </p>
      )}
    </div>
  );
}
