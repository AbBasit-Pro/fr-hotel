"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface Guest {
  _id: string;
  firstName: string;
  lastName: string;
}

interface Room {
  _id: string;
  roomNumber: string;
  type: string;
}

interface Reservation {
  _id: string;
  guest: Guest;
  room: Room;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  totalRooms: number;
  advanceReceipt: number;
  arrivalDate?: string;
  arrivalTime?: string;
  estimatedStay?: string;
  departureDate?: string;
  departureTime?: string;
  stayDuration?: string;
  remarks?: string;
  status: "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

export default function ReservationsPage() {
  const { token } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const reservationsPerPage = 6;

  const router = useRouter();

  useEffect(() => {
    if (!token) router.push("/login");
  }, [token, router]);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/reservations", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch reservations");
      const data = await res.json();
      setReservations(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load reservations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchReservations();
  }, [token]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this reservation?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/reservations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete reservation");
      setReservations((prev) => prev.filter((r) => r._id !== id));
      alert("Reservation deleted successfully ✅");
    } catch (err) {
      console.error(err);
      alert("Failed to delete reservation ❌");
    }
  };

  // ⬇️ Download Report Function
  const downloadReport = async (reservationId: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/reports/${reservationId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch report");
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "reservation_report.pdf";
      a.click();
    } catch (err) {
      console.error(err);
      alert("Error downloading report ❌");
    }
  };

  // Filters
  const filteredReservations = reservations.filter((r) => {
    const matchesSearch =
      r.guest?.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.guest?.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.room?.roomNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredReservations.length / reservationsPerPage);
  const paginatedReservations = filteredReservations.slice(
    (currentPage - 1) * reservationsPerPage,
    currentPage * reservationsPerPage
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "text-green-600 bg-green-100";
      case "pending":
        return "text-yellow-600 bg-yellow-100";
      case "checked_in":
        return "text-blue-600 bg-blue-100";
      case "checked_out":
        return "text-gray-600 bg-gray-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Reservation Management</h1>
        <button
          onClick={() => router.push("/reservations/new")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          Add New Reservation
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 border px-4 py-3 rounded mb-4">{error}</div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Search by guest or room..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="checked_in">Checked In</option>
          <option value="checked_out">Checked Out</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Reservations List */}
      {filteredReservations.length === 0 ? (
        <div className="text-center py-8 text-gray-500">No reservations found</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedReservations.map((resv) => (
              <div key={resv._id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">
                      {resv.guest?.firstName} {resv.guest?.lastName}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Room {resv.room?.roomNumber} ({resv.room?.type})
                    </p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      resv.status
                    )}`}
                  >
                    {resv.status}
                  </span>
                </div>

                <div className="flex justify-between mt-2">
                  <button
                    onClick={() => setExpandedId(expandedId === resv._id ? null : resv._id)}
                    className="text-blue-600 hover:underline text-sm"
                  >
                    {expandedId === resv._id ? "Hide Details" : "Show Details"}
                  </button>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => router.push(`/reservations/${resv._id}`)}
                      className="bg-gray-600 hover:bg-gray-700 text-white py-1 px-3 rounded text-sm"
                    >
                      View
                    </button>
                    <button
                      onClick={() => router.push(`/reservations/${resv._id}/edit`)}
                      className="bg-gray-600 hover:bg-gray-700 text-white py-1 px-3 rounded text-sm"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(resv._id)}
                      className="bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded text-sm"
                    >
                      Delete
                    </button>
                    {/* ✅ New Download Report Button */}
                    <button
                      onClick={() => downloadReport(resv._id)}
                      className="bg-green-600 hover:bg-green-700 text-white py-1 px-3 rounded text-sm"
                    >
                      Report
                    </button>
                  </div>
                </div>

                {expandedId === resv._id && (
                  <div className="mt-4 text-sm text-gray-600 space-y-1">
                    <p><strong>Check-In:</strong> {new Date(resv.checkIn).toLocaleDateString()}</p>
                    <p><strong>Check-Out:</strong> {new Date(resv.checkOut).toLocaleDateString()}</p>
                    <p><strong>Guests:</strong> {resv.numberOfGuests}</p>
                    <p><strong>Total Rooms:</strong> {resv.totalRooms}</p>
                    <p><strong>Advance Payment:</strong> ${resv.advanceReceipt}</p>
                    {resv.arrivalDate && <p><strong>Arrival Date:</strong> {new Date(resv.arrivalDate).toLocaleDateString()}</p>}
                    {resv.arrivalTime && <p><strong>Arrival Time:</strong> {resv.arrivalTime}</p>}
                    {resv.estimatedStay && <p><strong>Estimated Stay:</strong> {resv.estimatedStay}</p>}
                    {resv.departureDate && <p><strong>Departure Date:</strong> {new Date(resv.departureDate).toLocaleDateString()}</p>}
                    {resv.departureTime && <p><strong>Departure Time:</strong> {resv.departureTime}</p>}
                    {resv.stayDuration && <p><strong>Stay Duration:</strong> {resv.stayDuration}</p>}
                    {resv.remarks && <p><strong>Remarks:</strong> {resv.remarks}</p>}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex justify-center mt-6 space-x-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-lg bg-gray-200 disabled:opacity-50"
            >
              Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 rounded-lg ${currentPage === i + 1 ? "bg-blue-600 text-white" : "bg-gray-200"}`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded-lg bg-gray-200 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
