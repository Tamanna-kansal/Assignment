// backend/controllers/insightsController.js
import { Customer, Order } from "../models/index.js";
import { Sequelize } from "sequelize";

export const getSummary = async (req, res) => {
    try {
        const { tenantId } = req.params;
        const totalCustomers = await Customer.count({ where: { TenantId: tenantId } });
        const totalOrders = await Order.count({ where: { TenantId: tenantId } });
        const totalRevenue = await Order.sum("totalPrice", { where: { TenantId: tenantId } }) || 0;
        res.json({ totalCustomers, totalOrders, totalRevenue });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed summary" });
    }
};

export const getOrdersByDate = async (req, res) => {
    try {
        const { tenantId } = req.params;
        let { start, end } = req.query;
        // default: last 30 days
        if (!start) start = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
        if (!end) end = new Date().toISOString();

        const rows = await Order.findAll({
            where: {
                TenantId: tenantId,
                orderDate: { [Sequelize.Op.between]: [new Date(start), new Date(end)] }
            },
            attributes: [
                [Sequelize.fn("DATE", Sequelize.col("orderDate")), "date"],
                [Sequelize.fn("COUNT", Sequelize.col("id")), "orders"],
                [Sequelize.fn("SUM", Sequelize.col("totalPrice")), "revenue"]
            ],
            group: ["date"],
            order: [["date", "ASC"]],
        });

        res.json(rows.map(r => ({ date: r.get("date"), orders: parseInt(r.get("orders")), revenue: parseFloat(r.get("revenue") || 0) })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed orders by date" });
    }
};

export const getTopCustomers = async (req, res) => {
    try {
        const { tenantId } = req.params;
        // group by customer email
        const rows = await Order.findAll({
            where: { TenantId: tenantId },
            attributes: [
                "customerEmail",
                [Sequelize.fn("SUM", Sequelize.col("totalPrice")), "spend"]
            ],
            group: ["customerEmail"],
            order: [[Sequelize.literal("spend"), "DESC"]],
            limit: 5
        });

        res.json(rows.map(r => ({ email: r.get("customerEmail"), spend: parseFloat(r.get("spend") || 0) })));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed top customers" });
    }
};
