import React from "react";

import {
    Bell,
    Search,
    ArrowLeft,
    LayoutDashboard,
    LogOut,
} from "lucide-react";

import { useUser } from "../context/UserContext";

import {
    useNavigate,
    useLocation,
} from "react-router-dom";

export default function AdminHeader({ title }) {

    const { user, logout } = useUser();

    const navigate = useNavigate();
    const location = useLocation();

    /* =====================================
       BACK BUTTON
    ===================================== */

    const handleBack = () => {
        navigate(-1);
    };

    /* =====================================
       LOGOUT
    ===================================== */

    const handleLogout = () => {

        logout();

        navigate("/login");
    };

    return (
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-200 px-6 py-5 flex justify-between items-center">

            {/* LEFT */}
            <div className="flex items-center gap-4">

                {/* BACK BUTTON */}
                {location.pathname !== "/admin/dashboard" && (
                    <button
                        onClick={handleBack}
                        className="bg-gray-100 hover:bg-[#A678E3] hover:text-white transition p-3 rounded-2xl shadow"
                    >
                        <ArrowLeft size={20} />
                    </button>
                )}

                {/* DASHBOARD BUTTON */}
                <button
                    onClick={() => navigate("/admin/dashboard")}
                    className="bg-[#A678E3] text-white hover:scale-105 transition px-4 py-3 rounded-2xl shadow flex items-center gap-2"
                >
                    <LayoutDashboard size={18} />
                    Dashboard
                </button>

                {/* TITLE */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        {title}
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Welcome back, {user?.name}
                    </p>
                </div>
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-4">

                {/* SEARCH */}
                <div className="hidden md:flex items-center bg-gray-100 px-4 py-2 rounded-2xl w-72">

                    <Search
                        size={18}
                        className="text-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Search here..."
                        className="bg-transparent outline-none px-3 w-full"
                    />
                </div>

                {/* NOTIFICATION */}
                <button className="relative bg-white shadow-md rounded-2xl p-3 hover:scale-105 transition">

                    <Bell size={20} />

                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                {/* LOGOUT */}
                <button
                    onClick={handleLogout}
                    className="bg-black text-white hover:bg-red-500 transition px-4 py-3 rounded-2xl shadow flex items-center gap-2"
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </div>
        </div>
    );
}