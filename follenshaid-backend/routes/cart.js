const express = require('express');
const Cart = require('../models/Cart');
const router = express.Router();

// Добавление в корзину
router.post('/add', async (req, res) => {
    try {
        const { userId, productId, name, price, quantity, image } = req.body;
        
        if (!userId || !productId) {
            return res.status(400).json({
                success: false,
                error: 'Отсутствуют обязательные поля: userId и productId'
            });
        }

        // Находим или создаем запись корзины
        const [cartItem, created] = await Cart.findOrCreate({
            where: { 
                userId: userId,
                productId: productId 
            },
            defaults: {
                name: name || 'Товар ' + productId,
                price: price || 0,
                quantity: quantity || 1,
                image: image || null,
                addedAt: new Date()
            }
        });

        // Если уже существует - увеличиваем количество
        if (!created) {
            cartItem.quantity += quantity || 1;
            await cartItem.save();
        }

        res.json({ 
            success: true, 
            cartItem: cartItem,
            created: created 
        });

    } catch (error) {
        console.error('Ошибка добавления в корзину:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка при добавлении в корзину'
        });
    }
});

// Получение корзины пользователя
router.get('/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        
        const cartItems = await Cart.findAll({
            where: { userId: userId },
            order: [['addedAt', 'DESC']]
        });

        res.json({ 
            success: true, 
            items: cartItems 
        });

    } catch (error) {
        console.error('Ошибка получения корзины:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка при получении корзины'
        });
    }
});

// Синхронизация корзины
router.post('/sync', async (req, res) => {
    try {
        const { userId, items } = req.body;
        
        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'Отсутствует userId'
            });
        }

        // Очищаем старую корзину
        await Cart.destroy({ where: { userId: userId } });
        
        // Добавляем новые товары
        const cartItems = [];
        if (items && items.length > 0) {
            for (const item of items) {
                const cartItem = await Cart.create({
                    userId: userId,
                    productId: item.id || item.productId,
                    name: item.name || 'Товар',
                    price: item.price || 0,
                    quantity: item.quantity || 1,
                    image: item.image || null,
                    addedAt: new Date()
                });
                cartItems.push(cartItem);
            }
        }

        res.json({ 
            success: true, 
            items: cartItems 
        });

    } catch (error) {
        console.error('Ошибка синхронизации корзины:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка синхронизации корзины'
        });
    }
});

// Удаление из корзины
router.delete('/:userId/:productId', async (req, res) => {
    try {
        const { userId, productId } = req.params;
        
        const deleted = await Cart.destroy({
            where: { 
                userId: userId,
                productId: productId 
            }
        });

        res.json({ 
            success: true, 
            deleted: deleted > 0 
        });

    } catch (error) {
        console.error('Ошибка удаления из корзины:', error);
        res.status(500).json({ 
            success: false,
            error: 'Ошибка при удалении из корзины'
        });
    }
});

module.exports = router;