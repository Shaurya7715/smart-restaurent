import AdminLayout from "../components/AdminLayout";
import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";
import Swal from "sweetalert2";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminReservationsPage() {

    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedReservation, setSelectedReservation] = useState(null);

    useEffect(() => {
        fetchReservations();
    }, []);

    /* =========================================
       FETCH RESERVATIONS
    ========================================= */

    const fetchReservations = async () => {

        try {

            setLoading(true);

            const res = await axios.get(
                "http://localhost:5000/api/reservations"
            );

            setReservations(res.data || []);

        } catch (err) {

            console.error("❌ Error fetching reservations:", err);

            Swal.fire(
                "Error",
                "Failed to load reservation data.",
                "error"
            );

        } finally {
            setLoading(false);
        }
    };

    /* =========================================
       CONFIRM RESERVATION
    ========================================= */

    const handleConfirm = async (id) => {

        try {

            await axios.put(
                `http://localhost:5000/api/reservations/${id}`,
                {
                    status: "Confirmed",
                }
            );

            Swal.fire({
                icon: "success",
                title: "Reservation Confirmed!",
                text: "Reservation status updated successfully.",
                confirmButtonColor: "#A678E3",
            });

            fetchReservations();

        } catch (err) {

            console.error(err);

            Swal.fire(
                "Error",
                "Failed to confirm reservation.",
                "error"
            );
        }
    };

    /* =========================================
       DELETE RESERVATION
    ========================================= */

    const handleDelete = async (id) => {

        const result = await Swal.fire({
            title: "Delete Reservation?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            cancelButtonColor: "#A678E3",
            confirmButtonText: "Delete",
        });

        if (!result.isConfirmed) return;

        try {

            await axios.delete(
                `http://localhost:5000/api/reservations/${id}`
            );

            Swal.fire(
                "Deleted!",
                "Reservation removed successfully.",
                "success"
            );

            fetchReservations();

        } catch (err) {

            console.error(err);

            Swal.fire(
                "Error",
                "Failed to delete reservation.",
                "error"
            );
        }
    };

    return (

        <AdminLayout title="Reservations">

            <div className="max-w-7xl mx-auto">

                {/* HEADER */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">

                    <div>
                        <h1 className="text-4xl font-bold text-gray-800">
                            Reservation Management
                        </h1>

                        <p className="text-gray-500 mt-2">
                            Manage all customer table reservations easily.
                        </p>
                    </div>

                    <Link
                        to="/admin/dashboard"
                        className="flex items-center gap-2 bg-black text-white px-5 py-3 rounded-2xl hover:bg-[#A678E3] transition w-fit"
                    >
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </Link>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

                    <div className="bg-white rounded-3xl p-6 shadow-lg">
                        <p className="text-gray-500">
                            Total Reservations
                        </p>

                        <h2 className="text-4xl font-bold mt-3 text-[#A678E3]">
                            {reservations.length}
                        </h2>
                    </div>

                    <div className="bg-white rounded-3xl p-6 shadow-lg">
                        <p className="text-gray-500">
                            Confirmed
                        </p>

                        <h2 className="text-4xl font-bold mt-3 text-green-500">
                            {
                                reservations.filter(
                                    (r) =>
                                        r.status === "Confirmed"
                                ).length
                            }
                        </h2>
                    </div>

                    <div className="bg-white rounded-3xl p-6 shadow-lg">
                        <p className="text-gray-500">
                            Pending
                        </p>

                        <h2 className="text-4xl font-bold mt-3 text-orange-500">
                            {
                                reservations.filter(
                                    (r) =>
                                        r.status !== "Confirmed"
                                ).length
                            }
                        </h2>
                    </div>

                </div>

                {/* LOADING */}
                {loading ? (

                    <div className="bg-white rounded-3xl p-20 shadow-lg text-center">

                        <h2 className="text-2xl font-bold text-[#A678E3]">
                            Loading Reservations...
                        </h2>

                    </div>

                ) : (

                    <div className="overflow-x-auto bg-white rounded-3xl shadow-xl">

                        <table className="min-w-full text-sm text-gray-700">

                            <thead className="bg-[#A678E3] text-white">

                                <tr>
                                    <th className="px-6 py-4 text-left">
                                        Customer
                                    </th>

                                    <th className="px-6 py-4 text-left">
                                        Contact
                                    </th>

                                    <th className="px-6 py-4 text-left">
                                        Date
                                    </th>

                                    <th className="px-6 py-4 text-left">
                                        Time
                                    </th>

                                    <th className="px-6 py-4 text-left">
                                        Guests
                                    </th>

                                    <th className="px-6 py-4 text-left">
                                        Status
                                    </th>

                                    <th className="px-6 py-4 text-center">
                                        Actions
                                    </th>
                                </tr>

                            </thead>

                            <tbody>

                                {reservations.length === 0 ? (

                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center py-10 text-gray-400"
                                        >
                                            No reservations found.
                                        </td>
                                    </tr>

                                ) : (

                                    reservations.map((r) => (

                                        <tr
                                            key={r._id}
                                            className="border-b hover:bg-gray-50 transition"
                                        >

                                            <td className="px-6 py-4 font-semibold">
                                                {r.name || "N/A"}
                                            </td>

                                            <td className="px-6 py-4">
                                                {r.phone || r.contact || "N/A"}
                                            </td>

                                            <td className="px-6 py-4">
                                                {r.date || "N/A"}
                                            </td>

                                            <td className="px-6 py-4">
                                                {r.time || "N/A"}
                                            </td>

                                            <td className="px-6 py-4">
                                                {r.guests || "N/A"}
                                            </td>

                                            <td className="px-6 py-4">

                                                <span
                                                    className={`px-4 py-1 rounded-full text-xs font-semibold ${r.status === "Confirmed"
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-orange-100 text-orange-700"
                                                        }`}
                                                >
                                                    {r.status || "Pending"}
                                                </span>

                                            </td>

                                            <td className="px-6 py-4">

                                                <div className="flex flex-wrap gap-2 justify-center">

                                                    {r.status !== "Confirmed" && (

                                                        <button
                                                            onClick={() =>
                                                                handleConfirm(r._id)
                                                            }
                                                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm"
                                                        >
                                                            Confirm
                                                        </button>

                                                    )}

                                                    <button
                                                        onClick={() =>
                                                            setSelectedReservation(r)
                                                        }
                                                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm"
                                                    >
                                                        View
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(r._id)
                                                        }
                                                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm"
                                                    >
                                                        Delete
                                                    </button>

                                                </div>

                                            </td>

                                        </tr>
                                    ))
                                )}

                            </tbody>
                        </table>
                    </div>
                )}

                {/* =========================================
                   RESERVATION DETAILS MODAL
                ========================================= */}

                {selectedReservation && (

                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">

                        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-8 relative">

                            <button
                                onClick={() =>
                                    setSelectedReservation(null)
                                }
                                className="absolute top-4 right-4 text-gray-400 hover:text-black text-xl"
                            >
                                ✕
                            </button>

                            <div className="flex items-center gap-3 mb-6">

                                <div className="bg-[#A678E3] text-white p-3 rounded-2xl">
                                    <CalendarDays size={24} />
                                </div>

                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">
                                        Reservation Details
                                    </h2>

                                    <p className="text-gray-500 text-sm">
                                        Customer reservation information
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4 text-gray-700">

                                <div>
                                    <strong>Name:</strong>{" "}
                                    {selectedReservation.name}
                                </div>

                                <div>
                                    <strong>Email:</strong>{" "}
                                    {selectedReservation.email || "N/A"}
                                </div>

                                <div>
                                    <strong>Phone:</strong>{" "}
                                    {selectedReservation.phone || "N/A"}
                                </div>

                                <div>
                                    <strong>Date:</strong>{" "}
                                    {selectedReservation.date}
                                </div>

                                <div>
                                    <strong>Time:</strong>{" "}
                                    {selectedReservation.time}
                                </div>

                                <div>
                                    <strong>Guests:</strong>{" "}
                                    {selectedReservation.guests}
                                </div>

                                <div>
                                    <strong>Status:</strong>{" "}
                                    {selectedReservation.status || "Pending"}
                                </div>

                                <div>
                                    <strong>Notes:</strong>{" "}
                                    {selectedReservation.notes || "No notes"}
                                </div>

                            </div>

                            <div className="mt-8 text-right">

                                <button
                                    onClick={() =>
                                        setSelectedReservation(null)
                                    }
                                    className="bg-[#A678E3] hover:bg-[#8C5DD8] text-white px-6 py-3 rounded-2xl"
                                >
                                    Close
                                </button>

                            </div>
                        </div>
                    </div>
                )}

            </div>

        </AdminLayout>
    );
}