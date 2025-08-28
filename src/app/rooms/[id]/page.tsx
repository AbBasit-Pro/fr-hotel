"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface Room {
  _id: string;
  roomNumber: string;
  type: string;
  capacity: number;
  pricePerNight: number;
  status: 'available' | 'booked' | 'maintenance';
  createdAt: string;
  updatedAt: string;
}

export default function RoomDetailsPage() {
  const { token, role } = useAuth();
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  const params = useParams();
  const roomId = params.id;

  // Redirect if not authenticated
  useEffect(() => {
    if (!token) {
      router.push("/login");
    }
  }, [token, router]);

  // Fetch room details
  const fetchRoom = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/rooms/${roomId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Room not found");
        }
        throw new Error("Failed to fetch room details");
      }

      const data = await response.json();
      setRoom(data);
    } catch (err: any) {
      setError(err.message || "Failed to load room details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token && roomId) {
      fetchRoom();
    }
  }, [token, roomId]);

  // Delete room
  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this room?")) return;

    try {
      const response = await fetch(`http://localhost:5000/api/rooms/${roomId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to delete room");
      }

      router.push("/rooms");
    } catch (err: any) {
      setError(err.message || "Failed to delete room");
    }
  };

  // Update room status
  const handleStatusChange = async (newStatus: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/rooms/${roomId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update room status");
      }

      const updatedRoom = await response.json();
      setRoom(updatedRoom);
    } catch (err: any) {
      setError(err.message || "Failed to update room status");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-700 bg-green-100 border-green-200';
      case 'booked': return 'text-red-700 bg-red-100 border-red-200';
      case 'maintenance': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
          <button
            onClick={() => router.push("/rooms")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Back to Rooms
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center py-8">
            <div className="text-gray-500 text-lg">Room not found</div>
            <button
              onClick={() => router.push("/rooms")}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
            >
              Back to Rooms
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => router.push("/rooms")}
            className="text-blue-600 hover:text-blue-800 mb-4 flex items-center"
          >
            ← Back to Rooms
          </button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Room {room.roomNumber}
              </h1>
              <p className="text-gray-600 mt-2 capitalize">{room.type} Room</p>
            </div>
            <span className={`px-4 py-2 rounded-lg border font-medium ${getStatusColor(room.status)}`}>
              {room.status.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details Card */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Room Details</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Room Number
                  </label>
                  <div className="text-lg font-semibold text-gray-800">
                    {room.roomNumber}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Room Type
                  </label>
                  <div className="text-lg font-semibold text-gray-800 capitalize">
                    {room.type}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Capacity
                  </label>
                  <div className="text-lg font-semibold text-gray-800">
                    {room.capacity} guests
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Price per Night
                  </label>
                  <div className="text-lg font-semibold text-green-600">
                    ${room.pricePerNight.toFixed(2)}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Current Status
                  </label>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(room.status)}`}>
                    {room.status}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Room ID
                  </label>
                  <div className="text-sm text-gray-500 font-mono">
                    {room._id}
                  </div>
                </div>
              </div>

              {/* Timestamps */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                  <div>
                    <span className="font-medium">Created:</span>
                    <div>{formatDate(room.createdAt)}</div>
                  </div>
                  <div>
                    <span className="font-medium">Last Updated:</span>
                    <div>{formatDate(room.updatedAt)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Room Features Card */}
            <div className="bg-white rounded-lg shadow-md p-6 mt-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Room Features</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {room.type === 'Suite' && (
                  <>
                    <div className="flex items-center text-gray-700">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Separate Living Area
                    </div>
                    <div className="flex items-center text-gray-700">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Mini Bar
                    </div>
                    <div className="flex items-center text-gray-700">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Balcony
                    </div>
                  </>
                )}
                <div className="flex items-center text-gray-700">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Air Conditioning
                </div>
                <div className="flex items-center text-gray-700">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Free WiFi
                </div>
                <div className="flex items-center text-gray-700">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  TV
                </div>
                <div className="flex items-center text-gray-700">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Private Bathroom
                </div>
                <div className="flex items-center text-gray-700">
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                  Room Service
                </div>
                {room.type !== 'Single' && (
                  <div className="flex items-center text-gray-700">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Extra Space
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Panel */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
              
              <div className="space-y-3">
                {(role === "Manager" || role === "Admin") && (
                  <button
                    onClick={() => router.push(`/rooms/${room._id}/edit`)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition duration-200"
                  >
                    Edit Room
                  </button>
                )}

                {room.status === 'available' && (
                  <button
                    onClick={() => router.push(`/reservations/new?roomId=${room._id}`)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition duration-200"
                  >
                    Book Room
                  </button>
                )}

                <button
                  onClick={() => router.push(`/rooms/${room._id}/history`)}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition duration-200"
                >
                  View History
                </button>
              </div>
            </div>

            {/* Status Management */}
            {(role === "Manager" || role === "Admin" || role === "Receptionist") && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Status Management</h2>
                
                <div className="space-y-2">
                  {room.status !== 'available' && (
                    <button
                      onClick={() => handleStatusChange('available')}
                      className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-3 rounded-lg text-sm transition duration-200"
                    >
                      Mark Available
                    </button>
                  )}
                  
                  {room.status !== 'maintenance' && (
                    <button
                      onClick={() => handleStatusChange('maintenance')}
                      className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-3 rounded-lg text-sm transition duration-200"
                    >
                      Mark for Maintenance
                    </button>
                  )}
                  
                  {room.status !== 'booked' && (
                    <button
                      onClick={() => handleStatusChange('booked')}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded-lg text-sm transition duration-200"
                    >
                      Mark as Booked
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Room Statistics */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Room Statistics</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Revenue</span>
                  <span className="font-semibold text-green-600">$0.00</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Bookings</span>
                  <span className="font-semibold">0</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Occupancy Rate</span>
                  <span className="font-semibold">0%</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Average Stay</span>
                  <span className="font-semibold">0 nights</span>
                </div>
              </div>
            </div>

            {/* Danger Zone */}
            {(role === "Manager" || role === "Admin") && (
              <div className="bg-white rounded-lg shadow-md p-6 border-red-200">
                <h2 className="text-xl font-semibold text-red-600 mb-4">Danger Zone</h2>
                
                <p className="text-gray-600 text-sm mb-4">
                  Once you delete a room, there is no going back. Please be certain.
                </p>
                
                <button
                  onClick={handleDelete}
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition duration-200"
                >
                  Delete Room
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}