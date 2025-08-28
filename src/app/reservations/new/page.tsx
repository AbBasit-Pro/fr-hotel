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
  status: string;
  capacity: number;
}

export default function NewReservationPage() {
  const { token } = useAuth();
  const router = useRouter();

  const [guests, setGuests] = useState<Guest[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [form, setForm] = useState({
    guestId: "",
    roomId: "",
    checkIn: "",
    checkOut: "",
    numberOfGuests: 1,
    totalRooms: 1,
    advanceReceipt: 0,
    arrivalDate: "",
    arrivalTime: "",
    estimatedStay: "",
    departureDate: "",
    departureTime: "",
    stayDuration: "",
    remarks: "",
      status: "pending", // <-- new field added

  });

  // Fetch Guests
  useEffect(() => {
    if (!token) return;
    fetch("http://localhost:5000/api/guests", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setGuests)
      .catch((err) => console.error(err));
  }, [token]);

  // Fetch Rooms (only available)
  useEffect(() => {
    if (!token) return;
    fetch("http://localhost:5000/api/rooms", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setRooms(data.filter((room: Room) => room.status === "available"));
      })
      .catch((err) => console.error(err));
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: ["numberOfGuests", "totalRooms", "advanceReceipt"].includes(name) ? Number(value) : value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/reservations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        alert("Reservation created successfully ✅");
        router.push("/reservations");
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to create reservation ❌");
      }
    } catch (err) {
      console.error("Error creating reservation:", err);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white shadow-lg rounded-lg">
      <h1 className="text-2xl font-bold mb-6">New Reservation</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Guest */}
        <div>
          <label className="block text-sm font-medium">Select Guest</label>
          <select
            name="guestId"
            value={form.guestId}
            onChange={handleChange}
            className="w-full mt-1 border rounded-md p-2"
            required
          >
            <option value="">-- Choose Guest --</option>
            {guests.map((guest) => (
              <option key={guest._id} value={guest._id}>
                {guest.firstName} {guest.lastName}
              </option>
            ))}
          </select>
        </div>

        {/* Room */}
        <div>
          <label className="block text-sm font-medium">Select Room</label>
          <select
            name="roomId"
            value={form.roomId}
            onChange={handleChange}
            className="w-full mt-1 border rounded-md p-2"
            required
          >
            <option value="">-- Choose Room --</option>
            {rooms.map((room) => (
              <option key={room._id} value={room._id}>
                Room {room.roomNumber} (max {room.capacity})
              </option>
            ))}
          </select>
        </div>

        {/* Number of Guests */}
        <div>
          <label className="block text-sm font-medium">Number of Guests</label>
          <input
            type="number"
            name="numberOfGuests"
            value={form.numberOfGuests}
            min={1}
            onChange={handleChange}
            className="w-full mt-1 border rounded-md p-2"
            required
          />
        </div>

        {/* Total Rooms */}
        <div>
          <label className="block text-sm font-medium">Total Rooms</label>
          <input
            type="number"
            name="totalRooms"
            value={form.totalRooms}
            min={1}
            onChange={handleChange}
            className="w-full mt-1 border rounded-md p-2"
          />
        </div>

        {/* Advance Payment */}
        <div>
          <label className="block text-sm font-medium">Advance Payment ($)</label>
          <input
            type="number"
            name="advanceReceipt"
            value={form.advanceReceipt}
            min={0}
            onChange={handleChange}
            className="w-full mt-1 border rounded-md p-2"
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Check-In Date</label>
            <input
              type="date"
              name="checkIn"
              value={form.checkIn}
              onChange={handleChange}
              className="w-full mt-1 border rounded-md p-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium">Check-Out Date</label>
            <input
              type="date"
              name="checkOut"
              value={form.checkOut}
              onChange={handleChange}
              className="w-full mt-1 border rounded-md p-2"
              required
            />
          </div>
        </div>

        {/* Arrival & Departure */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Arrival Date</label>
            <input type="date" name="arrivalDate" value={form.arrivalDate} onChange={handleChange} className="w-full mt-1 border rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Arrival Time</label>
            <input type="time" name="arrivalTime" value={form.arrivalTime} onChange={handleChange} className="w-full mt-1 border rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Departure Date</label>
            <input type="date" name="departureDate" value={form.departureDate} onChange={handleChange} className="w-full mt-1 border rounded-md p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium">Departure Time</label>
            <input type="time" name="departureTime" value={form.departureTime} onChange={handleChange} className="w-full mt-1 border rounded-md p-2" />
          </div>
        </div>

        {/* Stay Duration & Estimated Stay */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium">Estimated Stay</label>
            <input type="text" name="estimatedStay" value={form.estimatedStay} onChange={handleChange} className="w-full mt-1 border rounded-md p-2" placeholder="e.g. 3 nights" />
          </div>
          <div>
            <label className="block text-sm font-medium">Stay Duration</label>
            <input type="text" name="stayDuration" value={form.stayDuration} onChange={handleChange} className="w-full mt-1 border rounded-md p-2" placeholder="e.g. 72 hours" />
          </div>
        </div>

        {/* Remarks */}
        <div>
          <label className="block text-sm font-medium">Remarks</label>
          <textarea
            name="remarks"
            value={form.remarks}
            onChange={handleChange}
            className="w-full mt-1 border rounded-md p-2"
            placeholder="Any special instructions..."
          ></textarea>
        </div>
        {/* Status */}
<div>
  <label className="block text-sm font-medium">Status</label>
  <select
    name="status"
    value={form.status || "pending"}
    onChange={handleChange}
    className="w-full mt-1 border rounded-md p-2"
    required
  >
    <option value="pending">Pending</option>
    <option value="confirmed">Confirmed</option>
    <option value="checked_in">Checked In</option>
    <option value="checked_out">Checked Out</option>
    <option value="cancelled">Cancelled</option>
  </select>
</div>


        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg">
          Create Reservation
        </button>
      </form>
    </div>
  );
}
