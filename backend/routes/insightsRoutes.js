const express = require("express");
const { getInsights } = require("../controllers/insightsController");
const router = express.Router();

router.get("/:tenantId", getInsights);

module.exports = router;
