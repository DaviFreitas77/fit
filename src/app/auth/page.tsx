import type { Viewport } from "next";
import { auth } from "@/lib/auth";
import AuthPage from "@/app/pages/auth-page";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const instant = false;

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default async function Page() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect("/");
  }

  return <AuthPage />;
}
