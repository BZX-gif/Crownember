import Link from "next/link";
import { Brand } from "@/components/brand";
import { Bloom } from "@/components/flower";

const EXPLORE = [
  { href: "/", label: "Feed" },
  { href: "/forum", label: "Forum" },
  { href: "/chat", label: "Rooms" },
  { href: "/messages", label: "Messages" },
  { href: "/groups", label: "Groups" },
  { href: "/players", label: "People" },
];

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-line pb-[calc(4.25rem+env(safe-area-inset-bottom))] md:pb-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(560px_160px_at_50%_0%,rgba(255,61,110,0.16),transparent_70%)]"
      />
      <div className="page-shell relative grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Brand size={28} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
            Where the wild web blooms. A global community for conversations
            worth returning to — a permanent forum, ephemeral rooms, and
            people you actually want to know.
          </p>
          <div className="mt-5 flex items-end gap-2" aria-hidden="true">
            <Bloom size={26} variant="pink" />
            <Bloom size={18} variant="flame" delay={0.25} />
            <Bloom size={32} variant="gold" delay={0.5} />
          </div>
          <p className="mono-meta mt-4">Built without advertising. Free to join.</p>
        </div>

        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-4 space-y-2.5">
            {EXPLORE.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-royal"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow">Principles</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted">
            <li>Real people, real conversations.</li>
            <li>No invented activity or engagement.</li>
            <li>Privacy and moderation by default.</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="page-shell flex flex-col items-center justify-between gap-2 py-5 text-center sm:flex-row sm:text-left">
          <p className="mono-meta">
            © {new Date().getFullYear()} BlazeZoneX · Where the wild web blooms
          </p>
          <p className="mono-meta">Server-verified actions · Rate-limited by design</p>
        </div>
      </div>
    </footer>
  );
}
