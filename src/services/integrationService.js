const axios = require('axios');

// used if the public API is down, so uploading never fails because of it
const fallbackQuotes = [
  { text: 'Well done is better than well said.', author: 'Benjamin Franklin' },
  { text: 'Simplicity is the ultimate sophistication.', author: 'Leonardo da Vinci' },
  { text: 'The best way to predict the future is to create it.', author: 'Peter Drucker' },
];

// Public API (no key needed): https://zenquotes.io
const getRandomQuote = async () => {
  try {
    const response = await axios.get('https://zenquotes.io/api/random', {
      timeout: 5000,
    });

    const data = response.data && response.data[0];

    // when the free limit is reached the API sends a message instead of a quote
    if (!data || !data.q || data.q.includes('Too many requests')) {
      throw new Error('No quote in the response');
    }

    return { text: data.q, author: data.a, source: 'zenquotes.io' };
  } catch (error) {
    console.log('Quote API failed: ' + error.message);
    const quote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
    return { ...quote, source: 'fallback' };
  }
};

module.exports = { getRandomQuote };
