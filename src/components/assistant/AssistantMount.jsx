"use client";

import { usePathname } from "next/navigation";
import PortfolioAssistant from "./PortfolioAssistant";

// The Brief stays a clean printable summary and case studies carry their own
// inline build assistant, so the floating portfolio assistant stays off both.
export default function AssistantMount() {
  const pathname = usePathname();
  if (pathname === "/brief" || pathname.startsWith("/work/")) return null;
  return <PortfolioAssistant key={pathname} />;
}
