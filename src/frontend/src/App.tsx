import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { BottomNav, SidebarNav } from "./components/Navigation";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Medications from "./pages/Medications";
import type { TabId } from "./types";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <SidebarNav active={activeTab} onChange={setActiveTab} />

      {/* Main content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {activeTab === "dashboard" && <Dashboard />}
          {activeTab === "medications" && <Medications />}
          {activeTab === "history" && <History />}
        </div>
      </main>

      {/* Mobile bottom nav */}
      <BottomNav active={activeTab} onChange={setActiveTab} />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}
