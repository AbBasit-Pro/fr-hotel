"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface Guest {
  _id: string;
  name: string;
  email: string;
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
}

export default function NewPaymentPage() {
  const { token } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loadingReservations, setLoadingReservations] = useState(true);

  const [formData, setFormData] = useState({
    reservationId: "",
    amount: "",
    method: "cash" as "cash" | "credit_card" | "btc" | "others",
    status: "pending" as "pending" | "paid" | "partial",
    paymentDate: "",
    comingFrom: "",
    billingInstructions: "",
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!token) {
      router.push("/login");
    }
  }, [token, router]);

  // Fetch reservations for dropdown
  const fetchReservations = async () => {
    try {
      setLoadingReservations(true);
      const response = await fetch("http://localhost:5000/api/reservations", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch reservations");
      }

      const data = await response.json();
      setReservations(data);
    } catch (err) {
      console.error("Error fetching reservations:", err);
      setError("Failed to load reservations");
    } finally {
      setLoadingReservations(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchReservations();
    }
  }, [token]);

  // Auto-fill amount when reservation is selected
  const handleReservationChange = (reservationId: string) => {
    setFormData({ ...formData, reservationId });
    
    if (reservationId) {
      const selectedReservation = reservations.find(r => r._id === reservationId);
      if (selectedReservation && selectedReservation.totalAmount) {
        setFormData(prev => ({
          ...prev,
          reservationId,
          amount: selectedReservation.totalAmount.toString()
        }));
      }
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
    if (!formData.reservationId) {
      setError("Please select a reservation");
      setLoading(false);
      return;
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError("Please enter a valid amount");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reservationId: formData.reservationId,
          amount: parseFloat(formData.amount),
          method: formData.method,
          status: formData.status,
          paymentDate: formData.paymentDate || undefined,
          comingFrom: formData.comingFrom,
          billingInstructions: formData.billingInstructions,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create payment");
      }

      alert("Payment created successfully ✅");
      router.push("/payments");
    } catch (err: any) {
      console.error("Error creating payment:", err);
      setError(err.message || "Failed to create payment");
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
          className="mr-4 text-gray-600 hover:text-gray-800"
        >
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Add New Payment</h1>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Reservation Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reservation *
            </label>
            {loadingReservations ? (
              <div className="text-gray-500">Loading reservations...</div>
            ) : (
              <select
                name="reservationId"
                value={formData.reservationId}
                onChange={(e) => handleReservationChange(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select a reservation</option>
                {reservations.map((reservation) => (
                  <option key={reservation._id} value={reservation._id}>
                    {reservation.guest?.name || "Unknown Guest"} - Room{" "}
                    {reservation.room?.roomNumber || "N/A"} (
                    {formatDate(reservation.checkInDate)} to{" "}
                    {formatDate(reservation.checkOutDate)})
                    {reservation.totalAmount && ` - $${reservation.totalAmount}`}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              step="0.01"
              min="0"
              placeholder="Enter payment amount"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method *
            </label>
            <select
              name="method"
              value={formData.method}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="cash">Cash</option>
              <option value="credit_card">Credit Card</option>
              <option value="btc">Bitcoin</option>
              <option value="others">Others</option>
            </select>
          </div>

          {/* Payment Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Status *
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="partial">Partial</option>
            </select>
          </div>

          {/* Payment Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Date
            </label>
            <input
              type="date"
              name="paymentDate"
              value={formData.paymentDate}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-sm text-gray-500 mt-1">
              Leave empty to use current date/time
            </p>
          </div>

          {/* Coming From */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Source/Reference
            </label>
            <input
              type="text"
              name="comingFrom"
              value={formData.comingFrom}
              onChange={handleInputChange}
              placeholder="e.g., Walk-in, Online booking, Travel agency"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Billing Instructions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Billing Instructions
            </label>
            <textarea
              name="billingInstructions"
              value={formData.billingInstructions}
              onChange={handleInputChange}
              rows={3}
              placeholder="Any special billing instructions or notes..."
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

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
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition duration-200 disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Payment"}
            </button>
          </div>
        </form>
      </div>

      {/* Form Hints */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-800 mb-2">💡 Tips:</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Select a reservation to automatically fill the suggested amount</li>
          <li>• Payment date will default to current time if left empty</li>
          <li>• Use "Source/Reference" to track where the payment came from</li>
          <li>• Add billing instructions for special payment arrangements</li>
        </ul>
      </div>
    </div>
  );
}