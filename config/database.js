require('dotenv').config();
const { Sequelize } = require('sequelize');
const path = require('path');

let sequelize;

const dbUrl = process.env.DATABASE_URL;

if (dbUrl) {
  // Connection String Supabase Cloud Database (dengan SSL enabled)
  sequelize = new Sequelize(dbUrl, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  });
} else if (process.env.DB_PASS) {
  // PostgreSQL / pgAdmin Lokal
  sequelize = new Sequelize(
    process.env.DB_NAME || 'nusantara_weather_db',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASS,
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false
    }
  );
} else {
  // SQLite Fallback
  const storagePath = path.join(__dirname, '..', 'nusantara_weather_db.sqlite');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false
  });
}

module.exports = sequelize;
