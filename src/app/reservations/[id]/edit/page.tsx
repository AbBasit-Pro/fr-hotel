// app/reservations/[id]/edit/page.tsx
"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function EditReservationPage() {
  const { id } = useParams(); // reservation ID
  const { token } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    guestId: "",
    roomId: "",
    checkIn: "",
    checkOut: "",
  });

  useEffect(() => {
    if (!token) return;
    const fetchReservation = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/reservations/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setForm({
          guestId: data.guest?._id || "",
          roomId: data.room?._id || "",
          checkIn: data.checkIn?.split("T")[0] || "",
          checkOut: data.checkOut?.split("T")[0] || "",
        });
      } catch (err) {
        console.error("Error fetching reservation:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReservation();
  }, [id, token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`http://localhost:5000/api/reservations/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        router.push("/reservations");
      } else {
        console.error("Failed to update reservation");
      }
    } catch (err) {
      console.error("Error updating reservation:", err);
    }
  };

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="max-w-lg mx-auto bg-white shadow-md rounded-lg p-6 mt-6">
      <h1 className="text-2xl font-bold mb-4">Edit Reservation</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="guestId"
          placeholder="Guest ID"
          value={form.guestId}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="text"
          name="roomId"
          placeholder="Room ID"
          value={form.roomId}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="date"
          name="checkIn"
          value={form.checkIn}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />
        <input
          type="date"
          name="checkOut"
          value={form.checkOut}
          onChange={handleChange}
          className="w-full p-2 border rounded"
          required
        />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Update Reservation
        </button>
      </form>
    </div>
  );
}
