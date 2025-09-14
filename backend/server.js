// backend/server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import sequelize from "./config/db.js";
// import { Tenant } from "./models/index.js"; // to ensure models loaded
import authRoutes from "./routes/auth.js";
import tenantRoutes from "./routes/tenants.js";
import shopifyRoutes from "./routes/shopify.js";
import insightsRoutes from "./routes/insights.js";
import { startScheduler } from "./scheduler.js";

dotenv.config();
const app = express();
app.use(cors());

// Regular JSON parsing for normal endpoints
app.use(express.json());

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/tenants", tenantRoutes);
app.use("/api/shopify", shopifyRoutes);
app.use("/api/insights", insightsRoutes);

// a simple health check
app.get("/", (req, res) => res.send("Shopify ingestion backend is running"));

// sync DB and start server
(async () => {
    try {
        // sync all models
        await sequelize.sync({ alter: true }); // alter:true for dev; change for prod
        console.log("Database synced");

        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server listening on ${PORT}`);
            // start scheduler in background
            startScheduler();
        });
    } catch (err) {
        console.error("Failed to start server", err);
    }
})();
