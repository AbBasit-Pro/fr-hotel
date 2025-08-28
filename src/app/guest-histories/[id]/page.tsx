"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface Guest {
  _id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

interface Room {
  _id: string;
  roomNumber: string;
  type: string;
  capacity: number;
  pricePerNight: number;
}

interface Reservation {
  _id: string;
  guest: Guest;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  status: string;
}

interface GuestHistory {
  _id: string;
  guest: Guest;
  reservation: Reservation;
  roomNumber: string;
  rentPaid: number;
  createdAt: string;
  updatedAt: string;
}

export default function GuestHistoryDetailPage() {
  const { token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const historyId = params.id as string;

  const [history, setHistory] = useState<GuestHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) router.push("/login");
  }, [token, router]);

  const fetchGuestHistory = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/guest-histories/${historyId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setError(res.status === 404 ? "Guest history record not found" : "Failed to fetch guest history");
        return;
      }
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.error("Error fetching guest history:", err);
      setError("Failed to load guest history details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && historyId) fetchGuestHistory();
  }, [token, historyId]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this guest history record?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/guest-histories/${historyId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete guest history");
      alert("Guest history record deleted successfully ✅");
      router.push("/guest-histories");
    } catch (err) {
      console.error("Error deleting guest history:", err);
      alert("Failed to delete guest history record ❌");
    }
  };

  const formatDate = (d?: string) => (d ? new Date(d).toLocaleDateString() : "N/A");
  const formatDateTime = (d?: string) => (d ? new Date(d).toLocaleString() : "N/A");
  const formatCurrency = (a: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(a);
  const getStayDuration = (cIn?: string, cOut?: string) => {
    if (!cIn || !cOut) return "N/A";
    const diff = new Date(cOut).getTime() - new Date(cIn).getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return `${days} day${days > 1 ? "s" : ""}`;
  };

  if (!token) return <div>Redirecting...</div>;
  if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;
  if (error) return <div className="p-6"><div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">{error}</div></div>;
  if (!history) return <div className="p-6 text-gray-500">Guest history record not found</div>;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button onClick={() => router.back()} className="mr-4 text-gray-600 hover:text-gray-800">←</button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Guest History Details</h1>
            <p className="text-gray-600">Complete stay and payment record</p>
          </div>
        </div>
        <div className="flex space-x-3">
           <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg">Delete</button>
        </div>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left - Summary */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg shadow-md p-6 border border-blue-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Room {history.roomNumber}</h2>
            <p className="text-sm text-gray-600 mb-4">History Record</p>
            <div className="space-y-3">
              <div className="flex justify-between"><span className="text-gray-600">Rent Paid:</span><span className="font-bold text-2xl text-green-600">{formatCurrency(history.rentPaid)}</span></div>
              <div className="flex justify-between"><span className="text-gray-600">Created:</span><span>{formatDateTime(history.createdAt)}</span></div>
              {history.updatedAt !== history.createdAt && <div className="flex justify-between"><span className="text-gray-600">Updated:</span><span>{formatDateTime(history.updatedAt)}</span></div>}
            </div>
          </div>
        </div>

        {/* Right - Guest + Reservation Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Guest Info */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Guest Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <p><span className="font-medium">Name:</span> {history.guest.name}</p>
              <p><span className="font-medium">Email:</span> {history.guest.email}</p>
              <p><span className="font-medium">Phone:</span> {history.guest.phone}</p>
              <p><span className="font-medium">Address:</span> {history.guest.address}</p>
            </div>
          </div>

          {/* Reservation Info */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Reservation Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <p><span className="font-medium">Check-In:</span> {formatDate(history.reservation.checkInDate)}</p>
              <p><span className="font-medium">Check-Out:</span> {formatDate(history.reservation.checkOutDate)}</p>
              <p><span className="font-medium">Stay Duration:</span> {getStayDuration(history.reservation.checkInDate, history.reservation.checkOutDate)}</p>
              <p><span className="font-medium">Total Amount:</span> {formatCurrency(history.reservation.totalAmount)}</p>
              <p><span className="font-medium">Status:</span> {history.reservation.status}</p>
              <p><span className="font-medium">Room:</span> {history.reservation.room.roomNumber} ({history.reservation.room.type})</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
