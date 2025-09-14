const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Order = sequelize.define("Order", {
    shopifyId: { type: DataTypes.STRING, unique: true },
    totalPrice: DataTypes.FLOAT,
    orderDate: DataTypes.DATE,
});

module.exports = Order;
