const { Weather } = require('../models');
const { Op } = require('sequelize');

/**
 * Endpoint Utama SaaS API Data Cuaca (Protected via API Key)
 * GET /api/v1/weather
 */
async function getWeatherList(req, res) {
  try {
    const { city, province, island, condition, aqi_category, search, limit = 50, page = 1 } = req.query;

    const whereClause = {};

    if (city) whereClause.city = { [Op.iLike]: `%${city}%` };
    if (province) whereClause.province = { [Op.iLike]: `%${province}%` };
    if (island) whereClause.island = { [Op.iLike]: `%${island}%` };
    if (condition) whereClause.weather_condition = { [Op.iLike]: `%${condition}%` };
    if (aqi_category) whereClause.aqi_category = { [Op.iLike]: `%${aqi_category}%` };

    if (search) {
      whereClause[Op.or] = [
        { city: { [Op.iLike]: `%${search}%` } },
        { province: { [Op.iLike]: `%${search}%` } },
        { island: { [Op.iLike]: `%${search}%` } },
        { weather_condition: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const parsedLimit = parseInt(limit);
    const parsedPage = parseInt(page);
    const offset = (parsedPage - 1) * parsedLimit;

    const { count, rows } = await Weather.findAndCountAll({
      where: whereClause,
      limit: parsedLimit,
      offset: offset,
      order: [['city', 'ASC']]
    });

    res.json({
      success: true,
      service: 'NusantaraWeather SaaS API v1',
      apiKeyInfo: {
        key_name: req.apiKey.key_name,
        prefix: req.apiKey.api_key_prefix,
        usage_count: req.apiKey.usage_count,
        rate_limit: req.apiKey.rate_limit,
        remaining_calls: req.apiKey.rate_limit - req.apiKey.usage_count
      },
      pagination: {
        total_items: count,
        current_page: parsedPage,
        per_page: parsedLimit,
        total_pages: Math.ceil(count / parsedLimit)
      },
      data: rows
    });
  } catch (err) {
    console.error('Error getWeatherList:', err);
    res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Gagal mengambil data cuaca: ' + err.message
    });
  }
}

/**
 * GET /api/v1/weather/city/:city
 */
async function getWeatherByCity(req, res) {
  try {
    const { city } = req.params;

    const data = await Weather.findOne({
      where: {
        city: { [Op.iLike]: city }
      }
    });

    if (!data) {
      return res.status(404).json({
        success: false,
        error: 'NotFound',
        message: `Data cuaca untuk kota "${city}" tidak ditemukan dalam sistem.`
      });
    }

    res.json({
      success: true,
      service: 'NusantaraWeather SaaS API v1',
      data
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Gagal mengambil data cuaca kota: ' + err.message
    });
  }
}

/**
 * GET /api/v1/weather/aqi/rankings
 */
async function getAqiRankings(req, res) {
  try {
    const topClean = await Weather.findAll({
      order: [['aqi', 'ASC']],
      limit: 10
    });

    const topPolluted = await Weather.findAll({
      order: [['aqi', 'DESC']],
      limit: 10
    });

    res.json({
      success: true,
      service: 'NusantaraWeather SaaS API v1',
      rankings: {
        cleanest_air: topClean,
        most_polluted_air: topPolluted
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Gagal mengambil ranking AQI: ' + err.message
    });
  }
}

/**
 * GET /api/v1/weather/stats
 */
async function getStats(req, res) {
  try {
    const totalCities = await Weather.count();
    const avgTemp = await Weather.aggregate('temperature', 'AVG');
    const avgHumidity = await Weather.aggregate('humidity', 'AVG');
    const avgAqi = await Weather.aggregate('aqi', 'AVG');

    res.json({
      success: true,
      service: 'NusantaraWeather SaaS API v1',
      stats: {
        total_cities_monitored: totalCities,
        average_temperature_celsius: parseFloat(avgTemp).toFixed(2),
        average_humidity_percent: parseFloat(avgHumidity).toFixed(2),
        average_aqi_index: parseFloat(avgAqi).toFixed(2)
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Gagal mengambil statistik data: ' + err.message
    });
  }
}

module.exports = {
  getWeatherList,
  getWeatherByCity,
  getAqiRankings,
  getStats
};
