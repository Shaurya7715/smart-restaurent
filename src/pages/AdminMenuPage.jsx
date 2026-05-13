import AdminLayout from "../components/AdminLayout";
import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";
import Swal from "sweetalert2";

export default function AdminMenuPage() {

    const [menu, setMenu] = useState([]);
    const [editItem, setEditItem] = useState(null);

    const [form, setForm] = useState({
        name: "",
        category: "",
        price: "",
        description: "",
        image: "",
    });

    const [preview, setPreview] = useState("");

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = async () => {
        try {

            const res = await axios.get(
                "http://localhost:5000/api/menu"
            );

            setMenu(res.data);

        } catch (err) {
            console.error(err);
        }
    };

    /* =========================
       IMAGE UPLOAD
    ========================= */

    const handleImageUpload = (e) => {

        const file = e.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onloadend = () => {

            setPreview(reader.result);

            setForm({
                ...form,
                image: reader.result,
            });
        };

        reader.readAsDataURL(file);
    };

    /* =========================
       INPUT CHANGE
    ========================= */

    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    /* =========================
       RESET
    ========================= */

    const resetForm = () => {

        setForm({
            name: "",
            category: "",
            price: "",
            description: "",
            image: "",
        });

        setPreview("");

        setEditItem(null);
    };

    /* =========================
       ADD ITEM
    ========================= */

    const handleAdd = async () => {

        try {

            const {
                name,
                category,
                price,
                description,
                image,
            } = form;

            if (!name || !category || !price) {

                Swal.fire(
                    "Warning",
                    "Please fill all required fields",
                    "warning"
                );

                return;
            }

            await axios.post(
                "http://localhost:5000/api/menu",
                {
                    name,
                    category,
                    price: Number(price),
                    description,
                    image,
                }
            );

            Swal.fire(
                "Success",
                "Food item added successfully",
                "success"
            );

            resetForm();

            fetchMenu();

        } catch (err) {

            console.error(err);

            Swal.fire(
                "Error",
                "Failed to add item",
                "error"
            );
        }
    };

    /* =========================
       EDIT ITEM
    ========================= */

    const handleEdit = (item) => {

        setEditItem(item);

        setForm({
            name: item.name,
            category: item.category,
            price: item.price,
            description: item.description,
            image: item.image,
        });

        setPreview(item.image);
    };

    /* =========================
       UPDATE ITEM
    ========================= */

    const handleUpdate = async () => {

        try {

            await axios.put(
                `http://localhost:5000/api/menu/${editItem._id}`,
                form
            );

            Swal.fire(
                "Updated",
                "Item updated successfully",
                "success"
            );

            resetForm();

            fetchMenu();

        } catch (err) {

            console.error(err);

            Swal.fire(
                "Error",
                "Failed to update item",
                "error"
            );
        }
    };

    /* =========================
       DELETE ITEM
    ========================= */

    const handleDelete = async (id) => {

        try {

            await axios.delete(
                `http://localhost:5000/api/menu/${id}`
            );

            Swal.fire(
                "Deleted",
                "Item deleted successfully",
                "success"
            );

            fetchMenu();

        } catch (err) {
            console.error(err);
        }
    };

    return (

        <AdminLayout title="Menu">

            <div className="max-w-6xl mx-auto py-10">

                <h1 className="text-3xl font-bold text-center mb-8 text-[#A678E3]">
                    🍴 Admin Menu Management
                </h1>

                {/* =========================
                   FORM
                ========================= */}

                <div className="bg-white p-6 rounded-xl shadow mb-10">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <input
                            type="text"
                            name="name"
                            placeholder="Food Name"
                            value={form.name}
                            onChange={handleChange}
                            className="border p-3 rounded-lg"
                        />

                        <input
                            type="text"
                            name="category"
                            placeholder="Category"
                            value={form.category}
                            onChange={handleChange}
                            className="border p-3 rounded-lg"
                        />

                        <input
                            type="number"
                            name="price"
                            placeholder="Price"
                            value={form.price}
                            onChange={handleChange}
                            className="border p-3 rounded-lg"
                        />

                        {/* IMAGE UPLOAD */}

                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="border p-2 rounded-lg"
                        />

                        <textarea
                            name="description"
                            placeholder="Description"
                            value={form.description}
                            onChange={handleChange}
                            className="border p-3 rounded-lg md:col-span-2"
                            rows="3"
                        />

                    </div>

                    {/* IMAGE PREVIEW */}

                    {preview && (
                        <div className="mt-5">
                            <img
                                src={preview}
                                alt="Preview"
                                className="w-40 h-40 object-cover rounded-lg border"
                            />
                        </div>
                    )}

                    <div className="flex gap-4 mt-6">

                        {editItem ? (
                            <button
                                onClick={handleUpdate}
                                className="bg-black text-white px-6 py-2 rounded-full hover:bg-[#A678E3]"
                            >
                                Update Item
                            </button>
                        ) : (
                            <button
                                onClick={handleAdd}
                                className="bg-[#A678E3] text-white px-6 py-2 rounded-full hover:bg-[#8C5DD8]"
                            >
                                Add Item
                            </button>
                        )}

                        <button
                            onClick={resetForm}
                            className="bg-gray-200 px-6 py-2 rounded-full"
                        >
                            Reset
                        </button>

                    </div>
                </div>

                {/* =========================
                   MENU ITEMS
                ========================= */}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {menu.map((item) => (
                        <div
                            key={item._id}
                            className="bg-white rounded-xl shadow overflow-hidden"
                        >

                            <img
                                src={
                                    item.image ||
                                    "https://via.placeholder.com/300x200"
                                }
                                alt={item.name}
                                className="w-full h-52 object-cover"
                            />

                            <div className="p-4">

                                <div className="flex justify-between items-center">

                                    <h2 className="text-xl font-bold">
                                        {item.name}
                                    </h2>

                                    <span className="text-[#A678E3] font-bold">
                                        ${item.price}
                                    </span>
                                </div>

                                <p className="text-sm text-gray-500 mt-1">
                                    {item.category}
                                </p>

                                <p className="text-gray-700 mt-3 text-sm">
                                    {item.description}
                                </p>

                                <div className="flex gap-2 mt-5">

                                    <button
                                        onClick={() =>
                                            handleEdit(item)
                                        }
                                        className="flex-1 bg-black text-white py-2 rounded-lg hover:bg-[#A678E3]"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() =>
                                            handleDelete(item._id)
                                        }
                                        className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600"
                                    >
                                        Delete
                                    </button>

                                </div>
                            </div>
                        </div>
                    ))}

                </div>
            </div>

        </AdminLayout>
    );
}