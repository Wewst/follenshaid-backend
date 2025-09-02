const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Middleware безопасности
app.use(helmet());
app.use(cors({
    origin: [
        process.env.FRONTEND_URL || 'http://localhost:3001',
        'https://telegram.org',
        'https://web.telegram.org',
        'https://*.telegram.org'
    ],
    credentials: true
}));

// Лимит запросов
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 100 // максимум 100 запросов с одного IP
});
app.use(limiter);

// Парсинг JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Логирование запросов
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Маршруты
app.use('/api/auth', require('./routes/auth'));
app.use('/api/cart', require('./routes/cart'));
// app.use('/api/payment', require('./routes/payment'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'FollenShaid Backend is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// Тестовый маршрут
app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'Сервер работает!',
        data: {
            serverTime: new Date().toISOString(),
            environment: process.env.NODE_ENV || 'development'
        }
    });
});

// Обработка 404
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Маршрут не найден'
    });
});

// Обработка ошибок
app.use((error, req, res, next) => {
    console.error('Необработанная ошибка:', error);
    
    res.status(500).json({
        success: false,
        error: 'Внутренняя ошибка сервера',
        ...(process.env.NODE_ENV === 'development' && {
            message: error.message,
            stack: error.stack
        })
    });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`🚀 Сервер запущен на порту ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 Health check: http://localhost:${PORT}/api/health`);
    console.log(`🤖 Telegram CORS: enabled for telegram.org domains`);
});

module.exports = app;