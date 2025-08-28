"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";

interface Guest {
  _id: string;
  guestId: string;
  firstName: string;
  lastName: string;
  contactNo?: string;
  nationality?: string;
  cnicNo?: string;
  email?: string;
  companyName?: string;
  passportNo?: string;
  placeOfIssue?: string;
  reference?: string;
  expiryDate?: string;
  address?: string;
  identityAttachment?: string; // image filename
  createdAt: string;
  updatedAt: string;
}

export default function GuestsPage() {
  const { token } = useAuth();
  const router = useRouter();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Redirect if not authenticated
  useEffect(() => {
    if (!token) router.push("/login");
  }, [token, router]);

  // Fetch guests
  const fetchGuests = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/guests", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to fetch guests");

      const data: unknown = await response.json();
      if (Array.isArray(data)) {
        setGuests(data as Guest[]);
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load guests");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchGuests();
  }, [fetchGuests]);

  // Delete guest
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this guest?")) return;

    try {
      const response = await fetch(`http://localhost:5000/api/guests/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Failed to delete guest");

      setGuests((prev) => prev.filter((guest) => guest._id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete guest");
    }
  };

  // Filter guests
  const filteredGuests = guests.filter((guest) => {
    const fullName = `${guest.firstName} ${guest.lastName}`.toLowerCase();
    return (
      fullName.includes(searchTerm.toLowerCase()) ||
      guest.guestId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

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
        <h1 className="text-2xl font-bold text-gray-800">Guest Management</h1>
        <button
          onClick={() => router.push("/guests/new")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200"
        >
          Add New Guest
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search Guests
        </label>
        <input
          type="text"
          placeholder="Search by name, ID, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Guests Grid */}
      {filteredGuests.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-500 text-lg">No guests found</div>
          <button
            onClick={() => router.push("/guests/new")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition duration-200"
          >
            Add First Guest
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGuests.map((guest) => (
            <div
              key={guest._id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      {guest.firstName} {guest.lastName}
                    </h3>
                    <p className="text-gray-600 text-sm">Guest ID: {guest.guestId}</p>
                  </div>
                  {guest.identityAttachment ? (
                    <Image
                      src={`http://localhost:5000/uploads/${guest.identityAttachment}`}
                      alt="ID"
                      width={48}
                      height={48}
                      className="rounded-full object-cover border"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gray-200 border flex items-center justify-center text-gray-400 text-xs">
                      N/A
                    </div>
                  )}
                </div>

                <div className="space-y-1 text-sm text-gray-700 mb-4">
                  {guest.email && <p><strong>Email:</strong> {guest.email}</p>}
                  {guest.contactNo && <p><strong>Contact:</strong> {guest.contactNo}</p>}
                  {guest.nationality && <p><strong>Nationality:</strong> {guest.nationality}</p>}
                  {guest.cnicNo && <p><strong>CNIC:</strong> {guest.cnicNo}</p>}
                  {guest.passportNo && <p><strong>Passport:</strong> {guest.passportNo}</p>}
                  {guest.address && <p><strong>Address:</strong> {guest.address}</p>}
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => router.push(`/guests/${guest._id}`)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm transition duration-200"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => router.push(`/guests/${guest._id}/edit`)}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg text-sm transition duration-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(guest._id)}
                    className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg text-sm transition duration-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-blue-600">{guests.length}</div>
          <div className="text-gray-600">Total Guests</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-green-600">
            {guests.filter((g) => g.nationality?.toLowerCase() === "pakistani").length}
          </div>
          <div className="text-gray-600">Pakistani</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="text-2xl font-bold text-purple-600">
            {guests.filter((g) => g.nationality?.toLowerCase() !== "pakistani").length}
          </div>
          <div className="text-gray-600">Foreign</div>
        </div>
      </div>
    </div>
  );
}
