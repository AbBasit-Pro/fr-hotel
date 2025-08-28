"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface Guest {
  _id: string;
  name: string;
  email: string;
  phone: string;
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
  checkInDate: string;
  checkOutDate: string;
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

export default function GuestHistoryPage() {
  const { token } = useAuth();
  const [histories, setHistories] = useState<GuestHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roomFilter, setRoomFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const historiesPerPage = 8;

  const router = useRouter();

  // Redirect if not authenticated
  useEffect(() => {
    if (!token) {
      router.push("/login");
    }
  }, [token, router]);

  // Fetch guest histories
  const fetchGuestHistories = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/guest-histories", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch guest histories");
      }

      const data = await response.json();
      setHistories(data);
    } catch (err) {
      setError("Failed to load guest histories");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchGuestHistories();
    }
  }, [token]);

  // Delete guest history
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this guest history record?")) return;

    try {
      const res = await fetch(`http://localhost:5000/api/guest-histories/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Failed to delete guest history");
      }

      alert("Guest history deleted successfully ✅");
      setHistories((prev) => prev.filter((h) => h._id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete guest history ❌");
    }
  };

  // Get unique room numbers for filter
  const uniqueRooms = [...new Set(histories.map(h => h.roomNumber))].sort();

  // Filter histories
  const filteredHistories = histories.filter((history) => {
    const guestName = history.guest?.name?.toLowerCase() || "";
    const guestEmail = history.guest?.email?.toLowerCase() || "";
    const roomNumber = history.roomNumber.toLowerCase();
    
    const matchesSearch =
      guestName.includes(searchTerm.toLowerCase()) ||
      guestEmail.includes(searchTerm.toLowerCase()) ||
      roomNumber.includes(searchTerm.toLowerCase()) ||
      history.rentPaid.toString().includes(searchTerm);

    const matchesRoom =
      roomFilter === "all" || history.roomNumber === roomFilter;

    const matchesStatus =
      statusFilter === "all" || 
      (statusFilter === "active" && history.reservation?.status === "confirmed") ||
      (statusFilter === "completed" && history.reservation?.status === "completed") ||
      (statusFilter === "cancelled" && history.reservation?.status === "cancelled");

    return matchesSearch && matchesRoom && matchesStatus;
  });

  // Pagination logic
  const totalPages = Math.ceil(filteredHistories.length / historiesPerPage);
  const paginatedHistories = filteredHistories.slice(
    (currentPage - 1) * historiesPerPage,
    currentPage * historiesPerPage
  );

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
  };

  const formatDateTime = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStayDuration = (checkIn: string, checkOut: string) => {
    if (!checkIn || !checkOut) return "N/A";
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} day${diffDays > 1 ? 's' : ''}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "text-blue-600 bg-blue-100";
      case "completed":
        return "text-green-600 bg-green-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      case "checked-in":
        return "text-purple-600 bg-purple-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Guest History</h1>
          <p className="text-gray-600 mt-1">Track guest stays and payment history</p>
        </div>
        <button
          onClick={() => router.push("/guest-histories/new")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200 flex items-center"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add History Record
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <input
              type="text"
              placeholder="Search by guest name, email, room number, or amount..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Filter
            </label>
            <select
              value={roomFilter}
              onChange={(e) => setRoomFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Rooms</option>
              {uniqueRooms.map((room) => (
                <option key={room} value={room}>Room {room}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status Filter
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      </div>

      {/* History Cards */}
      {filteredHistories.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="text-gray-500 text-lg mb-2">No guest history records found</div>
          <p className="text-gray-400 mb-4">Start tracking guest stays and payments</p>
          <button
            onClick={() => router.push("/guest-histories/new")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition duration-200"
          >
            Add First Record
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {paginatedHistories.map((history) => (
              <div
                key={history._id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 border border-gray-200"
              >
                <div className="p-5">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-800 truncate">
                        {history.guest?.name || "Unknown Guest"}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {history.guest?.email || "No email"}
                      </p>
                    </div>
                    <div className="text-right ml-2">
                      <div className="text-lg font-bold text-blue-600">
                        Room {history.roomNumber}
                      </div>
                    </div>
                  </div>

                  {/* Reservation Status */}
                  {history.reservation?.status && (
                    <div className="mb-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(history.reservation.status)}`}>
                        {history.reservation.status.charAt(0).toUpperCase() + history.reservation.status.slice(1)}
                      </span>
                    </div>
                  )}

                  {/* Stay Details */}
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check-in:</span>
                      <span className="font-medium">{formatDate(history.reservation?.checkInDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Check-out:</span>
                      <span className="font-medium">{formatDate(history.reservation?.checkOutDate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">
                        {getStayDuration(history.reservation?.checkInDate, history.reservation?.checkOutDate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Rent Paid:</span>
                      <span className="font-bold text-green-600">
                        {formatCurrency(history.rentPaid)}
                      </span>
                    </div>
                  </div>

                  {/* Record Info */}
                  <div className="text-xs text-gray-500 mb-4">
                    <div>Recorded: {formatDateTime(history.createdAt)}</div>
                    {history.updatedAt !== history.createdAt && (
                      <div>Updated: {formatDateTime(history.updatedAt)}</div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-2">
                    <button
                      onClick={() => router.push(`/guest-histories/${history._id}`)}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded-lg text-sm transition duration-200"
                    >
                      View
                    </button>
                    <button
                      onClick={() => router.push(`/guest-histories/${history._id}/edit`)}
                      className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-3 rounded-lg text-sm transition duration-200"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(history._id)}
                      className="bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg text-sm transition duration-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8 space-x-2">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition duration-200"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-4 py-2 rounded-lg transition duration-200 ${
                    currentPage === i + 1
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 disabled:opacity-50 transition duration-200"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Summary Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="ml-4">
              <div className="text-2xl font-bold text-gray-800">{histories.length}</div>
              <div className="text-gray-600">Total Records</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div className="ml-4">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(histories.reduce((sum, h) => sum + h.rentPaid, 0))}
              </div>
              <div className="text-gray-600">Total Rent Collected</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <div className="text-2xl font-bold text-purple-600">
                {[...new Set(histories.map(h => h.guest?._id))].length}
              </div>
              <div className="text-gray-600">Unique Guests</div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div className="ml-4">
              <div className="text-2xl font-bold text-orange-600">
                {uniqueRooms.length}
              </div>
              <div className="text-gray-600">Rooms Used</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}