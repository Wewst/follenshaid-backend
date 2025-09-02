const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    telegram_id: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    username: {
        type: DataTypes.STRING,
        allowNull: true
    },
    first_name: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: ''
    },
    last_name: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: ''
    },
    balance: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    }
}, {
    tableName: 'users',
    timestamps: true
});

// Создаст таблицу если её нет
User.sync({ alter: true }).then(() => {
    console.log('✅ Users table ready');
});

module.exports = User;