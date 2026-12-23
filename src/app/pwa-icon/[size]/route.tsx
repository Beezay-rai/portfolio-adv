import { getSiteSettings } from "@/lib/queries";
import { siteConfig } from "@/config/site";
import { initialsFrom, renderIcon } from "@/lib/pwa-icon";

const SIZES: Record<string, { size: number; maskable: boolean }> = {
  "192": { size: 192, maskable: false },
  "512": { size: 512, maskable: false },
  maskable: { size: 512, maskable: true },
  // iOS home-screen icon (iOS applies its own rounded mask).
  apple: { size: 180, maskable: true },
};

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  const spec = SIZES[size];
  if (!spec) return new Response("Not found", { status: 404 });

  let name = siteConfig.name;
  try {
    name = (await getSiteSettings()).name ?? name;
  } catch {
    // Use the static config name.
  }

  const res = renderIcon({ ...spec, initials: initialsFrom(name) });
  res.headers.set("Cache-Control", "public, max-age=86400, stale-while-revalidate=604800");
  return res;
}
