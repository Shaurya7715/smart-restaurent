import React from "react";

import {
    LayoutDashboard,
    UtensilsCrossed,
    ShoppingBag,
    CalendarDays,
    LogOut,
} from "lucide-react";

import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { useUser } from "../context/UserContext";

export default function AdminSidebar() {

    const location = useLocation();
    const navigate = useNavigate();

    const { logout } = useUser();

    const menus = [
        {
            name: "Dashboard",
            icon: <LayoutDashboard size={20} />,
            path: "/admin/dashboard",
        },
        {
            name: "Menu",
            icon: <UtensilsCrossed size={20} />,
            path: "/admin/menu",
        },
        {
            name: "Orders",
            icon: <ShoppingBag size={20} />,
            path: "/admin/orders",
        },
        {
            name: "Reservations",
            icon: <CalendarDays size={20} />,
            path: "/admin/reservations",
        },
    ];

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="fixed top-0 left-0 h-screen w-72 bg-white/80 backdrop-blur-xl border-r border-gray-200 shadow-xl z-50 hidden lg:flex flex-col justify-between">

            <div>

                <div className="p-6 border-b border-gray-200">

                    <h1 className="text-3xl font-bold text-[#A678E3]">
                        SRMS
                    </h1>

                    <p className="text-sm text-gray-500 mt-1">
                        Smart Restaurant
                    </p>

                </div>

                <div className="p-4 space-y-3">

                    {menus.map((menu) => (

                        <Link
                            key={menu.path}
                            to={menu.path}
                            className={`flex items-center gap-3 px-5 py-4 rounded-2xl transition-all duration-300 ${
                                location.pathname === menu.path
                                    ? "bg-gradient-to-r from-[#A678E3] to-[#8C5DD8] text-white shadow-lg"
                                    : "hover:bg-gray-100 text-gray-700"
                            }`}
                        >
                            {menu.icon}

                            <span className="font-medium">
                                {menu.name}
                            </span>

                        </Link>
                    ))}
                </div>
            </div>

            <div className="p-4 border-t border-gray-200">

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 bg-black text-white py-3 rounded-2xl hover:bg-[#A678E3] transition"
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </div>
        </div>
    );
}