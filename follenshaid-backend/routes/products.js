const express = require('express');
const Product = require('../models/Product');
const router = express.Router();

// Получение всех товаров с фильтрацией
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      search, 
      sort = 'newest', 
      page = 1, 
      limit = 20 
    } = req.query;
    
    // Создаем фильтр
    let where = { isActive: true };
    
    if (category && category !== 'all') {
      where.category = category;
    }
    
    if (search) {
      where[Symbol.or] = [
        { title: { [Symbol.like]: `%${search}%` } },
        { description: { [Symbol.like]: `%${search}%` } }
      ];
    }
    
    // Сортировка
    let order = [];
    switch (sort) {
      case 'priceAsc': order = [['price', 'ASC']]; break;
      case 'priceDesc': order = [['price', 'DESC']]; break;
      case 'ratingDesc': order = [['rating', 'DESC']]; break;
      case 'nameAsc': order = [['title', 'ASC']]; break;
      default: order = [['createdAt', 'DESC']]; // newest
    }
    
    // Пагинация
    const offset = (page - 1) * limit;
    
    const products = await Product.findAll({
      where: where,
      order: order,
      limit: parseInt(limit),
      offset: offset
    });
    
    const total = await Product.count({ where: where });
    
    res.json({
      success: true,
      products: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total,
        pages: Math.ceil(total / limit)
      }
    });
    
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ 
      error: 'Ошибка получения товаров' 
    });
  }
});

// Получение одного товара по ID
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    
    if (!product) {
      return res.status(404).json({ 
        error: 'Товар не найден' 
      });
    }
    
    if (!product.isActive) {
      return res.status(404).json({ 
        error: 'Товар недоступен' 
      });
    }
    
    res.json({
      success: true,
      product: product
    });
    
  } catch (error) {
    console.error('Get product error:', error);
    res.status(500).json({ 
      error: 'Ошибка получения товара' 
    });
  }
});

// Получение товаров по категории
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 10 } = req.query;
    
    const products = await Product.findAll({
      where: { 
        category: category, 
        isActive: true 
      },
      limit: parseInt(limit),
      order: [['createdAt', 'DESC']]
    });
    
    res.json({
      success: true,
      products: products,
      category: category
    });
    
  } catch (error) {
    console.error('Get products by category error:', error);
    res.status(500).json({ 
      error: 'Ошибка получения товаров по категории' 
    });
  }
});

// Поиск товаров
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { limit = 20 } = req.query;
    
    const products = await Product.findAll({
      where: {
        isActive: true,
        [Symbol.or]: [
          { title: { [Symbol.like]: `%${query}%` } },
          { description: { [Symbol.like]: `%${query}%` } }
        ]
      },
      limit: parseInt(limit),
      order: [['createdAt', 'DESC']]
    });
    
    res.json({
      success: true,
      products: products,
      query: query,
      count: products.length
    });
    
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({ 
      error: 'Ошибка поиска товаров' 
    });
  }
});

// Получение популярных товаров
router.get('/featured/popular', async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    
    const products = await Product.findAll({
      where: { isActive: true },
      order: [
        ['rating', 'DESC'],
        ['reviews', 'DESC']
      ],
      limit: parseInt(limit)
    });
    
    res.json({
      success: true,
      products: products,
      type: 'popular'
    });
    
  } catch (error) {
    console.error('Get popular products error:', error);
    res.status(500).json({ 
      error: 'Ошибка получения популярных товаров' 
    });
  }
});

// Получение новых товаров
router.get('/featured/new', async (req, res) => {
  try {
    const { limit = 8 } = req.query;
    
    const products = await Product.findAll({
      where: { isActive: true },
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });
    
    res.json({
      success: true,
      products: products,
      type: 'new'
    });
    
  } catch (error) {
    console.error('Get new products error:', error);
    res.status(500).json({ 
      error: 'Ошибка получения новых товаров' 
    });
  }
});

module.exports = router;