// backend/scheduler.js
import cron from "node-cron";
import { Tenant } from "./models/index.js";
import axios from "axios";

export function startScheduler() {
    // every 15 minutes
    cron.schedule("*/15 * * * *", async () => {
        try {
            console.log("[scheduler] running Shopify sync for tenants...");
            const tenants = await Tenant.findAll();
            for (const t of tenants) {
                // call our own ingestion endpoint (or call directly)
                try {
                    await axios.get(`http://localhost:${process.env.PORT || 5000}/api/shopify/ingest/${t.id}`);
                    console.log(`[scheduler] synced tenant ${t.id}`);
                } catch (err) {
                    console.error(`[scheduler] failed for tenant ${t.id}:`, err.message);
                }
            }
        } catch (err) {
            console.error("[scheduler] error:", err);
        }
    });
}
