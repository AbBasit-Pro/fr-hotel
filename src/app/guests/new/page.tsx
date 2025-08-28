"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function NewGuestPage() {
  const { token, role } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState({
    guestId: "",
    firstName: "",
    lastName: "",
    contactNo: "",
    nationality: "",
    cnicNo: "",
    email: "",
    companyName: "",
    passportNo: "",
    placeOfIssue: "",
    reference: "",
    expiryDate: "",
    address: "",
  });

  const [file, setFile] = useState<File | null>(null);
  const [msg, setMsg] = useState("");

  // ✅ Redirect if not Receptionist
  useEffect(() => {
    if (!token) {
      router.push("/login");
    } else if (role !== "Receptionist") {
      router.push("/guests");
    }
  }, [token, role, router]);

  // ✅ Handle text inputs
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Handle file upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  // ✅ Handle form submit
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value && value.trim() !== "") {
          formData.append(key, value.trim());
        }
      });
      if (file) {
        formData.append("identityAttachment", file);
      }

      const res = await fetch("http://localhost:5000/api/guests", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Failed to create guest");
      }

      setMsg("✅ Guest added successfully!");
      router.push("/guests");
    } catch (err: any) {
      setMsg("❌ " + err.message);
    }
  };

  const formFields = [
    { key: "guestId", label: "Guest ID *", type: "text" },
    { key: "firstName", label: "First Name *", type: "text" },
    { key: "lastName", label: "Last Name *", type: "text" },
    { key: "contactNo", label: "Contact Number", type: "tel" },
    { key: "nationality", label: "Nationality", type: "text" },
    { key: "cnicNo", label: "CNIC Number", type: "text" },
    { key: "email", label: "Email", type: "email" },
    { key: "companyName", label: "Company Name", type: "text" },
    { key: "passportNo", label: "Passport Number", type: "text" },
    { key: "placeOfIssue", label: "Place of Issue", type: "text" },
    { key: "reference", label: "Reference", type: "text" },
    { key: "expiryDate", label: "Expiry Date", type: "date" },
    { key: "address", label: "Address", type: "text" },
  ];

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6">Add New Guest</h1>

      {msg && (
        <p
          className={`mb-4 text-sm font-medium ${
            msg.includes("✅") ? "text-green-600" : "text-red-600"
          }`}
        >
          {msg}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {formFields.map(({ key, label, type }) => (
          <div key={key}>
            <label className="block text-sm font-medium mb-1">{label}</label>
            <input
              name={key}
              type={type}
              value={(form as any)[key]}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              required={label.includes("*")}
            />
          </div>
        ))}

        <div>
          <label className="block text-sm font-medium mb-1">
            Identity Document
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            accept="image/*,application/pdf"
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
          />
          <p className="text-xs text-gray-500 mt-1">
            Upload scanned ID (Image or PDF, max 5MB)
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
        >
          Save Guest
        </button>
      </form>
    </div>
  );
}
