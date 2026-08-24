require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const { sequelize } = require('./models');
const apiRoutes = require('./routes');

const app = express();

// Security & Middleware
app.use(cors());
app.use(helmet({
  contentSecurityPolicy: false // Izinkan CDN Tailwind dan script inline frontend dashboard
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api', apiRoutes);

// Serve Web Dashboard Frontend SPA
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API Endpoint tidak ditemukan' });
  }
  const indexPath = path.join(__dirname, 'public', 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('Error sending index.html:', err);
      res.status(500).send('Error loading frontend SPA: ' + err.message);
    }
  });
});

const PORT = process.env.PORT || 3000;

// Jalankan database sync & server listener jika di-run langsung (bukan di-import modul / Vercel)
if (require.main === module) {
  async function startServer() {
    try {
      await sequelize.authenticate();
      console.log('✅ Database PostgreSQL / Supabase terhubung.');

      await sequelize.sync();
      console.log('✅ Model disinkronkan.');

      app.listen(PORT, () => {
        console.log(`🚀 NusantaraWeather SaaS Server berjalan di http://localhost:${PORT}`);
      });
    } catch (err) {
      console.error('❌ Gagal menjalankan server:', err.message);
    }
  }
  startServer();
}

module.exports = app;
