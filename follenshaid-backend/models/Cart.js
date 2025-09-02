const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cart = sequelize.define('Cart', {
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'user_id'
    },
    productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: 'product_id'
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    quantity: {
        type: DataTypes.INTEGER,
        defaultValue: 1
    },
    image: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'carts',
    timestamps: true
});

// Создаст таблицу если её нет
Cart.sync({ alter: true }).then(() => {
    console.log('✅ Carts table ready');
});

module.exports = Cart;