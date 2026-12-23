import { createClient } from "@/lib/supabase/server";
import { getSiteSettings } from "@/lib/queries";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

/**
 * Web app manifest, served only to a logged-in user.
 * Without a manifest the browser won't offer to install the site, so public
 * visitors never get the install option.
 */
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Response("Unauthorized", { status: 401 });

  let name = siteConfig.name;
  try {
    name = (await getSiteSettings()).name ?? name;
  } catch {
    // Fall back to static config.
  }

  const manifest = {
    id: "/admin",
    name: `${name} – Portfolio`,
    short_name: name.split(" ")[0] || "Portfolio",
    description: "Manage your portfolio.",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#F6F7F9",
    theme_color: "#2F4BFF",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/maskable", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Dashboard", url: "/admin" },
      { name: "Anime", url: "/admin/anime" },
      { name: "Settings", url: "/admin/settings" },
      { name: "View site", url: "/" },
    ],
  };

  return new Response(JSON.stringify(manifest), {
    headers: {
      "Content-Type": "application/manifest+json",
      "Cache-Control": "private, no-store",
    },
  });
}
