import React, { useEffect, useState } from "react";
import {
    ShoppingBag,
    UtensilsCrossed,
    CalendarDays,
    DollarSign,
} from "lucide-react";

import { Link } from "react-router-dom";
import axios from "../axiosConfig";
import AdminLayout from "../components/AdminLayout";

export default function AdminDashboard() {

    const [loading, setLoading] = useState(true);

    const [stats, setStats] = useState({
        orders: 0,
        menu: 0,
        reservations: 0,
        revenue: 0,
    });

    /* =========================================
       FETCH REAL DATA
    ========================================= */

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {

        try {

            setLoading(true);

            const [
                ordersRes,
                menuRes,
                reservationsRes,
            ] = await Promise.all([
                axios.get("http://localhost:5000/api/orders"),
                axios.get("http://localhost:5000/api/menu"),
                axios.get("http://localhost:5000/api/reservations"),
            ]);

            const orders = ordersRes.data || [];
            const menu = menuRes.data || [];
            const reservations = reservationsRes.data || [];

            // TOTAL REVENUE
            const revenue = orders.reduce((sum, order) => {
                return sum + Number(order.total || 0);
            }, 0);

            setStats({
                orders: orders.length,
                menu: menu.length,
                reservations: reservations.length,
                revenue,
            });

        } catch (err) {
            console.error("Dashboard Error:", err);
        } finally {
            setLoading(false);
        }
    };

    /* =========================================
       CARDS
    ========================================= */

    const cards = [
        {
            title: "Total Orders",
            value: stats.orders,
            icon: <ShoppingBag size={30} />,
            color: "from-purple-500 to-indigo-500",
        },
        {
            title: "Menu Items",
            value: stats.menu,
            icon: <UtensilsCrossed size={30} />,
            color: "from-pink-500 to-rose-500",
        },
        {
            title: "Reservations",
            value: stats.reservations,
            icon: <CalendarDays size={30} />,
            color: "from-cyan-500 to-blue-500",
        },
        {
            title: "Revenue",
            value: `$${stats.revenue.toFixed(2)}`,
            icon: <DollarSign size={30} />,
            color: "from-emerald-500 to-green-500",
        },
    ];

    return (
        <AdminLayout title="Dashboard">

            <div className="min-h-screen bg-[#F4F7FB] p-8">

                {/* HEADER */}
                <div className="flex justify-between items-center mb-10">

                    <div>
                        <h1 className="text-4xl font-bold text-gray-800">
                            Admin Dashboard
                        </h1>

                        <p className="text-gray-500 mt-2">
                            Welcome back 👋 Manage your restaurant easily.
                        </p>
                    </div>

                    <div className="bg-white px-5 py-3 rounded-2xl shadow">
                        <p className="text-sm text-gray-500">
                            Smart Restaurant System
                        </p>

                        <h2 className="font-bold text-lg text-[#A678E3]">
                            Admin Panel
                        </h2>
                    </div>
                </div>

                {/* LOADING */}
                {loading ? (
                    <div className="text-center py-20">
                        <h2 className="text-2xl font-bold text-[#A678E3]">
                            Loading Dashboard...
                        </h2>
                    </div>
                ) : (
                    <>
                        {/* STATS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                            {cards.map((card, index) => (

                                <div
                                    key={index}
                                    className="bg-white rounded-3xl p-6 shadow-lg hover:shadow-2xl transition duration-300 hover:-translate-y-1"
                                >

                                    <div className="flex items-center justify-between">

                                        <div>
                                            <p className="text-gray-500 text-sm">
                                                {card.title}
                                            </p>

                                            <h2 className="text-3xl font-bold mt-2 text-gray-800">
                                                {card.value}
                                            </h2>
                                        </div>

                                        <div
                                            className={`bg-gradient-to-r ${card.color} p-4 rounded-2xl text-white shadow-lg`}
                                        >
                                            {card.icon}
                                        </div>

                                    </div>
                                </div>
                            ))}

                        </div>

                        {/* QUICK ACTIONS */}
                        <div className="mt-12">

                            <h2 className="text-2xl font-bold mb-6 text-gray-800">
                                Quick Actions
                            </h2>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                                {/* MENU */}
                                <Link
                                    to="/admin/menu"
                                    className="bg-white p-6 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 block"
                                >
                                    <h3 className="text-xl font-bold mb-3 text-[#A678E3]">
                                        🍴 Manage Menu
                                    </h3>

                                    <p className="text-gray-500">
                                        Add, edit and delete food items.
                                    </p>
                                </Link>

                                {/* ORDERS */}
                                <Link
                                    to="/admin/orders"
                                    className="bg-white p-6 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 block"
                                >
                                    <h3 className="text-xl font-bold mb-3 text-[#A678E3]">
                                        🧾 Orders
                                    </h3>

                                    <p className="text-gray-500">
                                        Track and manage customer orders.
                                    </p>
                                </Link>

                                {/* RESERVATIONS */}
                                <Link
                                    to="/admin/reservations"
                                    className="bg-white p-6 rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 block"
                                >
                                    <h3 className="text-xl font-bold mb-3 text-[#A678E3]">
                                        📅 Reservations
                                    </h3>

                                    <p className="text-gray-500">
                                        Manage customer reservations.
                                    </p>
                                </Link>

                            </div>
                        </div>
                    </>
                )}

            </div>

        </AdminLayout>
    );
}