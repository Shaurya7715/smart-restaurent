import React, { useState } from "react";
import axios from "../axiosConfig";
import { useUser } from "../context/UserContext";
import { useNavigate, Link } from "react-router-dom";

export default function LoginPage() {

    const { saveLogin } = useUser();
    const navigate = useNavigate();

    const [mode, setMode] = useState("user");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    /* =====================================================
       LOGIN
    ===================================================== */

    const handleLogin = async (e) => {

        e.preventDefault();

        setError("");

        try {

            const res = await axios.post(
                "http://localhost:5000/api/users/login",
                {
                    email,
                    password,
                }
            );

            const { user, token } = res.data;

            /* =========================================
               ADMIN MODE CHECK
            ========================================= */

            if (
                mode === "admin" &&
                user.role !== "admin"
            ) {
                setError(
                    "This account is not an admin. Please use User Login."
                );

                return;
            }

            /* =========================================
               SAVE LOGIN
            ========================================= */

            saveLogin(user, token);

            /* =========================================
               REDIRECT
            ========================================= */

            if (user.role === "admin") {

                navigate("/admin/dashboard");

            } else {

                navigate("/");
            }

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Login failed"
            );
        }
    };

    const isAdmin = mode === "admin";

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#f5f7fb] to-[#eef1f7] flex items-center justify-center px-4">

            <div className="bg-white shadow-2xl rounded-3xl w-full max-w-md p-8 border border-gray-100">

                {/* TOP */}

                <div className="text-center mb-8">

                    <h1 className="text-4xl font-bold text-[#A678E3]">
                        SRMS
                    </h1>

                    <p className="text-gray-500 mt-2">
                        Smart Restaurant Management
                    </p>
                </div>

                {/* TABS */}

                <div className="flex mb-8 bg-gray-100 rounded-2xl p-1">

                    <button
                        onClick={() => setMode("user")}
                        className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 ${!isAdmin
                                ? "bg-[#A678E3] text-white shadow-lg"
                                : "text-gray-500"
                            }`}
                    >
                        User Login
                    </button>

                    <button
                        onClick={() => setMode("admin")}
                        className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-all duration-300 ${isAdmin
                                ? "bg-[#A678E3] text-white shadow-lg"
                                : "text-gray-500"
                            }`}
                    >
                        Admin Login
                    </button>
                </div>

                {/* TITLE */}

                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">

                    {isAdmin
                        ? "Admin Login"
                        : "Welcome Back"}
                </h2>

                {/* ERROR */}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-500 text-sm rounded-xl px-4 py-3 mb-5 text-center">
                        {error}
                    </div>
                )}

                {/* FORM */}

                <form
                    onSubmit={handleLogin}
                    className="space-y-5"
                >

                    <div>

                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) =>
                                setEmail(e.target.value)
                            }
                            className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#A678E3]"
                            required
                        />
                    </div>

                    <div>

                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) =>
                                setPassword(e.target.value)
                            }
                            className="w-full border border-gray-200 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#A678E3]"
                            required
                        />
                    </div>

                    {/* BUTTON */}

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-[#A678E3] to-[#8C5DD8] text-white py-3 rounded-2xl font-semibold hover:scale-[1.02] transition-all duration-300 shadow-lg"
                    >
                        {isAdmin
                            ? "Login as Admin"
                            : "Login"}
                    </button>
                </form>

                {/* FOOTER */}

                <div className="mt-6 text-center text-sm text-gray-500">

                    Don’t have an account?{" "}

                    <Link
                        to="/register"
                        className="text-[#A678E3] font-semibold hover:underline"
                    >
                        Register here
                    </Link>
                </div>
            </div>
        </div>
    );
}