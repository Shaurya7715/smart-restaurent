import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import axios from "../axiosConfig";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function CartPage() {

    const {
        cart,
        clearCart,
    } = useCart();

    const [customerName, setCustomerName] =
        useState("");

    const [contact, setContact] =
        useState("");

    const [orderType, setOrderType] =
        useState("pickup");

    const navigate = useNavigate();

    const total = cart
        .reduce(
            (sum, item) =>
                sum +
                item.price * item.qty,
            0
        )
        .toFixed(2);

/* =====================================================
   PLACE ORDER
===================================================== */

    const handlePlaceOrder = async () => {

        if (
            !customerName.trim() ||
            !contact.trim()
        ) {
            Swal.fire({
                title:
                    "⚠️ Missing Information",
                text:
                    "Please fill in your name and contact number.",
                icon: "warning",
                confirmButtonColor:
                    "#7C3AED",
            });

            return;
        }

        if (cart.length === 0) {

            Swal.fire({
                title: "🛒 Empty Cart",
                text:
                    "Please add some items before placing an order.",
                icon: "info",
                confirmButtonColor:
                    "#7C3AED",
            });

            return;
        }

        const orderData = {
            customerName,
            contact,
            orderType,
            items: cart,
            total: parseFloat(total),
        };

        try {

            const res =
                await axios.post(
                    "http://localhost:5000/api/orders",
                    orderData
                );

            if (res.status === 201) {

                const insertedId =
                    res.data.id;

                const shortId =
                    insertedId
                        ? insertedId.slice(-6)
                        : "N/A";

                Swal.fire({
                    title:
                        "✅ Order placed successfully!",
                    html: `
                    <div style="text-align:left;line-height:1.8;">
                        <b>Order ID:</b> ${shortId}<br/>
                        <b>Name:</b> ${customerName}<br/>
                        <b>Contact:</b> ${contact}<br/>
                        <b>Order Type:</b> ${orderType}<br/>
                        <b>Time:</b> ${new Date().toLocaleString()}<br/>
                        <b>Total:</b> $${total}
                    </div>
                    `,
                    icon: "success",
                    confirmButtonText:
                        "OK",
                    confirmButtonColor:
                        "#7C3AED",
                    width: 420,
                }).then(() => {

                    clearCart();

                    navigate("/menu");
                });
            }

        } catch (err) {

            console.error(
                "❌ Failed to place order:",
                err
            );

            Swal.fire({
                title:
                    "❌ Order Failed",
                text:
                    "Something went wrong while placing your order.",
                icon: "error",
                confirmButtonColor:
                    "#7C3AED",
            });
        }
    };

/* =====================================================
   EMPTY CART
===================================================== */

    if (cart.length === 0) {

        return (
            <div className="container mx-auto py-20 text-center">

                <h1 className="text-3xl font-bold mb-4">
                    🛒 Your cart is empty
                </h1>

                <button
                    onClick={() =>
                        navigate("/menu")
                    }
                    className="bg-black text-white px-6 py-3 rounded-xl hover:bg-gray-800 transition"
                >
                    Back to Menu
                </button>

            </div>
        );
    }

/* =====================================================
   MAIN UI
===================================================== */

    return (
        <div className="container mx-auto py-10 max-w-3xl">

            {/* Heading */}

            <h1 className="text-4xl font-bold text-center mb-8 text-[#7C3AED]">
                🧾 Checkout
            </h1>

            {/* Customer Info */}

            <div className="bg-white shadow-xl rounded-2xl p-6 mb-8">

                <h2 className="text-xl font-semibold mb-5">
                    Customer Information
                </h2>

                {/* Name */}

                <div className="mb-4">

                    <label className="block mb-2 font-medium">
                        Full Name
                    </label>

                    <input
                        type="text"
                        placeholder="Enter your name"
                        value={customerName}
                        onChange={(e) =>
                            setCustomerName(
                                e.target.value
                            )
                        }
                        className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                    />

                </div>

                {/* Contact */}

                <div className="mb-4">

                    <label className="block mb-2 font-medium">
                        Contact Number
                    </label>

                    <input
                        type="text"
                        placeholder="Enter your phone number"
                        value={contact}
                        onChange={(e) =>
                            setContact(
                                e.target.value
                            )
                        }
                        className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                    />

                </div>

                {/* Order Type */}

                <div>

                    <label className="block mb-2 font-medium">
                        Order Type
                    </label>

                    <select
                        value={orderType}
                        onChange={(e) =>
                            setOrderType(
                                e.target.value
                            )
                        }
                        className="w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
                    >
                        <option value="pickup">
                            Pickup
                        </option>

                        <option value="delivery">
                            Delivery
                        </option>

                    </select>

                </div>
            </div>

            {/* Order Summary */}

            <div className="bg-white shadow-xl rounded-2xl p-6">

                <h2 className="text-xl font-semibold mb-5">
                    Order Summary
                </h2>

                <div className="space-y-4">

                    {cart.map((item) => (

                        <div
                            key={
                                item._id ||
                                item.id
                            }
                            className="flex justify-between items-center border-b pb-3"
                        >

                            <div>

                                <h3 className="font-semibold">
                                    {item.name}
                                </h3>

                                <p className="text-sm text-gray-500">
                                    Qty:
                                    {" "}
                                    {item.qty}
                                </p>

                            </div>

                            <div className="font-semibold">
                                $
                                {(
                                    item.price *
                                    item.qty
                                ).toFixed(2)}
                            </div>

                        </div>
                    ))}

                </div>

                {/* Total */}

                <div className="flex justify-between items-center mt-6 text-2xl font-bold">

                    <span>Total:</span>

                    <span>
                        ${total}
                    </span>

                </div>

                {/* Buttons */}

                <div className="flex gap-4 mt-8">

                    <button
                        onClick={clearCart}
                        className="w-1/2 bg-red-500 text-white py-3 rounded-xl hover:bg-red-600 transition"
                    >
                        Clear Cart
                    </button>

                    <button
                        onClick={
                            handlePlaceOrder
                        }
                        className="w-1/2 bg-black text-white py-3 rounded-xl hover:bg-gray-800 transition"
                    >
                        Place Order
                    </button>

                </div>
            </div>
        </div>
    );
}