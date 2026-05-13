import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

export default function NavBar() {

    const [open, setOpen] = useState(false);

    const dropdownRef = useRef(null);

    const location = useLocation();
    const navigate = useNavigate();

    const { user, logout } = useUser();

    useEffect(() => {

        function handleClickOutside(e) {

            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener(
            "mousedown",
            handleClickOutside
        );

        return () =>
            document.removeEventListener(
                "mousedown",
                handleClickOutside
            );

    }, []);

    const isActive = (path) =>
        location.pathname === path
            ? "text-[#A678E3] font-semibold"
            : "";

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="fixed top-0 left-0 w-full bg-white shadow-sm z-50">

            <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-3">

                {/* Logo */}
                <Link
                    to="/"
                    className="flex items-center space-x-2"
                >
                    <img
                        src="/logo192.png"
                        alt="logo"
                        className="w-6 h-6"
                    />

                    <span className="font-bold text-black text-lg">
                        SRMS
                    </span>
                </Link>

                {/* Navigation */}
                <div className="flex space-x-6 font-medium text-gray-700 items-center">

                    {/* USER NAVIGATION */}
                    {user?.role !== "admin" && (
                        <>
                            <Link
                                to="/"
                                className={`hover:text-[#A678E3] transition ${isActive("/")}`}
                            >
                                Home
                            </Link>

                            <Link
                                to="/menu"
                                className={`hover:text-[#A678E3] transition ${isActive("/menu")}`}
                            >
                                Menu
                            </Link>

                            <Link
                                to="/reservation"
                                className={`hover:text-[#A678E3] transition ${isActive("/reservation")}`}
                            >
                                Reservation
                            </Link>

                            <Link
                                to="/cart"
                                className={`hover:text-[#A678E3] transition ${isActive("/cart")}`}
                            >
                                Cart
                            </Link>
                        </>
                    )}

                    {/* ADMIN MENU */}
                    {user?.role === "admin" && (

                        <div
                            className="relative"
                            ref={dropdownRef}
                        >

                            <button
                                onClick={() => setOpen(!open)}
                                className="hover:text-[#A678E3]"
                            >
                                Admin ▾
                            </button>

                            {open && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border overflow-hidden">

                                    <Link
                                        to="/admin/menu"
                                        className="block px-4 py-3 hover:bg-gray-100"
                                        onClick={() => setOpen(false)}
                                    >
                                        Manage Menu
                                    </Link>

                                    <Link
                                        to="/admin/orders"
                                        className="block px-4 py-3 hover:bg-gray-100"
                                        onClick={() => setOpen(false)}
                                    >
                                        Orders
                                    </Link>

                                    <Link
                                        to="/admin/reservations"
                                        className="block px-4 py-3 hover:bg-gray-100"
                                        onClick={() => setOpen(false)}
                                    >
                                        Reservations
                                    </Link>

                                </div>
                            )}
                        </div>
                    )}

                    {/* Auth Buttons */}
                    {!user ? (
                        <>
                            <Link
                                to="/login"
                                className="px-4 py-1 rounded-lg border border-[#A678E3] text-[#A678E3]"
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="px-4 py-1 rounded-lg border border-gray-300"
                            >
                                Register
                            </Link>
                        </>
                    ) : (
                        <>
                            <span className="text-sm">
                                Hello, {user.name}
                            </span>

                            <button
                                onClick={handleLogout}
                                className="px-4 py-1 bg-black text-white rounded-lg"
                            >
                                Logout
                            </button>
                        </>
                    )}

                </div>
            </div>
        </nav>
    );
}