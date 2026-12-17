import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Acompanhe calorias e nutrientes | Nutrição diária",
  description:
    "Registre suas refeições e acompanhe calorias e nutrientes em um só lugar.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#f2f5f1",
  viewportFit: "cover",
};

export default function HomeLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-[100dvh] bg-[#f2f5f1]">{children}</div>;
}
