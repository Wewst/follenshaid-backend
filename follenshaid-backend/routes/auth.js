const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Инициализация пользователя
router.post('/init', async (req, res) => {
    console.log('📨 Received auth request body:', req.body); // Добавил логгинг
    
    try {
        const { user: telegramUser } = req.body;
        
        if (!telegramUser?.id) {
            console.log('❌ No user data in request');
            return res.status(400).json({ 
                success: false,
                error: 'Данные пользователя отсутствуют' 
            });
        }

        console.log('👤 Processing user:', telegramUser.id, telegramUser.first_name);

        // Правильные названия полей для базы (как в твоей таблице)
        const userData = {
            telegram_id: telegramUser.id.toString(),
            username: telegramUser.username || '', // ИСПРАВИЛ: добавил 
            first_name: telegramUser.first_name || '', // ИСПРАВИЛ: добавил 
            last_name: telegramUser.last_name || '',
            balance: 0,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        console.log('💾 User data for DB:', userData);

        const [user, created] = await User.findOrCreate({
            where: { 
                telegram_id: telegramUser.id.toString()
            },
            defaults: userData
        });

        console.log('✅ Database result:', { 
            created: created, 
            user: user.get() 
        });

        // Форматируем ответ
        const responseUser = {
            id: user.id,
            telegramId: user.telegram_id,
            username: user.username,
            firstName: user.first_name,
            lastName: user.last_name,
            balance: user.balance,
            createdAt: user.createdAt
        };

        res.json({ 
            success: true, 
            user: responseUser,
            isNewUser: created
        });

    } catch (error) {
        console.error('❌ Auth error:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка сервера' 
        });
    }
});

module.exports = router;