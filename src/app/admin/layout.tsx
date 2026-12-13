"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/shared/Sidebar";
import { Header } from "@/components/shared/Header";
import { useIsSidebarCollapsed } from "@/stores/useUiStore";
import { useAccessToken, useAuthHasHydrated, useIsAuthenticated } from "@/stores/useAuthStore";

const emptySubscribe = () => () => {};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isCollapsed = useIsSidebarCollapsed();
  const hasHydrated = useAuthHasHydrated();
  const isAuthenticated = useIsAuthenticated();
  const accessToken = useAccessToken();

  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isAuthorized = isMounted && hasHydrated && isAuthenticated && Boolean(accessToken);

  useEffect(() => {
    if (isMounted && hasHydrated && (!isAuthenticated || !accessToken)) {
      router.replace("/");
    }
  }, [isMounted, hasHydrated, isAuthenticated, accessToken, router]);

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-900 flex">
      {/* Collapsible Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 bg-slate-50 transition-all duration-200 ease-in-out ${
          isCollapsed ? "lg:pl-[72px]" : "lg:pl-64"
        }`}
      >
        <Header />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto bg-slate-50">
          {children}
        </main>
      </div>

      {/* Session guard overlay keeps child route segments rendered for Next.js instant navigation */}
      {!isAuthorized && (
        <div className="fixed inset-0 z-50 bg-slate-50 flex items-center justify-center text-xs text-slate-500">
          Verifying session...
        </div>
      )}
    </div>
  );
}
