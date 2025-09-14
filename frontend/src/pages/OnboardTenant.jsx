import React, { useState } from "react";
import { onboardShopify } from "../api";
import { useNavigate } from "react-router-dom";

function OnboardTenant() {
    const [shopDomain, setShopDomain] = useState("");
    const [accessToken, setAccessToken] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await onboardShopify({ shopDomain, accessToken });
            alert("Shopify store onboarded!");
            if (data?.token) {
                localStorage.setItem("token", data.token);
            }
            navigate("/dashboard");
        } catch (error) {
            console.error("Onboard error:", error);
            const msg = error.response?.data?.message || error.message || "Failed to onboard";
            alert(msg);
        }
    };

    return (
        <div className="p-6 max-w-md mx-auto">
            <h1 className="text-2xl mb-4">Onboard Shopify Store</h1>
            <form onSubmit={handleSubmit} className="space-y-3">
                <input
                    type="text"
                    placeholder="Shop domain (e.g. mystore.myshopify.com)"
                    value={shopDomain}
                    onChange={(e) => setShopDomain(e.target.value)}
                    className="border p-2 w-full"
                    required
                />
                <input
                    type="password"
                    placeholder="Access token"
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    className="border p-2 w-full"
                    required
                />
                <button className="bg-green-500 text-white px-4 py-2 rounded">
                    Onboard
                </button>
            </form>
        </div>
    );
}

export default OnboardTenant;
