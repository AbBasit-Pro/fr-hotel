"use client";
import { useState, useEffect } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function RegisterReceptionistPage() {
  const { token, role } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [isAllowed, setIsAllowed] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Check if user is admin/manager
  useEffect(() => {
    if (role) {
      const allowed = role.toLowerCase() === "admin" || role.toLowerCase() === "manager";
      setIsAllowed(allowed);
    }
    setLoading(false);
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token || !isAllowed) {
      setMsg("Only Admin/Manager can create Receptionist");
      return;
    }

    if (!form.name || !form.email || !form.password) {
      setMsg("All fields are required");
      return;
    }

    try {
      const res = await apiRequest("/register-receptionist", "POST", form, token);
      setMsg(res.message || "Receptionist registered successfully");
      setForm({ name: "", email: "", password: "" });
    } catch (err: any) {
      setMsg(err.message || "Something went wrong");
    }
  };

  if (loading) return <p className="p-8">Loading...</p>;

  return (
    <div className="min-h-screen flex">
      {/* Left side with form */}
      <div className="flex flex-1 flex-col justify-center px-8 py-12 bg-white shadow-lg">
        <div className="max-w-md w-full mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Register Receptionist
          </h1>

          {!isAllowed && (
            <p className="mb-4 text-red-600 text-center">
              Only Admin/Manager can create Receptionist
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={!isAllowed}
              required
            />
            <input
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={!isAllowed}
              required
            />
            <input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={!isAllowed}
              required
            />
            <button
              type="submit"
              className={`w-full py-2 rounded-lg text-white ${
                isAllowed ? "bg-indigo-600 hover:bg-indigo-700" : "bg-gray-400 cursor-not-allowed"
              } transition`}
              disabled={!isAllowed}
            >
              Register
            </button>
          </form>

          {msg && <p className="mt-4 text-sm text-center text-red-600">{msg}</p>}

          <p className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{" "}
            <a href="/login" className="font-medium text-blue-600 hover:underline">
              Login
            </a>
          </p>
        </div>
      </div>

      {/* Right side with image */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-indigo-100">
        <img
          src="hotel.avif"
          alt="Receptionist illustration"
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
