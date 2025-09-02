const { Sequelize } = require('sequelize');
require('dotenv').config();

// Простая конфигурация базы данных
const sequelize = new Sequelize(
    process.env.DB_NAME || 'follenshaid',
    process.env.DB_USER || 'postgres', 
    process.env.DB_PASSWORD || '12345', // ЗАМЕНИ НА СВОЙ ПАРОЛЬ!
    {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: false // Отключаем логи
    }
);

// Проверка подключения
async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('✅ PostgreSQL подключена успешно');
        return true;
    } catch (error) {
        console.error('❌ Ошибка подключения к PostgreSQL:', error.message);
        return false;
    }
}

// Тестируем подключение при запуске
testConnection();

module.exports = sequelize;