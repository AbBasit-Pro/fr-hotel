"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { motion } from "framer-motion";
import {
  BarChart3,
  Calendar,
  Users,
  CreditCard,
  Settings,
  FileText,
} from "lucide-react";

/* -------------------------
   Sidebar Component
   ------------------------- */
export function Sidebar() {
  const router = useRouter();
  const { logout } = useAuth();

  const goTo = (href: string) => router.push(href);

  return (
    <aside className="w-64 bg-gradient-to-b from-gray-900 to-gray-800 text-white p-6 hidden md:block">
      {/* Logo Section */}
      <div className="mb-6">
        <div className="h-16 w-16 bg-gray-800 rounded-lg mb-3 flex items-center justify-center">
          <span className="text-xl font-bold">🏨</span>
        </div>
        <h3 className="font-semibold text-lg">Hotel Management</h3>
      </div>

      {/* Navigation */}
      <nav className="space-y-2">
        <button
          onClick={() => goTo("/dashboard")}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-md bg-pink-600"
        >
          <BarChart3 size={18} /> <span>Dashboard</span>
        </button>

        <button
          onClick={() => goTo("/reservations")}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-700"
        >
          <Calendar size={18} /> <span>Reservation</span>
        </button>

        <button
          onClick={() => goTo("/guests")}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-700"
        >
          <Users size={18} /> <span>Guests</span>
        </button>

        <button
          onClick={() => goTo("/reports")}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-700"
        >
          <FileText size={18} /> <span>Reports</span>
        </button>

        <button
          onClick={() => goTo("/payments")}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-700"
        >
          <CreditCard size={18} /> <span>Billing</span>
        </button>

        <button
          onClick={() => goTo("/settings")}
          className="flex w-full items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-700"
        >
          <Settings size={18} /> <span>Settings</span>
        </button>
      </nav>

      {/* Logout */}
      <div className="mt-10">
        <button
          onClick={logout}
          className="w-full bg-red-500 hover:bg-red-600 px-3 py-2 rounded-md text-sm font-semibold"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

/* -------------------------
   3D Slider Component
   ------------------------- */
const sliderItems = [
  {
    img: "/htt.jpg",
    title: "Guests",
    desc: "Manage guest records",
    color: "from-blue-500 to-blue-700",
  },
  {
    img: "/rooms.png",
    title: "Rooms",
    desc: "Check availability",
    color: "from-green-500 to-green-700",
  },
  {
    img: "/reservation.png",
    title: "Reservations",
    desc: "Track all bookings",
    color: "from-purple-500 to-purple-700",
  },
  {
    img: "/payments.png",
    title: "Payments",
    desc: "View payment records",
    color: "from-yellow-500 to-yellow-700",
  },
];

export function ThreeDSlider() {
  const [current, setCurrent] = useState(0);

  const nextSlide = () => setCurrent((prev) => (prev + 1) % sliderItems.length);
  const prevSlide = () =>
    setCurrent((prev) => (prev === 0 ? sliderItems.length - 1 : prev - 1));

  // ✅ Auto-slide effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % sliderItems.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full max-w-5xl mx-auto py-10">
      {/* Slider Wrapper */}
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {sliderItems.map((item, i) => (
            <motion.div
              key={i}
              className="min-w-full flex justify-center"
              initial={{ opacity: 0, scale: 0.9, rotateY: 30 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <div
                className={`w-80 md:w-96 h-72 bg-gradient-to-br ${item.color} rounded-2xl shadow-2xl p-6 flex flex-col items-center text-white transform hover:rotate-2 hover:scale-105 transition-all duration-500`}
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="h-20 w-20 mb-4 drop-shadow-xl"
                />
                <h2 className="text-2xl font-bold">{item.title}</h2>
                <p className="text-sm opacity-90">{item.desc}</p>
                <button className="mt-4 bg-white text-gray-900 px-5 py-2 rounded-lg font-semibold shadow hover:scale-110 transition">
                  Explore →
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Controls */}
      <button
        onClick={prevSlide}
        className="absolute top-1/2 -left-6 transform -translate-y-1/2 bg-gray-800 text-white p-3 rounded-full shadow hover:bg-gray-700 transition"
      >
        ◀
      </button>
      <button
        onClick={nextSlide}
        className="absolute top-1/2 -right-6 transform -translate-y-1/2 bg-gray-800 text-white p-3 rounded-full shadow hover:bg-gray-700 transition"
      >
        ▶
      </button>

      {/* Dots */}
      <div className="flex justify-center mt-6 space-x-2">
        {sliderItems.map((_, i) => (
          <div
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-3 h-3 rounded-full cursor-pointer transition ${
              i === current ? "bg-blue-600 scale-125" : "bg-gray-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
