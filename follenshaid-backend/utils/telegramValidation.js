const crypto = require('crypto');

function validateTelegramWebAppData(initData) {
  try {
    // Парсим данные
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    const dataCheckString = [];
    
    // Сортируем параметры и формируем строку для проверки
    params.sort();
    for (const [key, value] of params) {
      if (key !== 'hash') {
        dataCheckString.push(`${key}=${value}`);
      }
    }
    
    const dataCheckStringSorted = dataCheckString.join('\n');
    
    // Создаем секретный ключ
    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(process.env.BOT_TOKEN)
      .digest();
    
    // Вычисляем хеш
    const calculatedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckStringSorted)
      .digest('hex');
    
    return calculatedHash === hash;
  } catch (error) {
    console.error('Telegram validation error:', error);
    return false;
  }
}

function parseTelegramUserData(initData) {
  try {
    const params = new URLSearchParams(initData);
    const userParam = params.get('user');
    
    if (!userParam) {
      return null;
    }
    
    return JSON.parse(userParam);
  } catch (error) {
    console.error('Error parsing Telegram user data:', error);
    return null;
  }
}

module.exports = {
  validateTelegramWebAppData,
  parseTelegramUserData
};