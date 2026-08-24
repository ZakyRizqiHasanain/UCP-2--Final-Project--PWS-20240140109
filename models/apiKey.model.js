const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ApiKey = sequelize.define('ApiKey', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  key_name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  api_key_hash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  api_key_prefix: {
    type: DataTypes.STRING,
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  usage_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  rate_limit: {
    type: DataTypes.INTEGER,
    defaultValue: 1000 // default 1000 calls per day
  },
  last_used_at: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true,
  tableName: 'api_keys'
});

module.exports = ApiKey;
