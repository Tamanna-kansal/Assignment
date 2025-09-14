// backend/controllers/tenantController.js
import { Tenant } from "../models/index.js";

export const onboardTenant = async (req, res) => {
    // API to register a new tenant (store)
    // body: { name, shopifyStore, accessToken }
    try {
        const { name, shopifyStore, accessToken } = req.body;
        if (!shopifyStore || !accessToken) return res.status(400).json({ message: "Missing store or token" });

        const tenant = await Tenant.create({ name, shopifyStore, accessToken });
        res.json({ tenant });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to onboard tenant" });
    }
};

export const listTenants = async (req, res) => {
    const tenants = await Tenant.findAll();
    res.json(tenants);
};
