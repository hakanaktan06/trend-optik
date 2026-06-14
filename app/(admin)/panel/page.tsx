"use client";

import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { AlertTriangle, Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import Sidebar from "@/components/admin/Sidebar";

const TabLoader = () => (
  <div className="flex items-center justify-center py-32 text-[var(--accent-gold)]">
    <Loader2 className="w-8 h-8 animate-spin" />
  </div>
);

const DashboardHome  = dynamic(() => import("@/components/admin/DashboardHome"),      { ssr: false, loading: TabLoader });
const BrandManager   = dynamic(() => import("@/components/admin/BrandManager"),       { ssr: false, loading: TabLoader });
const ProductManager = dynamic(() => import("@/components/admin/ProductManager"),     { ssr: false, loading: TabLoader });
const Radar          = dynamic(() => import("@/components/admin/Radar"),              { ssr: false, loading: TabLoader });
const OrderManager   = dynamic(() => import("@/components/admin/OrderManager"),       { ssr: false, loading: TabLoader });
const VIPCerts       = dynamic(() => import("@/components/admin/VIPCerts"),           { ssr: false, loading: TabLoader });
const LensRadar      = dynamic(() => import("@/components/admin/LensRadar"),          { ssr: false, loading: TabLoader });
const TelegramSettings = dynamic(() => import("@/components/admin/TelegramSettings"), { ssr: false, loading: TabLoader });
const SEOManager     = dynamic(() => import("@/components/admin/SEOManager"),         { ssr: false, loading: TabLoader });

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("home");
  const firebaseConfigured = !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  const handleLogout = async () => {
    await signOut(auth);
    // Remove Edge-compatible session cookie
    document.cookie = "admin_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    // Refresh to trigger Layout check
    window.location.reload();
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#161616",
            color: "#fff",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            fontSize: "14px",
            borderRadius: "12px",
            padding: "12px 18px",
          },
          success: {
            iconTheme: {
              primary: "#ea580c",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#ef4444",
              secondary: "#fff",
            },
          },
        }}
      />
      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} />

      {/* Firebase config warning */}
      {!firebaseConfigured && (
        <div className="fixed top-14 lg:top-0 left-0 lg:left-64 right-0 z-40 bg-red-500/10 border-b border-red-500/30 px-4 py-2 flex items-center gap-2 text-red-400 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Firebase bağlantısı yok — Vercel&apos;de <code className="bg-red-500/20 px-1 rounded text-xs">NEXT_PUBLIC_FIREBASE_*</code> environment variable&apos;larını ekleyin.</span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 w-full lg:ml-64 p-4 pt-20 sm:p-6 sm:pt-20 lg:p-10 lg:pt-16 max-w-7xl overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "home" && <DashboardHome setActiveTab={setActiveTab} />}
            {activeTab === "brands" && <BrandManager />}
            {activeTab === "products" && <ProductManager />}
            {activeTab === "radar" && <Radar />}
            {activeTab === "orders" && <OrderManager />}
            {activeTab === "certs" && <VIPCerts />}
            {activeTab === "lenses" && <LensRadar />}
            {activeTab === "telegram" && <TelegramSettings />}
            {activeTab === "seo" && <SEOManager />}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
