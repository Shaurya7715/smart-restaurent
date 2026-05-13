import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function RegisterPage() {
  const [mode, setMode] = useState("user");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminKey, setAdminKey] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleRegister = async () => {
    setError("");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/users/register",
        {
          name,
          email,
          password,
          adminKey: mode === "admin" ? adminKey : "",
        }
      );

      console.log(response.data);

      alert("Registration Successful!");

      navigate("/login");
    } catch (err) {
      console.log(err.response?.data);

      setError(
        err.response?.data?.message ||
          "Registration failed"
      );
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">

        <div className="flex mb-6 border-b pb-2">
          <button
            className={`flex-1 ${
              mode === "user"
                ? "text-purple-600 font-bold"
                : ""
            }`}
            onClick={() => setMode("user")}
          >
            User Register
          </button>

          <button
            className={`flex-1 ${
              mode === "admin"
                ? "text-purple-600 font-bold"
                : ""
            }`}
            onClick={() => setMode("admin")}
          >
            Admin Register
          </button>
        </div>

        <h2 className="text-2xl font-bold text-center text-purple-600 mb-4">
          {mode === "admin"
            ? "Admin Register"
            : "User Register"}
        </h2>

        {error && (
          <p className="text-red-500 text-center mb-3">
            {error}
          </p>
        )}

        <input
          type="text"
          placeholder="Name"
          className="border w-full p-2 rounded mb-3"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="email"
          placeholder="Email"
          className="border w-full p-2 rounded mb-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border w-full p-2 rounded mb-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {mode === "admin" && (
          <input
            type="text"
            placeholder="Admin Secret Key"
            className="border w-full p-2 rounded mb-4"
            value={adminKey}
            onChange={(e) =>
              setAdminKey(e.target.value)
            }
          />
        )}

        <button
          onClick={handleRegister}
          className="w-full bg-purple-500 text-white py-2 rounded-lg hover:bg-purple-600"
        >
          {mode === "admin"
            ? "Register as Admin"
            : "Register"}
        </button>

        <p className="text-center mt-4 text-sm">
          Already have an account?{" "}
          <span
            className="text-purple-600 cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}