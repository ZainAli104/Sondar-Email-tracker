import type { Metadata } from "next";
import NavBar from "@/components/NavBar";
import Sidebar from "@/components/dashboard/Sidebar";

export const metadata: Metadata = {
  title: "Dashboard — Sondar",
};

// Every dashboard route reads the session, so nothing here can be prerendered.
export const dynamic = "force-dynamic";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <NavBar />
      <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-[1240px] grid-cols-1 px-7 md:grid-cols-[212px_1fr]">
        <Sidebar />
        <main className="min-w-0 pb-10 pt-[26px] md:pl-7">{children}</main>
      </div>
    </div>
  );
}
