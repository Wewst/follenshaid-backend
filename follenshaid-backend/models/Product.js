const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    image: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    category: {
        type: DataTypes.STRING,
        allowNull: true
    },
    inStock: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'in_stock'
    }
}, {
    tableName: 'products',
    timestamps: true
});

// Создаст таблицу если её нет
Product.sync({ alter: true }).then(() => {
    console.log('✅ Products table ready');
});

module.exports = Product;