const express = require('express');
const router = express.Router();
const { getWeatherList, getWeatherByCity, getAqiRankings, getStats } = require('../controllers/weather.controller');
const { verifyApiKey } = require('../middlewares/auth.middleware');

router.use(verifyApiKey); // Protected Data Endpoints — Wajib API Key di header `x-api-key`

router.get('/weather', getWeatherList);
router.get('/weather/city/:city', getWeatherByCity);
router.get('/weather/aqi/rankings', getAqiRankings);
router.get('/weather/stats', getStats);

module.exports = router;
