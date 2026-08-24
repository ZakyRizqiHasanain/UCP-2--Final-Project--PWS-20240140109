const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { ApiKey } = require('../models');

/**
 * Generate API Key Baru untuk Developer
 */
async function generateKey(req, res) {
  try {
    const { key_name } = req.body;
    const user = req.user;

    if (!key_name) {
      return res.status(400).json({
        success: false,
        message: 'Nama API Key (key_name) wajib diisi'
      });
    }

    const randomHex = crypto.randomBytes(16).toString('hex');
    const rawApiKey = `nusa_live_${randomHex}`;
    const apiKeyPrefix = rawApiKey.substring(0, 18);
    const apiKeyHash = await bcrypt.hash(rawApiKey, 10);

    const rateLimit = user.plan_tier === 'Pro' ? 10000 : user.plan_tier === 'Enterprise' ? 100000 : 1000;

    const newKey = await ApiKey.create({
      user_id: user.id,
      key_name,
      api_key_hash: apiKeyHash,
      api_key_prefix: apiKeyPrefix,
      is_active: true,
      usage_count: 0,
      rate_limit: rateLimit
    });

    res.status(201).json({
      success: true,
      message: 'API Key baru berhasil dibuat. Simpan API Key ini di tempat aman karena tidak akan ditampilkan lagi!',
      data: {
        id: newKey.id,
        key_name: newKey.key_name,
        apiKey: rawApiKey, // Ditampilkan hanya 1x
        rate_limit: newKey.rate_limit,
        is_active: newKey.is_active,
        createdAt: newKey.createdAt
      }
    });
  } catch (err) {
    console.error('Error generateKey:', err);
    res.status(500).json({
      success: false,
      message: 'Gagal membuat API Key: ' + err.message
    });
  }
}

/**
 * Mendapatkan Daftar API Key Milik User
 */
async function listKeys(req, res) {
  try {
    const user = req.user;

    const keys = await ApiKey.findAll({
      where: { user_id: user.id },
      attributes: ['id', 'key_name', 'api_key_prefix', 'is_active', 'usage_count', 'rate_limit', 'last_used_at', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      count: keys.length,
      data: keys
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil daftar API Key: ' + err.message
    });
  }
}

/**
 * Pencabutan (Revoke) / Non-aktifkan API Key
 */
async function revokeKey(req, res) {
  try {
    const { id } = req.params;
    const user = req.user;

    const key = await ApiKey.findOne({
      where: { id, user_id: user.id }
    });

    if (!key) {
      return res.status(404).json({
        success: false,
        message: 'API Key tidak ditemukan atau tidak memiliki hak akses'
      });
    }

    key.is_active = false;
    await key.save();

    res.json({
      success: true,
      message: `API Key "${key.key_name}" berhasil dicabut (revoked)`,
      data: {
        id: key.id,
        key_name: key.key_name,
        is_active: key.is_active
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Gagal mencabut API Key: ' + err.message
    });
  }
}

module.exports = {
  generateKey,
  listKeys,
  revokeKey
};
