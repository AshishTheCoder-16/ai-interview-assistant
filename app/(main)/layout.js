// app/(main)/dashboard/layout.jsx
import React from "react";
import DashboardProvider from "./provider";
import { Toaster } from "sonner";
import { ClerkProvider } from "@clerk/nextjs";

function DashboardLayout({ children }) {
  return (
    <ClerkProvider>
      <div className="bg-secondary">
        <DashboardProvider>
          <div className="p-10">
            {children}
            <Toaster />
          </div>
        </DashboardProvider>
      </div>
    </ClerkProvider>
  );
}

export default DashboardLayout;
