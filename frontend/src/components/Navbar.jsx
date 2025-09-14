import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <nav className="bg-gray-800 text-white p-4 flex justify-between">
            <div className="space-x-4">
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/onboard">Onboard Store</Link>
            </div>
            <button
                onClick={handleLogout}
                className="bg-red-500 px-3 py-1 rounded"
            >
                Logout
            </button>
        </nav>
    );
}

export default Navbar;
