import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Entrar ou criar conta | Nutrição diária",
  description:
    "Entre ou crie sua conta para acompanhar refeições, calorias e nutrientes.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-[100dvh] bg-white">{children}</div>;
}
