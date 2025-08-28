"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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

interface Payment {
  _id: string;
  reservation: Reservation;
  amount: number;
  method: "cash" | "credit_card" | "btc" | "others";
  status: "pending" | "paid" | "partial";
  paymentDate: string;
  comingFrom: string;
  billingInstructions: string;
}

export default function EditPaymentPage() {
  const { token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const paymentId = params.id as string;

  const [loading, setLoading] = useState(false);
  const [loadingPayment, setLoadingPayment] = useState(true);
  const [loadingReservations, setLoadingReservations] = useState(true);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);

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

  // Fetch payment details
  const fetchPayment = async () => {
    try {
      setLoadingPayment(true);
      const response = await fetch(`http://localhost:5000/api/payments/${paymentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError("Payment not found");
        } else {
          throw new Error("Failed to fetch payment");
        }
        return;
      }

      const data = await response.json();
      setPayment(data);

      // Pre-fill form with payment data
      setFormData({
        reservationId: data.reservation._id,
        amount: data.amount.toString(),
        method: data.method,
        status: data.status,
        paymentDate: data.paymentDate ? new Date(data.paymentDate).toISOString().split('T')[0] : "",
        comingFrom: data.comingFrom || "",
        billingInstructions: data.billingInstructions || "",
      });
    } catch (err) {
      console.error("Error fetching payment:", err);
      setError("Failed to load payment details");
    } finally {
      setLoadingPayment(false);
    }
  };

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
    } finally {
      setLoadingReservations(false);
    }
  };

  useEffect(() => {
    if (token && paymentId) {
      fetchPayment();
      fetchReservations();
    }
  }, [token, paymentId]);

  // Handle form input changes
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Auto-fill amount when reservation changes
  const handleReservationChange = (reservationId: string) => {
    setFormData({ ...formData, reservationId });
    
    if (reservationId && reservationId !== payment?.reservation._id) {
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

  // Handle form submission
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
      const response = await fetch(`http://localhost:5000/api/payments/${paymentId}`, {
        method: "PUT",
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
        throw new Error(errorData.error || "Failed to update payment");
      }

      alert("Payment updated successfully ✅");
      router.push(`/payments/${paymentId}`);
    } catch (err: any) {
      console.error("Error updating payment:", err);
      setError(err.message || "Failed to update payment");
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

  if (loadingPayment) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error && !payment) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
        <button
          onClick={() => router.push("/payments")}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
        >
          Back to Payments
        </button>
      </div>
    );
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
        <h1 className="text-2xl font-bold text-gray-800">Edit Payment</h1>
      </div>

      {/* Current Payment Info */}
      {payment && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-blue-800 mb-2">Current Payment Info:</h3>
          <div className="text-sm text-blue-700 grid grid-cols-2 gap-2">
            <div>Amount: <span className="font-medium">${payment.amount}</span></div>
            <div>Status: <span className="font-medium capitalize">{payment.status}</span></div>
            <div>Method: <span className="font-medium">{payment.method}</span></div>
            <div>Guest: <span className="font-medium">{payment.reservation.guest?.name || "N/A"}</span></div>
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
              Leave empty to keep current date/time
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
              {loading ? "Updating..." : "Update Payment"}
            </button>
          </div>
        </form>
      </div>

      {/* Form Hints */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-medium text-yellow-800 mb-2">⚠️ Important:</h3>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• Changing the reservation will auto-update the suggested amount</li>
          <li>• Leave payment date empty to keep the existing date</li>
          <li>• Make sure to update the status if payment has been completed</li>
          <li>• All changes will be tracked with updated timestamp</li>
        </ul>
      </div>
    </div>
  );
}