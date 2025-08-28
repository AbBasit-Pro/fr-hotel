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
  totalAmount: number;
  status: string;
}

export default function NewGuestHistoryPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [guests, setGuests] = useState<Guest[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [filteredReservations, setFilteredReservations] = useState<Reservation[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [formData, setFormData] = useState({
    guestId: "",
    reservationId: "",
    roomNumber: "",
    rentPaid: "",
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!token) {
      router.push("/login");
    }
  }, [token, router]);

  // Fetch guests and reservations
  const fetchData = async () => {
    try {
      setLoadingData(true);
      
      const [guestsResponse, reservationsResponse] = await Promise.all([
        fetch("http://localhost:5000/api/guests", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:5000/api/reservations", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (!guestsResponse.ok || !reservationsResponse.ok) {
        throw new Error("Failed to fetch data");
      }

      const [guestsData, reservationsData] = await Promise.all([
        guestsResponse.json(),
        reservationsResponse.json(),
      ]);

      setGuests(guestsData);
      setReservations(reservationsData);
      setFilteredReservations(reservationsData);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load guests and reservations");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  // Handle guest selection - filter reservations by selected guest
  const handleGuestChange = (guestId: string) => {
    setFormData(prev => ({ ...prev, guestId, reservationId: "", roomNumber: "" }));
    
    if (guestId) {
      const guestReservations = reservations.filter(r => r.guest._id === guestId);
      setFilteredReservations(guestReservations);
    } else {
      setFilteredReservations(reservations);
    }
  };

  // Handle reservation selection - auto-fill room number and suggested rent
  const handleReservationChange = (reservationId: string) => {
    const selectedReservation = filteredReservations.find(r => r._id === reservationId);
    
    if (selectedReservation) {
      setFormData(prev => ({
        ...prev,
        reservationId,
        roomNumber: selectedReservation.room.roomNumber,
        rentPaid: selectedReservation.totalAmount ? selectedReservation.totalAmount.toString() : prev.rentPaid
      }));
    } else {
      setFormData(prev => ({ ...prev, reservationId, roomNumber: "" }));
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validation
    if (!formData.guestId) {
      setError("Please select a guest");
      setLoading(false);
      return;
    }

    if (!formData.reservationId) {
      setError("Please select a reservation");
      setLoading(false);
      return;
    }

    if (!formData.roomNumber) {
      setError("Please enter a room number");
      setLoading(false);
      return;
    }

    if (!formData.rentPaid || parseFloat(formData.rentPaid) < 0) {
      setError("Please enter a valid rent amount");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/guest-histories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          guestId: formData.guestId,
          reservationId: formData.reservationId,
          roomNumber: formData.roomNumber,
          rentPaid: parseFloat(formData.rentPaid),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create guest history");
      }

      alert("Guest history record created successfully ✅");
      router.push("/guest-histories");
    } catch (err: any) {
      console.error("Error creating guest history:", err);
      setError(err.message || "Failed to create guest history record");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString();
  };

  if (!token) {
    return <div>Redirecting...</div>;
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center mb-6">
        <button
          onClick={() => router.back()}
          className="mr-4 text-gray-600 hover:text-gray-800 transition duration-200"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Add Guest History Record</h1>
          <p className="text-gray-600 mt-1">Create a new guest stay and payment record</p>
        </div>
      </div>

      {/* Loading State */}
      {loadingData && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-3"></div>
            <span className="text-blue-700">Loading guests and reservations...</span>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Guest Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Guest *
            </label>
            <select
              name="guestId"
              value={formData.guestId}
              onChange={(e) => handleGuestChange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loadingData}
            >
              <option value="">Select a guest</option>
              {guests.map((guest) => (
                <option key={guest._id} value={guest._id}>
                  {guest.name} - {guest.email}
                  {guest.phone && ` - ${guest.phone}`}
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">
              Select a guest to filter their reservations
            </p>
          </div>

          {/* Reservation Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reservation *
            </label>
            <select
              name="reservationId"
              value={formData.reservationId}
              onChange={(e) => handleReservationChange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={loadingData || !formData.guestId}
            >
              <option value="">
                {formData.guestId ? "Select a reservation" : "Please select a guest first"}
              </option>
              {filteredReservations.map((reservation) => (
                <option key={reservation._id} value={reservation._id}>
                  Room {reservation.room?.roomNumber || "N/A"} - 
                  {formatDate(reservation.checkInDate)} to {formatDate(reservation.checkOutDate)}
                  {reservation.totalAmount && ` ($${reservation.totalAmount})`} - 
                  {reservation.status}
                </option>
              ))}
            </select>
            <p className="text-sm text-gray-500 mt-1">
              {formData.guestId 
                ? `Showing ${filteredReservations.length} reservation(s) for selected guest`
                : "Select a guest to see their reservations"
              }
            </p>
          </div>

          {/* Room Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Room Number *
            </label>
            <input
              type="text"
              name="roomNumber"
              value={formData.roomNumber}
              onChange={handleInputChange}
              placeholder="Enter room number"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              This will auto-fill when you select a reservation
            </p>
          </div>

          {/* Rent Paid */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rent Paid *
            </label>
            <input
              type="number"
              name="rentPaid"
              value={formData.rentPaid}
              onChange={handleInputChange}
              step="0.01"
              min="0"
              placeholder="Enter rent amount paid"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <p className="text-sm text-gray-500 mt-1">
              Amount of rent paid by the guest for this stay
            </p>
          </div>

          {/* Selected Reservation Info */}
          {formData.reservationId && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-medium text-blue-800 mb-2">Selected Reservation Info:</h3>
              {(() => {
                const selectedReservation = filteredReservations.find(r => r._id === formData.reservationId);
                if (selectedReservation) {
                  return (
                    <div className="text-sm text-blue-700 space-y-1">
                      <div><span className="font-medium">Guest:</span> {selectedReservation.guest.name}</div>
                      <div><span className="font-medium">Room:</span> {selectedReservation.room.roomNumber} ({selectedReservation.room.type})</div>
                      <div><span className="font-medium">Dates:</span> {formatDate(selectedReservation.checkInDate)} - {formatDate(selectedReservation.checkOutDate)}</div>
                      <div><span className="font-medium">Status:</span> {selectedReservation.status}</div>
                      {selectedReservation.totalAmount && (
                        <div><span className="font-medium">Total Amount:</span> ${selectedReservation.totalAmount}</div>
                      )}
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          )}

          {/* Form Actions */}
          <div className="flex space-x-4 pt-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-lg transition duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || loadingData}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create History Record"}
            </button>
          </div>
        </form>
      </div>

      {/* Form Tips */}
      <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4">
        <h3 className="font-medium text-green-800 mb-2">💡 Tips:</h3>
        <ul className="text-sm text-green-700 space-y-1">
          <li>• Select a guest first to see only their reservations</li>
          <li>• Room number and suggested rent amount will auto-fill from reservation</li>
          <li>• You can adjust the rent paid amount if it differs from the total reservation amount</li>
          <li>• This record will help track guest payment history and room usage</li>
        </ul>
      </div>
    </div>
  );
}