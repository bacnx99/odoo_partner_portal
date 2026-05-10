"use client";

import {
  BarChart3,
  FileText,
  LogOut,
  Receipt,
  ShoppingCart,
  Target,
  Users,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const tabs = [
  {
    id: "leads",
    label: "Leads",
    href: "/dashboard/leads",
    icon: Users,
  },
  {
    id: "opportunities",
    label: "Opportunities",
    href: "/dashboard/opportunities",
    icon: Target,
  },
  {
    id: "quotations",
    label: "Quotations",
    href: "/dashboard/quotations",
    icon: FileText,
  },
  {
    id: "sales",
    label: "Sales Orders",
    href: "/dashboard/sales-orders",
    icon: ShoppingCart,
  },
  {
    id: "invoices",
    label: "Invoices",
    href: "/dashboard/invoices",
    icon: Receipt,
  },
];

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userStorage = localStorage.getItem("user");

    if (userStorage) {
      setUser(JSON.parse(userStorage));
    }
  }, []);

  const handleLogout = async () => {
    try {
      localStorage.removeItem("user");
      router.push("/login");
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar */}
      <aside className="hidden w-72 flex-col border-r border-gray-300 bg-white lg:flex">
        {/* Logo */}
        <div className="border-b border-gray-300 px-8 py-7">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
              <BarChart3 size={24} />
            </div>

            <div>
              <h1 className="text-md font-bold text-gray-900">
                Odoo Partner Portal
              </h1>

              <p className="text-sm text-gray-500">bacnx</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6 custom-scroll">
          <div className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              const isActive =
                pathname === tab.href ||
                (tab.href !== "/dashboard" && pathname.startsWith(tab.href));

              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(tab.href)}
                  className={`group flex w-full items-center gap-4 rounded-2xl px-4 py-3 text-left cursor-pointer transition-all duration-200 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  <Icon
                    size={20}
                    className={`transition ${
                      isActive
                        ? "text-white"
                        : "text-gray-400 group-hover:text-gray-700"
                    }`}
                  />

                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-300 p-4">
          <div className="mb-4 flex items-center gap-3 rounded-2xl bg-gray-50 p-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-600">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <p className="font-medium text-gray-900">
              {user?.name || "Unknown User"}
            </p>

            <p className="text-sm text-gray-500">{user?.email || ""}</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-200 px-4 py-3 cursor-pointer font-medium text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile Tabs */}
        <div className="overflow-x-auto border-b border-gray-300 bg-white px-4 py-3 lg:hidden">
          <div className="flex gap-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              const isActive =
                pathname === tab.href ||
                (tab.href !== "/dashboard" && pathname.startsWith(tab.href));

              return (
                <button
                  key={tab.id}
                  onClick={() => router.push(tab.href)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <main className="custom-scroll flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
