// backend/routes/shopify.js
import express from "express";
import { ingestTenantData, handleWebhook } from "../controllers/shopifyController.js";
const router = express.Router();

router.get("/ingest/:tenantId", ingestTenantData);

// webhook endpoint (Shopify sends POST)
router.post("/webhook", express.json({ verify: (req, res, buf) => { req.rawBody = buf.toString(); } }), handleWebhook);

export default router;
