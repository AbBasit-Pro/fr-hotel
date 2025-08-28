"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

export default function EditGuestPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params; // guest ID from URL

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    contactNo: "",
    nationality: "",
    cnicNo: "",
  });

  useEffect(() => {
    // Fetch existing guest details
    const fetchGuest = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/guests/${id}`);
        const data = await res.json();
        setForm(data);
      } catch (error) {
        console.error("Failed to load guest", error);
      }
    };
    if (id) fetchGuest();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/guests/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        router.push("/guests"); // redirect to guest list
      } else {
        console.error("Failed to update guest");
      }
    } catch (error) {
      console.error("Error updating guest", error);
    }
  };

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-xl font-bold mb-4">Edit Guest</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="firstName"
          value={form.firstName}
          onChange={handleChange}
          placeholder="First Name"
          className="w-full border p-2 rounded"
        />
        <input
          name="lastName"
          value={form.lastName}
          onChange={handleChange}
          placeholder="Last Name"
          className="w-full border p-2 rounded"
        />
        <input
          name="contactNo"
          value={form.contactNo}
          onChange={handleChange}
          placeholder="Contact No"
          className="w-full border p-2 rounded"
        />
        <input
          name="nationality"
          value={form.nationality}
          onChange={handleChange}
          placeholder="Nationality"
          className="w-full border p-2 rounded"
        />
        <input
          name="cnicNo"
          value={form.cnicNo}
          onChange={handleChange}
          placeholder="CNIC No"
          className="w-full border p-2 rounded"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Update Guest
        </button>
      </form>
    </div>
  );
}
