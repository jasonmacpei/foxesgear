import { requireAdminPage } from "@/lib/adminAuth";
import { getProductVariantOptions } from "@/lib/productVariantOptions";
import { ProductForm } from "../ProductForm";

export default async function AdminNewProductPage() {
  await requireAdminPage();
  const variantOptions = await getProductVariantOptions();
  return (
    <div>
      <h2 className="mb-4 text-2xl font-semibold">New product</h2>
      <ProductForm variantOptions={variantOptions} />
    </div>
  );
}


