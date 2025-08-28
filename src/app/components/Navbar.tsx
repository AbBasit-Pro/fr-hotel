"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { role, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  type NavLink = {
    href: string;
    label: string;
    roles?: string[]; // restrict link to these roles only
  };

  const navLinks: NavLink[] = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/guests", label: "Guests" },
    { href: "/rooms", label: "Rooms" },
    { href: "/reservations", label: "Reservations" },
    { href: "/payments", label: "Payments" },
    { href: "/guest-histories", label: "Guest Histories" },
    { href: "/register-receptionist", label: "Register Receptionist", roles: ["Admin", "Manager"] },
  ];

  // ✅ Filter links based on role
  const filteredLinks = navLinks.filter(
    (link) => !link.roles || link.roles.includes(role || "")
  );

  return (
    <>
      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full 
        bg-white/70 dark:bg-gray-900 backdrop-blur-md text-black dark:text-white
        shadow-xl transform ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0 transition-transform duration-300 w-64 z-50`}
      >
        {/* Logo */}
        <div className="flex items-center space-x-2 px-6 py-4 border-b border-gray-300 dark:border-gray-700">
           

          <Image src="/logo.jpg" width={100} height={100} alt="logo" className="h-12 w-12 rounded-full shadow-md" />
          <span className="text-lg font-bold">Le Aura Grand Events & Hotel</span>
        </div>

        {/* Nav Links */}
        <div className="mt-4 space-y-1 px-4">
          {filteredLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`block px-3 py-2 rounded-md text-sm font-medium transition ${
                pathname.startsWith(link.href)
                  ? "bg-blue-100 text-blue-700 shadow-sm dark:bg-gray-700 dark:text-blue-300"
                  : "hover:bg-gray-200 hover:text-blue-700 dark:hover:bg-gray-800 dark:hover:text-blue-300"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Logout */}
        <div className="absolute bottom-6 w-full px-4">
          <button
            onClick={logout}
            className="w-full bg-red-500 hover:bg-red-600 px-3 py-2 rounded-md text-sm font-semibold shadow-md text-white"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Mobile Toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 bg-gray-800 text-white rounded-lg shadow-md"
      >
        {open ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Overlay */}
      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 bg-black bg-opacity-40 z-40 md:hidden"
        />
      )}
    </>
  );
}
