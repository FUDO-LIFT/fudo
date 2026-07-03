"use client";

import { usePathname } from "next/navigation";

export default function PublicLayoutWrapper({ children, navbar, footer }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      {navbar}
      {children}
      {footer}
    </>
  );
}
