"use client";

import SideBar from "@/components/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import React, { ReactNode } from "react";
interface BlogProps {
  children: ReactNode;
}

const HomeLayout: React.FC<BlogProps> = ({ children }) => {
  return (
    <div>
      <SidebarProvider>
        <SideBar />
        <main className="w-full">
          <div className="w-full min-h-[calc(100vh-45)]  px-4">{children}</div>
        </main>
      </SidebarProvider>
    </div>
  );
};

export default HomeLayout;
