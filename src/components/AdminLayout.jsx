import React from "react";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout({ children, title }) {
    return (
        <div className="min-h-screen bg-[#F5F7FB] flex">

            <AdminSidebar />

            <div className="flex-1 ml-0 lg:ml-72">

                <AdminHeader title={title} />

                <div className="p-6 lg:p-8">
                    {children}
                </div>
            </div>

        </div>
    );
}