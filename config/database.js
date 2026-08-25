require('dotenv').config();
const { Sequelize } = require('sequelize');
const pg = require('pg');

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
} else {
  // PostgreSQL Lokal / Default fallback
  sequelize = new Sequelize(
    process.env.DB_NAME || 'postgres',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASS || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      dialectModule: pg,
      logging: false
    }
  );
}

module.exports = sequelize;
