"use client";
import { useState } from "react";
import { apiRequest } from "@/lib/api";

export default function RegisterAdminPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "admin" });
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest("/register-admin-manager", "POST", form);
      setMsg(res.message);
    } catch (err: any) {
      setMsg(err.message);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side image */}
<div className="hidden md:flex md:w-1/2">        <img
          src="/login-illustration.jpg"
          alt="Register Illustration"
          className="h-screen w-full object-cover"
        />
      </div>

      {/* Right side form */}
      <div className="flex w-full md:w-1/2 items-center justify-center bg-gray-50 p-8">
        <div className="w-full max-w-md bg-white shadow-2xl rounded-2xl p-8">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
            Register Admin / Manager
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
            <input
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />
            <input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            />

            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            >
              <option value="admin">Admin</option>
              <option value="Manager">Manager</option>
            </select>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg shadow-md transition duration-300"
            >
              Register
            </button>
          </form>

          {msg && (
            <p className="mt-4 text-center text-sm font-medium text-gray-700 bg-gray-100 p-2 rounded-md">
              {msg}
            </p>
            
          )}
          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <a href="/login" className="font-medium text-blue-600 hover:underline">
              Login
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
