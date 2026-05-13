import React, {
    createContext,
    useContext,
    useState,
    useEffect,
} from "react";

import axios from "axios";
import Swal from "sweetalert2";

const CartContext = createContext();

export const useCart = () =>
    useContext(CartContext);

export const CartProvider = ({
    children,
}) => {

    const [cart, setCart] = useState([]);

    const API_BASE =
        "http://localhost:5000";

    /* =========================================
       LOAD CART
    ========================================= */

    useEffect(() => {

        try {

            const saved =
                localStorage.getItem(
                    "cart"
                );

            if (saved) {

                const parsed =
                    JSON.parse(saved);

                if (
                    Array.isArray(parsed)
                ) {
                    setCart(parsed);
                }
            }

        } catch (err) {

            console.error(
                "Cart Load Error:",
                err
            );

            localStorage.removeItem(
                "cart"
            );
        }

    }, []);

    /* =========================================
       SAVE CART
    ========================================= */

    useEffect(() => {

        try {

            const cartString =
                JSON.stringify(cart);

            if (
                cartString.length <
                4000000
            ) {
                localStorage.setItem(
                    "cart",
                    cartString
                );
            }

        } catch (err) {

            console.error(
                "Cart Save Error:",
                err
            );
        }

    }, [cart]);

    /* =========================================
       ADD TO CART
    ========================================= */

    const addToCart = (item) => {

        const cleanItem = {
            _id: item._id,
            name: item.name,
            price: Number(
                item.price || 0
            ),
            image:
                item.image || "",
            qty: 1,
        };

        setCart((prev) => {

            const existing =
                prev.find(
                    (i) =>
                        i._id ===
                        item._id
                );

            if (existing) {

                return prev.map(
                    (i) =>
                        i._id ===
                        item._id
                            ? {
                                  ...i,
                                  qty:
                                      i.qty +
                                      1,
                              }
                            : i
                );
            }

            return [
                ...prev,
                cleanItem,
            ];
        });

        Swal.fire({
            icon: "success",
            title:
                "Added to cart",
            timer: 1000,
            showConfirmButton: false,
        });
    };

    /* =========================================
       REMOVE ITEM
    ========================================= */

    const removeFromCart = (
        id
    ) => {

        setCart((prev) =>
            prev.filter(
                (i) =>
                    i._id !== id
            )
        );
    };

    /* =========================================
       INCREASE QTY
    ========================================= */

    const increaseQty = (
        id
    ) => {

        setCart((prev) =>
            prev.map((i) =>
                i._id === id
                    ? {
                          ...i,
                          qty:
                              i.qty + 1,
                      }
                    : i
            )
        );
    };

    /* =========================================
       DECREASE QTY
    ========================================= */

    const decreaseQty = (
        id
    ) => {

        setCart((prev) =>
            prev
                .map((i) =>
                    i._id === id
                        ? {
                              ...i,
                              qty:
                                  i.qty -
                                  1,
                          }
                        : i
                )
                .filter(
                    (i) =>
                        i.qty > 0
                )
        );
    };

    /* =========================================
       CLEAR CART
    ========================================= */

    const clearCart = () => {

        setCart([]);

        localStorage.removeItem(
            "cart"
        );
    };

    /* =========================================
       CHECKOUT
    ========================================= */

    const checkout = async () => {

        if (
            cart.length === 0
        ) {

            Swal.fire(
                "Cart is empty",
                "",
                "info"
            );

            return;
        }

        try {

            const token =
                localStorage.getItem(
                    "token"
                );

            if (!token) {

                Swal.fire(
                    "Login Required",
                    "Please login first",
                    "warning"
                );

                return;
            }

            const orderData = {

                customerName:
                    "Guest User",

                contactNumber:
                    "Not Provided",

                orderType:
                    "Online",

                status:
                    "Pending",

                items: cart.map(
                    (item) => ({
                        _id:
                            item._id,

                        name:
                            item.name,

                        itemName:
                            item.name,

                        price:
                            item.price,

                        quantity:
                            item.qty,

                        qty:
                            item.qty,
                    })
                ),

                total:
                    cart.reduce(
                        (
                            sum,
                            item
                        ) =>
                            sum +
                            item.price *
                                item.qty,
                        0
                    ),
            };

            const res =
                await axios.post(
                    `${API_BASE}/api/orders`,
                    orderData,
                    {
                        headers: {
                            Authorization:
                                `Bearer ${token}`,
                        },
                    }
                );

            if (res.data) {

                Swal.fire(
                    "Success",
                    "Order placed successfully",
                    "success"
                );

                setCart([]);

                localStorage.removeItem(
                    "cart"
                );
            }

        } catch (err) {

            console.error(
                "❌ Order Error:",
                err
            );

            Swal.fire(
                "Error",
                err.response?.data
                    ?.message ||
                    "Failed to place order",
                "error"
            );
        }
    };

    return (
        <CartContext.Provider
            value={{
                cart,
                addToCart,
                removeFromCart,
                clearCart,
                checkout,
                increaseQty,
                decreaseQty,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};