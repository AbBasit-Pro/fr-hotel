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

interface Payment {
  _id: string;
  reservation: Reservation;
  amount: number;
  method: "cash" | "credit_card" | "btc" | "others";
  status: "pending" | "paid" | "partial";
  paymentDate: string;
  comingFrom: string;
  billingInstructions: string;
  createdAt: string;
  updatedAt: string;
}

export default function PaymentDetailPage() {
  const { token } = useAuth();
  const router = useRouter();
  const params = useParams();
  const paymentId = params.id as string;

  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Redirect if not authenticated
  useEffect(() => {
    if (!token) {
      router.push("/login");
    }
  }, [token, router]);

  // Fetch payment details
  const fetchPayment = async () => {
    try {
      setLoading(true);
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
    } catch (err) {
      console.error("Error fetching payment:", err);
      setError("Failed to load payment details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && paymentId) {
      fetchPayment();
    }
  }, [token, paymentId]);

  // Delete payment
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this payment?")) return;

    try {
      const response = await fetch(`http://localhost:5000/api/payments/${paymentId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete payment");
      }

      alert("Payment deleted successfully ✅");
      router.push("/payments");
    } catch (err) {
      console.error("Error deleting payment:", err);
      alert("Failed to delete payment ❌");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "text-green-600 bg-green-100";
      case "pending":
        return "text-yellow-600 bg-yellow-100";
      case "partial":
        return "text-orange-600 bg-orange-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case "cash":
        return "text-blue-600 bg-blue-100";
      case "credit_card":
        return "text-purple-600 bg-purple-100";
      case "btc":
        return "text-orange-600 bg-orange-100";
      case "others":
        return "text-gray-600 bg-gray-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (!token) {
    return <div>Redirecting...</div>;
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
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

  if (!payment) {
    return (
      <div className="p-6">
        <div className="text-center text-gray-500">Payment not found</div>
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
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button
            onClick={() => router.back()}
            className="mr-4 text-gray-600 hover:text-gray-800"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Payment Details</h1>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => router.push(`/payments/${paymentId}/edit`)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200"
          >
            Edit Payment
          </button>
          <button
            onClick={handleDelete}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition duration-200"
          >
            Delete Payment
          </button>
        </div>
      </div>

      {/* Payment Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Details Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Payment Information</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-600">Amount:</span>
              <span className="text-2xl font-bold text-green-600">
                {formatCurrency(payment.amount)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-600">Status:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(payment.status)}`}>
                {payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-600">Payment Method:</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getMethodColor(payment.method)}`}>
                {payment.method === "credit_card" ? "Credit Card" : 
                 payment.method === "btc" ? "Bitcoin" : 
                 payment.method.charAt(0).toUpperCase() + payment.method.slice(1)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-600">Payment Date:</span>
              <span className="text-gray-800">{formatDate(payment.paymentDate)}</span>
            </div>

            {payment.comingFrom && (
              <div className="flex justify-between items-center">
                <span className="font-medium text-gray-600">Source:</span>
                <span className="text-gray-800">{payment.comingFrom}</span>
              </div>
            )}

            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-600">Created:</span>
              <span className="text-gray-800">{formatDate(payment.createdAt)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-600">Last Updated:</span>
              <span className="text-gray-800">{formatDate(payment.updatedAt)}</span>
            </div>
          </div>

          {payment.billingInstructions && (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <h3 className="font-medium text-gray-600 mb-2">Billing Instructions:</h3>
              <p className="text-gray-800 bg-gray-50 p-3 rounded-lg">
                {payment.billingInstructions}
              </p>
            </div>
          )}
        </div>

        {/* Reservation Details Card */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Related Reservation</h2>
          
          {payment.reservation ? (
            <div className="space-y-4">
              {/* Guest Information */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="font-medium text-gray-600 mb-2">Guest Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium">{payment.reservation.guest?.name || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Email:</span>
                    <span className="font-medium">{payment.reservation.guest?.email || "N/A"}</span>
                  </div>
                  {payment.reservation.guest?.phone && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{payment.reservation.guest.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Room Information */}
              <div className="border-b border-gray-200 pb-4">
                <h3 className="font-medium text-gray-600 mb-2">Room Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room Number:</span>
                    <span className="font-medium">{payment.reservation.room?.roomNumber || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Room Type:</span>
                    <span className="font-medium capitalize">{payment.reservation.room?.type || "N/A"}</span>
                  </div>
                  {payment.reservation.room?.capacity && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Capacity:</span>
                      <span className="font-medium">{payment.reservation.room.capacity} guests</span>
                    </div>
                  )}
                  {payment.reservation.room?.pricePerNight && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Price per Night:</span>
                      <span className="font-medium">{formatCurrency(payment.reservation.room.pricePerNight)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Reservation Details */}
              <div>
                <h3 className="font-medium text-gray-600 mb-2">Reservation Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-in:</span>
                    <span className="font-medium">{formatDate(payment.reservation.checkInDate)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Check-out:</span>
                    <span className="font-medium">{formatDate(payment.reservation.checkOutDate)}</span>
                  </div>
                  {payment.reservation.totalAmount && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="font-medium text-green-600">
                        {formatCurrency(payment.reservation.totalAmount)}
                      </span>
                    </div>
                  )}
                  {payment.reservation.status && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className="font-medium capitalize">{payment.reservation.status}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => router.push(`/reservations/${payment.reservation._id}`)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 px-4 rounded-lg transition duration-200"
                >
                  View Full Reservation Details
                </button>
              </div>
            </div>
          ) : (
            <div className="text-gray-500">No reservation information available</div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-8 flex justify-center space-x-4">
        <button
          onClick={() => router.push("/payments")}
          className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-6 py-2 rounded-lg transition duration-200"
        >
          Back to Payments
        </button>
        <button
          onClick={() => router.push(`/payments/${paymentId}/edit`)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition duration-200"
        >
          Edit This Payment
        </button>
      </div>
    </div>
  );
}