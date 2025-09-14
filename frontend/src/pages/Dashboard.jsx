import React, { useEffect, useState } from "react";
import { getSummaryMetrics, getOrdersByDate, getTopCustomers } from "../api";
import Navbar from "../components/Navbar";
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from "recharts";

function Dashboard() {
    const [summary, setSummary] = useState({});
    const [ordersData, setOrdersData] = useState([]);
    const [topCustomers, setTopCustomers] = useState([]);
    const [loading, setLoading] = useState(true);

    // date range states
    const [startDate, setStartDate] = useState("2025-01-01");
    const [endDate, setEndDate] = useState("2025-12-31");

    const fetchData = async () => {
        try {
            const { data: summaryData } = await getSummaryMetrics();
            const { data: orders } = await getOrdersByDate(startDate, endDate);
            const { data: customers } = await getTopCustomers();

            setSummary(summaryData);
            setOrdersData(orders);
            setTopCustomers(customers);
        } catch (err) {
            console.error("Error fetching dashboard data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (loading) return <p className="p-6">Loading dashboard...</p>;

    return (
        <div>
            <Navbar />
            <div className="p-6 space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-lg">Total Customers</h2>
                        <p className="text-2xl font-bold">{summary.totalCustomers}</p>
                    </div>
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-lg">Total Orders</h2>
                        <p className="text-2xl font-bold">{summary.totalOrders}</p>
                    </div>
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-lg">Total Revenue</h2>
                        <p className="text-2xl font-bold">₹{summary.totalRevenue}</p>
                    </div>
                </div>

                {/* Orders by Date */}
                <div className="bg-white p-4 rounded shadow">
                    <h2 className="text-lg mb-2">Orders by Date</h2>

                    {/* Date Range Filter */}
                    <div className="flex space-x-2 mb-4">
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="border p-2"
                        />
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="border p-2"
                        />
                        <button
                            onClick={fetchData}
                            className="bg-blue-500 text-white px-4 py-2 rounded"
                        >
                            Apply
                        </button>
                    </div>

                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={ordersData}>
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="orders" stroke="#8884d8" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Customers */}
                <div className="bg-white p-4 rounded shadow h-80">
                    <h2 className="text-lg mb-2">Top 5 Customers by Spend</h2>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={topCustomers}>
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="spend" fill="#82ca9d" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;
