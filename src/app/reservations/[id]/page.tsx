"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
 
type Reservation = {
  _id: string;
  guest: {
    firstName: string;
    lastName: string;
    email?: string;
  };
  room: {
    roomNumber: string;
    type: string;
  };
  checkIn: string;
  checkOut: string;
  status: string;
  createdAt: string;
};

export default function ReservationDetailsPage() {
  const { token } = useAuth();
  const { id } = useParams();
  const router = useRouter();

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id || !token) return;

    const fetchReservation = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/reservations/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Failed to fetch reservation");
        const data = await res.json();
        setReservation(data);
      } catch (err) {
        console.error("Error fetching reservation:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReservation();
  }, [id, token]);

  if (loading) return <p className="p-6">Loading reservation...</p>;
  if (!reservation) return <p className="p-6">Reservation not found.</p>;

  return (
    <div>
       <div className="max-w-2xl mx-auto p-6 bg-white rounded-xl shadow-md mt-6">
        <h1 className="text-2xl font-bold mb-4">Reservation Details</h1>
        <p><span className="font-semibold">Guest:</span> {reservation.guest.firstName} {reservation.guest.lastName}</p>
        {reservation.guest.email && (
          <p><span className="font-semibold">Email:</span> {reservation.guest.email}</p>
        )}
        <p><span className="font-semibold">Room:</span> {reservation.room.roomNumber} ({reservation.room.type})</p>
        <p><span className="font-semibold">Check-In:</span> {new Date(reservation.checkIn).toLocaleDateString()}</p>
        <p><span className="font-semibold">Check-Out:</span> {new Date(reservation.checkOut).toLocaleDateString()}</p>
        <p><span className="font-semibold">Status:</span> {reservation.status}</p>
        <p className="text-gray-500 text-sm mt-2">Created: {new Date(reservation.createdAt).toLocaleString()}</p>

        <div className="mt-6 flex gap-4">
          <button
            onClick={() => router.push(`/reservations/${reservation._id}/edit`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Edit
          </button>
          <button
            onClick={() => router.push("/reservations")}
            className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
}
