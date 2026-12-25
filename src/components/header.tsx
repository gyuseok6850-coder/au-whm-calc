"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { routesIn } from "@/config/routes";
import { site } from "@/config/site";

const calculators = routesIn("calculator");
const guides = routesIn("guide");

export function Header() {
  const pathname = usePathname();
  // 메뉴를 연 경로를 기억해 두면, 다른 페이지로 이동했을 때 저절로 닫힌다.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  const link = (path: string, label: string) => (
    <Link
      key={path}
      href={path}
      aria-current={pathname === path ? "page" : undefined}
      onClick={() => setOpenOn(null)}
      className="flex min-h-11 items-center hover:text-net aria-[current=page]:font-semibold aria-[current=page]:text-net"
    >
      {label}
    </Link>
  );

  return (
    <header
      className="border-b border-line bg-sheet"
      onKeyDown={(event) => event.key === "Escape" && setOpenOn(null)}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="flex min-h-14 items-center text-lg font-bold tracking-tight">
          {site.name}
        </Link>
        <nav aria-label="계산기" className="hidden gap-6 text-[0.9375rem] md:flex">
          {calculators.map((route) => link(route.path, route.label))}
        </nav>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
          className="-mr-2 min-h-11 px-2 font-medium md:hidden"
        >
          {open ? "닫기" : "메뉴"}
        </button>
      </div>
      <nav id="mobile-menu" aria-label="전체 메뉴" hidden={!open} className="border-t border-line px-4 py-4 md:hidden">
        <p className="text-sm text-soft">계산기</p>
        {calculators.map((route) => link(route.path, route.label))}
        <p className="mt-4 text-sm text-soft">가이드</p>
        {guides.map((route) => link(route.path, route.label))}
      </nav>
    </header>
  );
}
