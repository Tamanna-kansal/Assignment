import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api", // change to your backend URL
});

//  token automatically attached
API.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// ---------- Auth----------
export const login = (payload) => API.post("/auth/login", payload);

// ---------- Shopify ----------
export const onboardShopify = (shopDomain, accessToken) =>
    API.post("/shopify/onboard", { shopDomain, accessToken });

// ---------- Metrics ----------
export const getSummaryMetrics = () => API.get("/metrics/summary");
export const getOrdersByDate = (start, end) =>
    API.get(`/metrics/orders?start=${start}&end=${end}`);
export const getTopCustomers = () => API.get("/metrics/top-customers");
