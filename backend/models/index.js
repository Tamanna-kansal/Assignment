const sequelize = require("../config/db");
const Tenant = require("./Tenant");
const Customer = require("./Customer");
const Order = require("./Order");
const Product = require("./Product");

// Relations
Tenant.hasMany(Customer);
Tenant.hasMany(Order);
Tenant.hasMany(Product);

Customer.belongsTo(Tenant);
Order.belongsTo(Tenant);
Product.belongsTo(Tenant);

module.exports = { sequelize, Tenant, Customer, Order, Product };
