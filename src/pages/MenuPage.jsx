import React, { useEffect, useState, useRef } from "react";
import axios from "../axiosConfig";
import { useCart } from "../context/CartContext";
import { useUser } from "../context/UserContext";
import { Navigate } from "react-router-dom";
import Swal from "sweetalert2";

export default function MenuPage() {

    const { user } = useUser();

    // ADMIN KO USER MENU NA DIKHE
    if (user?.role === "admin") {
        return <Navigate to="/admin/menu" />;
    }

    const [menu, setMenu] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [priceMax, setPriceMax] = useState(50);

    const { addToCart, cart } = useCart();

    const token = localStorage.getItem("token");

    // AI STATES
    const [recommendations, setRecommendations] = useState([]);
    const [chatOpen, setChatOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);

    const chatBoxRef = useRef(null);

    /* =====================================================
       LOAD MENU
    ===================================================== */

    useEffect(() => {

        axios
            .get("http://localhost:5000/api/menu")
            .then((res) => {
                setMenu(res.data);
            })
            .catch((err) => {
                console.error(
                    "❌ Failed to load menu:",
                    err
                );
            });

    }, []);

    /* =====================================================
       AI GREETING
    ===================================================== */

    useEffect(() => {

        const hour = new Date().getHours();

        let greet = "Hello 👋";

        if (hour < 12) {
            greet = "Good Morning 🌞";
        } else if (hour < 18) {
            greet = "Good Afternoon ☕";
        } else {
            greet = "Good Evening 🌙";
        }

        setMessages([
            {
                from: "ai",
                text: `${greet} I'm your Smart Restaurant Assistant.`,
            },
            {
                from: "ai",
                text: "Ask me for recommendations 🍕",
            },
        ]);

    }, []);

    /* =====================================================
       RECOMMENDATIONS
    ===================================================== */

    useEffect(() => {

        const url =
            cart.length > 0
                ? `http://localhost:5000/api/ai/recommend?type=${cart[cart.length - 1].category}`
                : "http://localhost:5000/api/ai/recommend";

        axios
            .get(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            .then((res) => {
                setRecommendations(res.data);
            })
            .catch(() => {
                setRecommendations([]);
            });

    }, [cart]);

    /* =====================================================
       AUTO SCROLL CHAT
    ===================================================== */

    useEffect(() => {

        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop =
                chatBoxRef.current.scrollHeight;
        }

    }, [messages]);

    /* =====================================================
       SEND MESSAGE
    ===================================================== */

    const sendMessage = async () => {

        if (!input.trim()) return;

        const userMessage = {
            from: "user",
            text: input,
        };

        setMessages((prev) => [
            ...prev,
            userMessage,
        ]);

        setInput("");
        setTyping(true);

        try {

            const { data } = await axios.post(
                "http://localhost:5000/api/ai/chat",
                {
                    message: input,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setTimeout(() => {

                setTyping(false);

                setMessages((prev) => [
                    ...prev,
                    {
                        from: "ai",
                        text: data.reply,
                    },
                ]);

            }, 800);

        } catch (err) {

            setTyping(false);

            setMessages((prev) => [
                ...prev,
                {
                    from: "ai",
                    text: "⚠️ AI service unavailable.",
                },
            ]);
        }
    };

    /* =====================================================
       ADD TO CART
    ===================================================== */

    const handleAdd = (item) => {

        addToCart(item);

        Swal.fire({
            position: "top-end",
            icon: "success",
            title: `${item.name} added to cart`,
            showConfirmButton: false,
            timer: 900,
        });

        axios.post(
            "http://localhost:5000/api/ai/learn",
            {
                category: item.category,
                name: item.name,
            },
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        )
            .catch(() => { });
    };

    /* =====================================================
       FILTER MENU
    ===================================================== */

    const filtered = menu
        .filter((item) =>
            item.name
                .toLowerCase()
                .includes(search.toLowerCase())
        )
        .filter((item) =>
            category === "All"
                ? true
                : item.category === category
        )
        .filter((item) =>
            Number(item.price) <= Number(priceMax)
        );

    return (
        <div className="p-8 bg-gray-50 min-h-screen">

            {/* AI RECOMMENDATIONS */}
            <div className="bg-white shadow rounded-2xl p-6 mb-8">

                <h2 className="text-2xl font-bold mb-4 text-[#A678E3]">
                    🤖 Personalized Recommendations
                </h2>

                {recommendations.length === 0 ? (
                    <p className="text-gray-500">
                        Loading recommendations...
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                        {recommendations.map((item, index) => (

                            <div
                                key={index}
                                className="border rounded-xl p-4 hover:shadow-md transition"
                            >
                                <h3 className="font-bold text-lg">
                                    {item.name}
                                </h3>

                                <p className="text-sm text-gray-500">
                                    {item.reason}
                                </p>

                                <p className="mt-2 font-semibold">
                                    ${item.price}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

                <button
                    onClick={() => setChatOpen(true)}
                    className="mt-5 px-5 py-2 rounded-xl bg-[#A678E3] text-white"
                >
                    Ask AI
                </button>
            </div>

            {/* HEADING */}
            <h1 className="text-4xl font-bold text-center mb-8 text-[#A678E3]">
                🍴 Our Menu
            </h1>

            {/* SEARCH */}
            <input
                type="text"
                placeholder="Search food..."
                value={search}
                onChange={(e) =>
                    setSearch(e.target.value)
                }
                className="w-full border rounded-xl px-4 py-3 mb-6"
            />

            {/* FILTERS */}
            <div className="flex flex-wrap gap-3 mb-8">

                {[
                    "All",
                    "Starter",
                    "Main",
                    "Dessert",
                    "Beverage",
                ].map((cat) => (

                    <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-4 py-2 rounded-full border transition ${category === cat
                                ? "bg-black text-white"
                                : "bg-white"
                            }`}
                    >
                        {cat}
                    </button>
                ))}

                <div className="flex items-center gap-2 ml-4">

                    <span className="text-sm">
                        Max Price
                    </span>

                    <input
                        type="range"
                        min="1"
                        max="100"
                        value={priceMax}
                        onChange={(e) =>
                            setPriceMax(e.target.value)
                        }
                    />

                    <span>
                        ${priceMax}
                    </span>
                </div>
            </div>

            {/* MENU ITEMS */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">

                {filtered.length === 0 ? (

                    <p className="text-gray-500 col-span-full text-center">
                        No food items found.
                    </p>

                ) : (

                    filtered.map((item) => (

                        <div
                            key={item._id}
                            className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition"
                        >

                            {/* IMAGE */}
                            <img
                                src={
                                    item.image ||
                                    "https://placehold.co/400x250"
                                }
                                alt={item.name}
                                className="w-full h-52 object-cover"
                            />

                            {/* CONTENT */}
                            <div className="p-4">

                                <div className="flex justify-between items-center">

                                    <h2 className="text-lg font-bold">
                                        {item.name}
                                    </h2>

                                    <span className="text-yellow-500 font-semibold">
                                        ⭐ {item.rating || 0}
                                    </span>
                                </div>

                                <p className="text-sm text-gray-500 mt-1">
                                    {item.category}
                                </p>

                                <p className="text-sm text-gray-600 mt-3">
                                    {item.description}
                                </p>

                                <div className="flex justify-between items-center mt-5">

                                    <span className="font-bold text-lg">
                                        ${item.price}
                                    </span>

                                    <button
                                        onClick={() =>
                                            handleAdd(item)
                                        }
                                        className="bg-black text-white px-4 py-2 rounded-xl hover:bg-[#A678E3] transition"
                                    >
                                        Add to Cart
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* FLOATING CHAT BUTTON */}
            <button
                onClick={() => setChatOpen(true)}
                className="fixed bottom-24 right-6 bg-[#A678E3] text-white w-14 h-14 rounded-full shadow-2xl text-2xl"
            >
                💬
            </button>

            {/* CHAT WINDOW */}
            {chatOpen && (

                <div className="fixed bottom-40 right-5 w-80 h-96 bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col z-50">

                    {/* TOP */}
                    <div className="bg-[#A678E3] text-white flex justify-between items-center px-4 py-3">

                        <h2 className="font-semibold">
                            Smart Assistant
                        </h2>

                        <button
                            onClick={() =>
                                setChatOpen(false)
                            }
                        >
                            ✖
                        </button>
                    </div>

                    {/* MESSAGES */}
                    <div
                        ref={chatBoxRef}
                        className="flex-1 overflow-y-auto p-3 bg-gray-50 space-y-2"
                    >

                        {messages.map((m, i) => (

                            <div
                                key={i}
                                className={`max-w-[80%] px-3 py-2 rounded-xl text-sm ${m.from === "ai"
                                        ? "bg-gray-200 text-black"
                                        : "bg-[#A678E3] text-white ml-auto"
                                    }`}
                            >
                                {m.text}
                            </div>
                        ))}

                        {typing && (
                            <div className="text-sm text-gray-400 italic">
                                AI is typing...
                            </div>
                        )}
                    </div>

                    {/* INPUT */}
                    <div className="p-2 border-t flex">

                        <input
                            value={input}
                            onChange={(e) =>
                                setInput(e.target.value)
                            }
                            onKeyDown={(e) =>
                                e.key === "Enter" &&
                                sendMessage()
                            }
                            placeholder="Ask something..."
                            className="flex-1 border rounded-xl px-3 py-2 text-sm"
                        />

                        <button
                            onClick={sendMessage}
                            className="ml-2 bg-[#A678E3] text-white px-4 rounded-xl"
                        >
                            Send
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}