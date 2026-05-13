import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";
import AdminLayout from "../components/AdminLayout";

export default function AdminOrdersPage() {

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    /* =====================================
       FETCH ORDERS
    ===================================== */

    const fetchOrders = async () => {

        try {

            const token = localStorage.getItem("token");

            const res = await axios.get(
                "http://localhost:5000/api/orders",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            console.log("Orders:", res.data);

            setOrders(res.data);

        } catch (err) {

            console.error(
                "❌ Error fetching orders:",
                err.response?.data || err.message
            );
        }
    };

    /* =====================================
       MARK COMPLETED
    ===================================== */

    const markCompleted = async (id) => {

        try {

            const token = localStorage.getItem("token");

            await axios.put(
                `http://localhost:5000/api/orders/${id}`,
                {
                    status: "Completed",
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            fetchOrders();

        } catch (err) {

            console.error(
                "❌ Error updating order:",
                err.response?.data || err.message
            );
        }
    };

    /* =====================================
       DELETE ORDER
    ===================================== */

    const deleteOrder = async (id) => {

        try {

            const token = localStorage.getItem("token");

            await axios.delete(
                `http://localhost:5000/api/orders/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            fetchOrders();

        } catch (err) {

            console.error(
                "❌ Error deleting order:",
                err.response?.data || err.message
            );
        }
    };

    return (

        <AdminLayout title="Orders">

            <div className="p-8 bg-gray-50 min-h-screen">

                <h1 className="text-3xl font-bold text-center mb-8 text-[#A678E3]">
                    🧾 Admin Orders Management
                </h1>

                {/* TABLE */}

                <div className="overflow-x-auto bg-white rounded-2xl shadow-lg">

                    <table className="min-w-full text-sm text-gray-700">

                        <thead className="bg-purple-100 text-left">

                            <tr>

                                <th className="px-4 py-3">
                                    Customer
                                </th>

                                <th className="px-4 py-3">
                                    Contact
                                </th>

                                <th className="px-4 py-3">
                                    Order Type
                                </th>

                                <th className="px-4 py-3">
                                    Items
                                </th>

                                <th className="px-4 py-3">
                                    Total
                                </th>

                                <th className="px-4 py-3">
                                    Status
                                </th>

                                <th className="px-4 py-3">
                                    Actions
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {orders.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="7"
                                        className="text-center py-10 text-gray-400"
                                    >
                                        No Orders Found
                                    </td>

                                </tr>

                            ) : (

                                orders.map((order) => (

                                    <tr
                                        key={order._id}
                                        className="border-b hover:bg-gray-50 transition"
                                    >

                                        <td className="px-4 py-3 font-medium">
                                            {order.customerName || "N/A"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {order.contactNumber || "N/A"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {order.orderType || "N/A"}
                                        </td>

                                        <td className="px-4 py-3">

                                            {Array.isArray(order.items)
                                                ? order.items.map((item, i) => (
                                                    <span key={i}>
                                                        {item.name || item.itemName} × {item.quantity || item.qty}
                                                        {i < order.items.length - 1 && ", "}
                                                    </span>
                                                ))
                                                : "No items"}

                                        </td>

                                        <td className="px-4 py-3 font-semibold text-[#A678E3]">
                                            $
                                            {order.total
                                                ? Number(order.total).toFixed(2)
                                                : "0.00"}
                                        </td>

                                        <td className="px-4 py-3">

                                            <span
                                                className={`px-3 py-1 rounded-full text-sm font-medium ${
                                                    order.status === "Completed"
                                                        ? "bg-green-200 text-green-800"
                                                        : "bg-yellow-200 text-yellow-800"
                                                }`}
                                            >
                                                {order.status || "Pending"}
                                            </span>

                                        </td>

                                        <td className="px-4 py-3 flex gap-2">

                                            {order.status !== "Completed" && (

                                                <button
                                                    onClick={() =>
                                                        markCompleted(order._id)
                                                    }
                                                    className="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded-md text-sm"
                                                >
                                                    Complete
                                                </button>

                                            )}

                                            <button
                                                onClick={() =>
                                                    deleteOrder(order._id)
                                                }
                                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-sm"
                                            >
                                                Delete
                                            </button>

                                            <button
                                                onClick={() =>
                                                    setSelectedOrder(order)
                                                }
                                                className="bg-indigo-500 hover:bg-indigo-600 text-white px-3 py-1 rounded-md text-sm"
                                            >
                                                Details
                                            </button>

                                        </td>

                                    </tr>

                                ))
                            )}

                        </tbody>

                    </table>

                </div>

                {/* MODAL */}

                {selectedOrder && (

                    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

                        <div className="bg-white p-6 rounded-2xl shadow-xl w-[95%] max-w-md">

                            <h2 className="text-2xl font-bold mb-4 text-[#A678E3]">
                                Order Details
                            </h2>

                            <p>
                                <strong>Customer:</strong>{" "}
                                {selectedOrder.customerName}
                            </p>

                            <p>
                                <strong>Contact:</strong>{" "}
                                {selectedOrder.contactNumber}
                            </p>

                            <p>
                                <strong>Order Type:</strong>{" "}
                                {selectedOrder.orderType}
                            </p>

                            <p>
                                <strong>Status:</strong>{" "}
                                {selectedOrder.status}
                            </p>

                            <p>
                                <strong>Total:</strong> $
                                {Number(selectedOrder.total).toFixed(2)}
                            </p>

                            <p className="mt-4 font-semibold">
                                Items:
                            </p>

                            <ul className="list-disc ml-6 mt-2">

                                {selectedOrder.items?.map((item, i) => (

                                    <li key={i}>
                                        {item.name || item.itemName} ×{" "}
                                        {item.quantity || item.qty}
                                    </li>

                                ))}

                            </ul>

                            <div className="mt-6 text-right">

                                <button
                                    onClick={() =>
                                        setSelectedOrder(null)
                                    }
                                    className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded-lg"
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