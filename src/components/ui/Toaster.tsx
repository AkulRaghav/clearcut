"use client";
// src/components/ui/Toaster.tsx
import { Toaster as HotToaster } from "react-hot-toast";

export function Toaster() {
  return (
    <HotToaster
      position="bottom-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: "#0f172a",
          color: "#f8fafc",
          fontSize: "13px",
          borderRadius: "10px",
          padding: "12px 16px",
        },
        success: {
          iconTheme: { primary: "#16a34a", secondary: "#f0fdf4" },
        },
        error: {
          iconTheme: { primary: "#dc2626", secondary: "#fef2f2" },
        },
      }}
    />
  );
}
