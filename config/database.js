require('dotenv').config();
const { Sequelize } = require('sequelize');
const pg = require('pg');
const path = require('path');

let sequelize;

const dbUrl = process.env.DATABASE_URL;

if (dbUrl) {
  // Connection String Supabase Cloud Database (Vercel Serverless Compatible)
  sequelize = new Sequelize(dbUrl, {
    dialect: 'postgres',
    dialectModule: pg,
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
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
      dialectModule: pg,
      logging: false
    }
  );
} else {
  // SQLite Fallback (Untuk Pengujian Lokal)
  const storagePath = path.join(__dirname, '..', 'nusantara_weather_db.sqlite');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storagePath,
    logging: false
  });
}

module.exports = sequelize;
