import type { Metadata } from "next";
import { logout } from "@/actions/auth";
import { resources } from "@/config/resources";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import { AdminLayoutClient } from "./AdminLayoutClient";

export const dynamic = "force-dynamic";

// PWA metadata lives only in the logged-in admin panel (middleware gates /admin).
export const metadata: Metadata = {
  appleWebApp: { capable: true, statusBarStyle: "default" },
  icons: { apple: [{ url: "/pwa-icon/apple", sizes: "180x180", type: "image/png" }] },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* use-credentials: the manifest is behind auth, so the browser must send the session cookie */}
      <link rel="manifest" href="/admin/app.webmanifest" crossOrigin="use-credentials" />
      <AdminLayoutClient resources={resources} logoutAction={logout}>
        {children}
      </AdminLayoutClient>
      <ServiceWorkerRegister />
      <InstallPrompt />
    </>
  );
}
