const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Product = sequelize.define("Product", {
    shopifyId: { type: DataTypes.STRING, unique: true },
    title: DataTypes.STRING,
    price: DataTypes.FLOAT,
});

module.exports = Product;
