import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  children: ReactNode;
};

export function LegalDocument({ title, description, children }: Props) {
  return (
    <main className="min-h-[100dvh] bg-[#f2f5f1] px-4 py-8 text-[#1a241f] sm:px-6 sm:py-12">
      <article className="mx-auto max-w-3xl rounded-2xl border border-[#dde5df] bg-white p-5 shadow-sm sm:p-9">
        <header className="border-b border-[#edf1ee] pb-6">
          <Link
            href="/"
            className="text-sm font-black text-[#35634f] hover:underline"
          >
            Nutrição diária
          </Link>
          <h1 className="mt-6 text-3xl font-black tracking-tight">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#718078]">
            {description}
          </p>
        </header>

        <div className="mt-7 space-y-7 text-sm leading-7 text-[#46534b]">
          {children}
        </div>

        <footer className="mt-9 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#edf1ee] pt-5 text-sm font-bold text-[#35634f]">
          <Link href="/privacidade" className="hover:underline">
            Política de Privacidade
          </Link>
          <Link href="/termos" className="hover:underline">
            Termos de Uso
          </Link>
          <Link href="/auth" className="hover:underline">
            Entrar ou criar conta
          </Link>
        </footer>
      </article>
    </main>
  );
}
