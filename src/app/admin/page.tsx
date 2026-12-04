import { resolveSeason } from "@/lib/seasons";
import { getSeasonReport } from "@/lib/seasonReports";
import { SeasonSelector } from "@/components/SeasonSelector";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/adminAuth";
export const dynamic = "force-dynamic";
import { getSiteSettings } from "@/lib/settings";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { revalidatePath } from "next/cache";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ season?: string }>;
}) {
  await requireAdminPage();
  const params = await searchParams;
  const selection = await resolveSeason(params.season).catch(() => null);
  if (!selection) notFound();
  const { seasons, season } = selection;
  const report = await getSeasonReport(season.id);
  const settings = await getSiteSettings();

  async function updateSettings(formData: FormData) {
    "use server";
    await requireAdminPage();
    const storeClosed = formData.get("store_closed") === "on";
    const message = String(formData.get("store_closed_message") ?? "").trim();
    // Ensure the settings row exists; create or update atomically
    await supabaseAdmin.from("settings").upsert(
      {
        id: 1,
        store_closed: storeClosed,
        store_closed_message: message || null,
      },
      { onConflict: "id" },
    );
    revalidatePath("/"); // update homepage
    revalidatePath("/shop");
    revalidatePath("/product"); // product pages are dynamic; best-effort
    revalidatePath("/admin");
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="mb-2 text-2xl font-semibold">Dashboard</h2>
        <SeasonSelector seasons={seasons} selected={season.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border p-4">
            <div className="text-sm text-muted-foreground">Paid live orders</div>
            <div className="text-2xl font-semibold">{report.orderCount}</div>
          </div>
          <div className="rounded-lg border border-border p-4">
            <div className="text-sm text-muted-foreground">Season revenue</div>
            <div className="text-2xl font-semibold">${(report.revenueCents / 100).toFixed(2)}</div>
          </div>
        </div>
        <div className="mt-4 flex gap-4 text-sm">
          <Link className="underline" href={`/admin/orders?season=${season.id}`}>
            View orders
          </Link>
          <Link className="underline" href={`/admin/reports?season=${season.id}`}>
            View reports
          </Link>
        </div>
      </div>

      <div id="store-controls" className="rounded-lg border border-border bg-card p-4">
        <h3 className="mb-3 text-lg font-semibold">Store Controls</h3>
        <form action={updateSettings} className="space-y-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              name="store_closed"
              defaultChecked={settings.store_closed}
              className="h-4 w-4"
            />
            <span>Close store temporarily</span>
          </label>
          <div>
            <div className="mb-1 text-sm text-muted-foreground">Closure message</div>
            <textarea
              name="store_closed_message"
              defaultValue={
                settings.store_closed_message ??
                "We’re currently closed and will reopen once we restock in the new year!"
              }
              rows={3}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground shadow-sm outline-none ring-0 focus-visible:border-border focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
            />
          </div>
          <div>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition hover:opacity-90"
            >
              Save settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
