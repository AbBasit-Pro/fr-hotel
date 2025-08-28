"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function EditGuestPage() {
  const { token, role } = useAuth();
  const { id } = useParams();
  const router = useRouter();
  const [form, setForm] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) router.push("/login");
    else if (role !== "Receptionist") router.push("/guests");
  }, [token, role, router]);

  useEffect(() => {
    if (!id) return;
    const fetchGuest = async () => {
      const res = await fetch(`http://localhost:5000/api/guests/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setForm(data);
      setLoading(false);
    };
    fetchGuest();
  }, [id, token]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`http://localhost:5000/api/guests/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    });
    router.push("/guests");
  };

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-600 text-lg">
        Loading guest...
      </div>
    );
  if (!form) return <p>Guest not found</p>;

  const guestFields = [
    "guestId",
    "firstName",
    "lastName",
    "contactNo",
    "nationality",
    "cnicNo",
    "email",
    "companyName",
    "passportNo",
    "placeOfIssue",
    "reference",
    "expiryDate",
    "address",
  ];

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-lg border border-gray-200 p-6 sm:p-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-6 text-center">
          ✏️ Edit Guest
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Grid Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {guestFields.map((key) =>
              key === "address" ? (
                <div key={key} className="col-span-1 sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address
                  </label>
                  <textarea
                    name={key}
                    value={form[key] || ""}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Enter address"
                    className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  />
                </div>
              ) : (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {key
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (str) => str.toUpperCase())}
                  </label>
                  <input
                    type={key.toLowerCase().includes("date") ? "date" : "text"}
                    name={key}
                    value={form[key] || ""}
                    onChange={handleChange}
                    placeholder={`Enter ${key}`}
                    className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              )
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-center">
            <button
              type="submit"
              className="w-full sm:w-auto bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:opacity-90 transition-all font-medium"
            >
              💾 Update Guest
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
