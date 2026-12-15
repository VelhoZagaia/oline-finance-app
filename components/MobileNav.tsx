"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAddModal } from "./AddModalProvider";

const TABS = [
  { href: "/saldos", label: "saldos", icon: "saldos" },
  { href: "/totais", label: "totais", icon: "totais" },
  { href: "/tags", label: "tags", icon: "tags" },
  { href: "/menu", label: "menu", icon: "menu" },
] as const;

function TabIcon({ name }: { name: (typeof TABS)[number]["icon"] }) {
  switch (name) {
    case "saldos":
      return (
        <svg width="24" height="22" viewBox="0 0 24 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="2" width="20" height="2.4" rx="0.6" fill="currentColor" />
          <rect x="2" y="7.2" width="20" height="2.4" rx="0.6" fill="currentColor" />
          <rect x="2" y="12.4" width="20" height="2.4" rx="0.6" fill="currentColor" />
          <rect x="2" y="17.6" width="20" height="2.4" rx="0.6" fill="currentColor" />
          <rect x="6.5" y="2" width="2.4" height="18" fill="currentColor" />
          <rect x="15.1" y="2" width="2.4" height="18" fill="currentColor" />
        </svg>
      );
    case "totais":
      return (
        <svg width="24" height="22" viewBox="0 0 24 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3.5 5.5H10.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M14.5 3L19.5 8M19.5 3L14.5 8" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M7 11.5V18.5M3.5 15H10.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M14 13H20M14 17H20" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case "tags":
      return (
        <svg width="25" height="22" viewBox="0 0 26 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 5.5H15.5L21 11L15.5 16.5H3V5.5Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M6.5 3H17.5L23.5 9L19.5 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return (
        <svg width="24" height="22" viewBox="0 0 24 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="4" y1="5.5" x2="20" y2="5.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="4" y1="11" x2="20" y2="11" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="4" y1="16.5" x2="20" y2="16.5" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
  }
}

export default function MobileNav() {
  const pathname = usePathname();
  const { openAdd } = useAddModal();

  const ativo = (href: string) =>
    href === "/menu"
      ? pathname.startsWith("/menu")
      : href === "/saldos"
        ? pathname === "/saldos" || pathname === "/"
        : pathname === href;

  return (
    <nav className="mobile-nav" aria-label="Navegação principal">
      <Link href="/saldos" className={`mnav-tab${ativo("/saldos") ? " active" : ""}`}>
        <span className="mnav-indicator" aria-hidden="true" />
        <TabIcon name="saldos" />
        <span>saldos</span>
      </Link>
      <Link href="/totais" className={`mnav-tab${ativo("/totais") ? " active" : ""}`}>
        <span className="mnav-indicator" aria-hidden="true" />
        <TabIcon name="totais" />
        <span>totais</span>
      </Link>

      <div className="mnav-center">
        <button
          type="button"
          className="mnav-add"
          onClick={() => openAdd()}
          aria-label="novo lançamento"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      <Link href="/tags" className={`mnav-tab${ativo("/tags") ? " active" : ""}`}>
        <span className="mnav-indicator" aria-hidden="true" />
        <TabIcon name="tags" />
        <span>tags</span>
      </Link>
      <Link href="/menu" className={`mnav-tab${ativo("/menu") ? " active" : ""}`}>
        <span className="mnav-indicator" aria-hidden="true" />
        <TabIcon name="menu" />
        <span>menu</span>
      </Link>
    </nav>
  );
}
