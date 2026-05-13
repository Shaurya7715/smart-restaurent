import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useUser } from "./context/UserContext";

import NavBar from "./components/NavBar";
import FloatingCart from "./components/FloatingCart";

// USER PAGES
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import ReservationPage from "./pages/ReservationPage";

// AUTH PAGES
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

// ADMIN PAGES
import AdminDashboard from "./pages/AdminDashboard";
import AdminMenuPage from "./pages/AdminMenuPage";
import AdminOrdersPage from "./pages/AdminOrdersPage";
import AdminReservationsPage from "./pages/AdminReservationsPage";

/* =====================================================
   PROTECTED ROUTE
===================================================== */

function ProtectedRoute({ children }) {

    const { user } = useUser();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

/* =====================================================
   ADMIN ROUTE
===================================================== */

function AdminRoute({ children }) {

    const { user } = useUser();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== "admin") {
        return <Navigate to="/" replace />;
    }

    return children;
}

/* =====================================================
   APP
===================================================== */

export default function App() {

    const { user } = useUser();

    const isAdmin = user?.role === "admin";

    return (
        <>
            {/* USER NAVBAR */}
            {!isAdmin && <NavBar />}

            {/* USER FLOATING CART */}
            {!isAdmin && <FloatingCart />}

            <main
                className={
                    isAdmin
                        ? "min-h-screen bg-[#F5F7FB]"
                        : "pt-20 bg-[#F7F7F8] min-h-screen px-4 sm:px-8"
                }
            >

                <Routes>

                    {/* =====================================
                       PUBLIC ROUTES
                    ===================================== */}

                    <Route
                        path="/login"
                        element={<LoginPage />}
                    />

                    <Route
                        path="/register"
                        element={<RegisterPage />}
                    />

                    {/* =====================================
                       USER ROUTES
                    ===================================== */}

                    <Route
                        path="/"
                        element={
                            <ProtectedRoute>
                                <HomePage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/menu"
                        element={
                            <ProtectedRoute>
                                <MenuPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/cart"
                        element={
                            <ProtectedRoute>
                                <CartPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/reservation"
                        element={
                            <ProtectedRoute>
                                <ReservationPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* =====================================
                       ADMIN ROUTES
                    ===================================== */}

                    <Route
                        path="/admin/dashboard"
                        element={
                            <AdminRoute>
                                <AdminDashboard />
                            </AdminRoute>
                        }
                    />

                    <Route
                        path="/admin/menu"
                        element={
                            <AdminRoute>
                                <AdminMenuPage />
                            </AdminRoute>
                        }
                    />

                    <Route
                        path="/admin/orders"
                        element={
                            <AdminRoute>
                                <AdminOrdersPage />
                            </AdminRoute>
                        }
                    />

                    <Route
                        path="/admin/reservations"
                        element={
                            <AdminRoute>
                                <AdminReservationsPage />
                            </AdminRoute>
                        }
                    />

                    {/* =====================================
                       FALLBACK
                    ===================================== */}

                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>
            </main>
        </>
    );
}