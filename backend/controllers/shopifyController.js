// backend/controllers/shopifyController.js
import axios from "axios";
import { Tenant, Customer, Product, Order } from "../models/index.js";
import { verifyShopifyWebhook } from "../utils/shopify.js";

const API_VERSION = process.env.SHOPIFY_API_VERSION || "2025-07";

async function createShopifyClient(tenant) {
    return axios.create({
        baseURL: `https://${tenant.shopifyStore}/admin/api/${API_VERSION}`,
        headers: { "X-Shopify-Access-Token": tenant.accessToken },
        timeout: 10000,
    });
}

// Triggered endpoint to pull data for tenantId
export const ingestTenantData = async (req, res) => {
    try {
        const { tenantId } = req.params;
        const tenant = await Tenant.findByPk(tenantId);
        if (!tenant) return res.status(404).json({ message: "Tenant not found" });

        const shopify = await createShopifyClient(tenant);

        // customers
        const customersRes = await shopify.get("/customers.json");
        const customers = customersRes.data.customers || [];
        for (const c of customers) {
            await Customer.upsert({
                shopifyId: c.id.toString(),
                firstName: c.first_name,
                lastName: c.last_name,
                email: c.email,
                TenantId: tenant.id,
            }, { where: { shopifyId: c.id.toString(), TenantId: tenant.id } });
        }

        // products
        const productsRes = await shopify.get("/products.json");
        const products = productsRes.data.products || [];
        for (const p of products) {
            const price = (p.variants && p.variants[0] && p.variants[0].price) || 0;
            await Product.upsert({
                shopifyId: p.id.toString(),
                title: p.title,
                price,
                TenantId: tenant.id,
            }, { where: { shopifyId: p.id.toString(), TenantId: tenant.id } });
        }

        // orders
        const ordersRes = await shopify.get("/orders.json");
        const orders = ordersRes.data.orders || [];
        for (const o of orders) {
            await Order.upsert({
                shopifyId: o.id.toString(),
                totalPrice: parseFloat(o.total_price) || 0,
                orderDate: new Date(o.created_at),
                customerEmail: (o.email || (o.customer && o.customer.email)) || null,
                TenantId: tenant.id,
            }, { where: { shopifyId: o.id.toString(), TenantId: tenant.id } });
        }

        res.json({ message: "Ingested successfully", counts: { customers: customers.length, products: products.length, orders: orders.length } });
    } catch (err) {
        console.error("Ingest error:", err.response?.data || err.message || err);
        res.status(500).json({ message: "Ingest failed" });
    }
};

// webhook receiver
export const handleWebhook = async (req, res) => {
    try {
        // verify webhook signature
        const ok = verifyShopifyWebhook(req);
        if (!ok) {
            return res.status(401).send("Invalid webhook signature");
        }

        const topic = req.get("X-Shopify-Topic") || "";
        const domain = req.get("X-Shopify-Shop-Domain");
        const payload = req.body; // JSON

        // find tenant by shop domain
        const tenant = await Tenant.findOne({ where: { shopifyStore: domain } });
        if (!tenant) {
            // optionally create tenant or ignore
            console.warn("Webhook for unknown tenant:", domain);
            return res.status(200).send("ignored");
        }

        // Handle topics we care about
        if (topic.startsWith("customers/")) {
            const c = payload; // customer object
            await Customer.upsert({
                shopifyId: c.id.toString(),
                firstName: c.first_name,
                lastName: c.last_name,
                email: c.email,
                TenantId: tenant.id,
            }, { where: { shopifyId: c.id.toString(), TenantId: tenant.id } });
        } else if (topic.startsWith("products/")) {
            const p = payload;
            const price = (p.variants && p.variants[0] && p.variants[0].price) || 0;
            await Product.upsert({
                shopifyId: p.id.toString(),
                title: p.title,
                price,
                TenantId: tenant.id,
            }, { where: { shopifyId: p.id.toString(), TenantId: tenant.id } });
        } else if (topic.startsWith("orders/")) {
            const o = payload;
            await Order.upsert({
                shopifyId: o.id.toString(),
                totalPrice: parseFloat(o.total_price) || 0,
                orderDate: new Date(o.created_at),
                customerEmail: (o.email || (o.customer && o.customer.email)) || null,
                TenantId: tenant.id,
            }, { where: { shopifyId: o.id.toString(), TenantId: tenant.id } });
        }

        // respond 200 quickly
        res.status(200).send("ok");
    } catch (err) {
        console.error("webhook error", err);
        res.status(500).send("error");
    }
};
