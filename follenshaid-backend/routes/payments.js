const express = require('express');
const router = express.Router();

// Заглушка для платежей
router.post('/process', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Payment system is not implemented yet' 
    });
});

router.get('/history/:userId', (req, res) => {
    res.json({ 
        success: true, 
        payments: [] 
    });
});

module.exports = router;