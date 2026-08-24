const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Weather = sequelize.define('Weather', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  city: {
    type: DataTypes.STRING,
    allowNull: false
  },
  province: {
    type: DataTypes.STRING,
    allowNull: false
  },
  island: {
    type: DataTypes.STRING,
    allowNull: false
  },
  latitude: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  longitude: {
    type: DataTypes.FLOAT,
    allowNull: false
  },
  temperature: {
    type: DataTypes.FLOAT,
    allowNull: false // Celcius
  },
  humidity: {
    type: DataTypes.INTEGER,
    allowNull: false // Percentage %
  },
  pressure: {
    type: DataTypes.INTEGER,
    allowNull: false // hPa
  },
  wind_speed: {
    type: DataTypes.FLOAT,
    allowNull: false // km/h
  },
  wind_direction: {
    type: DataTypes.STRING,
    allowNull: false
  },
  weather_condition: {
    type: DataTypes.STRING,
    allowNull: false // Cerah, Berawan, Hujan Ringan, Hujan Lebat, Badai Petir, dsb.
  },
  aqi: {
    type: DataTypes.INTEGER,
    allowNull: false // Air Quality Index
  },
  aqi_category: {
    type: DataTypes.STRING,
    allowNull: false // Baik, Sedang, Tidak Sehat, Sangat Tidak Sehat
  },
  uv_index: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  rain_probability: {
    type: DataTypes.INTEGER,
    allowNull: false // Percentage %
  },
  station_code: {
    type: DataTypes.STRING,
    allowNull: false
  }
}, {
  timestamps: true,
  tableName: 'weather_datasets'
});

module.exports = Weather;
