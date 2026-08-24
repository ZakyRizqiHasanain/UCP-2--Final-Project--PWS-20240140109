const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, ApiKey } = require('../models');

// JWT Secret Key
const JWT_SECRET = process.env.JWT_SECRET || 'nusantara_saas_super_secret_jwt_key_2026_ucp2';

/**
 * Middleware untuk verifikasi JWT Token (Dashboard User / Developer Login)
 */
async function verifyJWT(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Token JWT tidak ditemukan atau format invalid (gunakan Authorization: Bearer <token>)'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Pengguna yang terkait dengan token ini tidak ditemukan'
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Token JWT tidak valid atau sudah kadaluwarsa: ' + err.message
    });
  }
}

/**
 * Middleware untuk verifikasi API Key (Protected SaaS Data Endpoints)
 * Klien luar mengirimkan header: `x-api-key: nusa_live_...` atau `Authorization: Bearer nusa_live_...`
 */
async function verifyApiKey(req, res, next) {
  try {
    let apiKeyRaw = req.headers['x-api-key'];

    if (!apiKeyRaw && req.headers.authorization && req.headers.authorization.startsWith('Bearer nusa_')) {
      apiKeyRaw = req.headers.authorization.split(' ')[1];
    }

    if (!apiKeyRaw) {
      return res.status(401).json({
        success: false,
        error: 'UnauthorizedAccess',
        message: 'API Key wajib disertakan pada header. Sertakan header "x-api-key: nusa_live_..."'
      });
    }

    // Ambil prefix untuk query cepat (contoh: nusa_live_a1b2c3d4)
    const prefix = apiKeyRaw.substring(0, 18);

    // Cari API Key aktif di database berdasarkan prefix
    const keys = await ApiKey.findAll({
      where: {
        api_key_prefix: prefix,
        is_active: true
      }
    });

    let matchedKey = null;

    for (const k of keys) {
      const match = await bcrypt.compare(apiKeyRaw, k.api_key_hash);
      if (match) {
        matchedKey = k;
        break;
      }
    }

    if (!matchedKey) {
      return res.status(401).json({
        success: false,
        error: 'InvalidApiKey',
        message: 'API Key yang diberikan tidak valid atau sudah dicabut'
      });
    }

    // Cek Quota / Rate Limit
    if (matchedKey.usage_count >= matchedKey.rate_limit) {
      return res.status(429).json({
        success: false,
        error: 'RateLimitExceeded',
        message: `Batas penggunaan API (${matchedKey.rate_limit} panggilan) untuk API Key ini telah tercapai`
      });
    }

    // Update usage_count dan timestamp pemakaian
    matchedKey.usage_count += 1;
    matchedKey.last_used_at = new Date();
    await matchedKey.save();

    req.apiKey = matchedKey;
    next();
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: 'ServerError',
      message: 'Gagal melakukan verifikasi API Key: ' + err.message
    });
  }
}

module.exports = {
  verifyJWT,
  verifyApiKey,
  JWT_SECRET
};
