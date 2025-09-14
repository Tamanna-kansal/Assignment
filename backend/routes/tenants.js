// backend/routes/tenants.js
import express from "express";
import { onboardTenant, listTenants } from "../controllers/tenantController.js";
const router = express.Router();
router.post("/", onboardTenant);      // POST /api/tenants  (onboard)
router.get("/", listTenants);         // list
export default router;
