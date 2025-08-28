 
"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import {
  BarChart as ReBarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
} from "recharts";

const revenueData = [
  { month: "2024-06", amount: 5000 },
  { month: "2024-07", amount: 20000 },
  { month: "2024-08", amount: 28000 },
];

const bookingData = [
  { month: "Jan", bookings: 100 },
  { month: "Feb", bookings: 150 },
  { month: "Mar", bookings: 200 },
  { month: "Apr", bookings: 180 },
  { month: "May", bookings: 250 },
];

export default function DashboardPage() {
  const { token, user, role } = useAuth(); // 👈 assuming user info is in context
  const router = useRouter();

  useEffect(() => {
    if (!token) router.push("/login");
  }, [token, router]);

  if (!token) return null;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* ✅ Main Content */}
      <main className="flex-1 p-6">
        {/* 👇 Display logged-in name + role */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">
            Welcome, {user?.name || "Guest"} 👋
          </h1>
          <span className="text-sm text-gray-600">
            Role: <strong>{role}</strong>
          </span>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-gray-500">Revenue (This Month)</p>
            <h2 className="text-2xl font-bold text-gray-800 mt-2">RM 26,721</h2>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-gray-500">Total Bookings</p>
            <h2 className="text-2xl font-bold text-gray-800 mt-2">154</h2>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <p className="text-sm text-gray-500">Active Guests</p>
            <h2 className="text-2xl font-bold text-gray-800 mt-2">98</h2>
          </div>
        </div>

        {/* Slider */}
        <section className="mb-8">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        </section>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="font-semibold text-lg mb-3">Today's Check-In</h3>
            <p>Sample table here...</p>
          </div>

          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="font-semibold text-lg mb-3">Revenue Chart</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="#ef4444"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Booking Chart */}
        <div className="bg-white rounded-xl shadow p-6">
          <h3 className="font-semibold text-lg mb-3">Booking Count</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <ReBarChart data={bookingData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="bookings" fill="#6366f1" />
              </ReBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
}