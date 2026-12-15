"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const SECTIONS = [
  {
    title: "Interní",
    items: [
      { href: "/clenove", icon: "👥", label: "Členové", badge: "Seznam a kontakty" },
      { href: "/technika", icon: "🚒", label: "Technika", badge: "Správce vozového parku" },
      { href: "/pokladna", icon: "💰", label: "Pokladna", badge: "Finance sboru" },
      { href: "/mentor", icon: "🧠", label: "Mentor", badge: "Úkoly a termíny vedení" },
    ],
  },
  {
    title: "Externí",
    items: [
      { href: "/", icon: "📌", label: "Nástěnka", badge: "Aktuality a brigády" },
      { href: "/souteze", icon: "🏆", label: "Soutěže", badge: "Kalendář a výsledky" },
      { href: "/kronika", icon: "📖", label: "Kronika", badge: "Digitální paměť" },
      { href: "/pozvanky", icon: "✉️", label: "Pozvánky", badge: "Akce od jiných sborů" },
      { href: "/bazar", icon: "🔄", label: "Mezisborový bazar", badge: "Nákup a prodej techniky" },
    ],
  },
  {
    title: "Osobní",
    items: [{ href: "/prukazka", icon: "🪪", label: "Průkazka", badge: "Člen sboru" }],
  },
];

const ITEMS = SECTIONS.flatMap((s) => s.items);

function activeItem(pathname: string) {
  return ITEMS.find((i) => (i.href === "/" ? pathname === "/" : pathname.startsWith(i.href))) ?? ITEMS[4];
}

export function Shell({ sborName, userName, children }: { sborName: string; userName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const active = activeItem(pathname);

  async function signOut() {
    await authClient.signOut();
    window.location.replace("/auth/sign-in");
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      <nav
        aria-label="Hlavní menu"
        data-open={open}
        className="fixed inset-y-0 left-0 z-20 flex w-60 -translate-x-full flex-col border-r-4 border-white bg-hasic transition-transform duration-200 data-[open=true]:translate-x-0 md:static md:w-[250px] md:translate-x-0"
      >
        <div className="border-b-2 border-black/10 px-4 pt-[18px] pb-3.5 text-center">
          <div className="text-[22px] font-extrabold tracking-tight text-white">🔥 Floriánek</div>
          <div className="mt-1 text-[11px] font-semibold text-zluta">{sborName}</div>
        </div>
        <div className="flex-1 overflow-y-auto py-1.5">
          {SECTIONS.map((section) => {
            const isCollapsed = collapsed.includes(section.title);
            return (
              <div key={section.title}>
                <button
                  onClick={() =>
                    setCollapsed((c) => (isCollapsed ? c.filter((t) => t !== section.title) : [...c, section.title]))
                  }
                  className="mt-1.5 flex w-full items-center justify-between px-4 pt-3 pb-1 text-[10px] font-bold tracking-[0.8px] text-white/60 uppercase hover:text-white"
                >
                  {section.title}
                  <span className={isCollapsed ? "-rotate-90" : ""}>▾</span>
                </button>
                {!isCollapsed &&
                  section.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-2.5 border-l-4 py-[9px] pr-4 pl-6 text-[13px] ${
                        item === active
                          ? "border-zluta bg-white font-semibold text-hasic"
                          : "border-transparent text-white/85 hover:bg-white/15 hover:text-white"
                      }`}
                    >
                      <span className="w-5 text-center text-[15px]">{item.icon}</span>
                      {item.label}
                    </Link>
                  ))}
              </div>
            );
          })}
        </div>
        <div className="px-4 pt-2.5 pb-6 text-center text-[10px] text-white/50">
          <Link href="/o-demu" className="mb-1 block text-xs text-white/80 underline hover:text-white">
            O tomto demu
          </Link>
          <button onClick={signOut} className="mb-2 text-xs text-white/80 underline hover:text-white">
            Odhlásit
          </button>
          <div>Floriánek — SDH systém</div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[repeating-linear-gradient(90deg,#fff_0,#fff_10px,#CC2222_10px,#CC2222_20px)]" />
      </nav>
      {open && <div className="fixed inset-0 z-10 bg-black/45 md:hidden" onClick={() => setOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 items-center justify-between gap-2 border-t-4 border-hasic-dark bg-hasic px-4 py-3 md:px-[22px]">
          <div className="flex min-w-0 items-center gap-1">
            <button aria-label="Menu" onClick={() => setOpen(true)} className="pr-3 text-xl text-white md:hidden">
              ☰
            </button>
            <h1 className="truncate text-[17px] font-semibold text-white">{active.label === "Průkazka" ? "Digitální průkazka" : active.label}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-white/20 px-2.5 py-1 text-[11px] text-zluta sm:inline">{active.badge}</span>
            <span className="rounded-full bg-black/15 px-3 py-1 text-[13px] font-semibold whitespace-nowrap text-white">👤 {userName}</span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-[22px]">
          <div className="mx-auto max-w-4xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
