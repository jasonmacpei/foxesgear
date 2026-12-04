import Link from "next/link";
import { requireAdminPage } from "@/lib/adminAuth";
import { getHomepageContent } from "@/lib/homepageSettings";
import { HomepageForm } from "./HomepageForm";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  await requireAdminPage();
  const homepage = await getHomepageContent();

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Homepage</h2>
        <Link className="text-sm underline" href="/" target="_blank" rel="noopener">
          View homepage
        </Link>
      </div>
      {homepage ? (
        <HomepageForm {...homepage} />
      ) : (
        <p role="alert">Homepage settings could not be loaded. Refresh to try again.</p>
      )}
    </div>
  );
}
