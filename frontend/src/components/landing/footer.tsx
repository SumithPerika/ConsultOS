import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";

const links = [
  { label: "Product", href: "#product" },
  { label: "Solutions", href: "#solutions" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-zinc-950/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-[0.2em] text-zinc-100 uppercase">ConsultOS</p>
              <p className="text-xs text-zinc-400">The premium OS for modern consulting</p>
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap gap-4 text-sm text-zinc-400">
          {links.map((link) => (
            <Link key={link.label} href={link.href} className="transition hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>

        <a
          href="#"
          className="inline-flex items-center gap-2 text-sm text-zinc-300 transition hover:text-white"
        >
          Back to top
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </footer>
  );
}
