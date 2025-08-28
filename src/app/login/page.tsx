"use client";
import { useState } from "react";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Call backend API
      const res = await apiRequest("/login", "POST", form);

      // Save token, role, and expiry (backend may provide expiry, else default 1h)
      login(res.access_token, res.role, res.expiry || 60 * 60 * 1000);

      setMsg("✅ Login successful");
      router.push("/dashboard");
    } catch (err: any) {
      setMsg("❌ " + err.message);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left image */}
      <div className="hidden md:flex md:w-1/2">
        <img
          src="/login-illustration.jpg"
          alt="Login illustration"
          className="h-screen w-full object-cover"
        />
      </div>

      {/* Right form */}
      <div className="flex w-full md:w-1/2 items-center justify-center bg-gray-50 p-6">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
          <h1 className="mb-6 text-center text-3xl font-bold text-gray-800">
            🔐 Welcome Back
          </h1>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-lg border p-3"
              required
            />
            <input
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-lg border p-3"
              required
            />
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-3 text-white font-semibold hover:bg-blue-700"
            >
              Login
            </button>
          </form>

          {msg && (
            <p
              className={`mt-4 text-center text-sm font-medium ${
                msg.includes("✅") ? "text-green-600" : "text-red-600"
              }`}
            >
              {msg}
            </p>
          )}

          <p className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{" "}
            <a
              href="/register-admin"
              className="font-medium text-blue-600 hover:underline"
            >
              Sign up
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
