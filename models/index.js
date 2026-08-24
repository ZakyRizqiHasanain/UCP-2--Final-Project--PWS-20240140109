const sequelize = require('../config/database');
const User = require('./user.model');
const ApiKey = require('./apiKey.model');
const Weather = require('./weather.model');

// Model Associations
User.hasMany(ApiKey, { foreignKey: 'user_id', as: 'apiKeys', onDelete: 'CASCADE' });
ApiKey.belongsTo(User, { foreignKey: 'user_id', as: 'owner' });

module.exports = {
  sequelize,
  User,
  ApiKey,
  Weather
};
