const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password_hash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('developer', 'admin'),
    defaultValue: 'developer'
  },
  plan_tier: {
    type: DataTypes.ENUM('Free', 'Pro', 'Enterprise'),
    defaultValue: 'Free'
  }
}, {
  timestamps: true,
  tableName: 'users'
});

module.exports = User;
