const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, ApiKey } = require('../models');
const { JWT_SECRET } = require('../middlewares/auth.middleware');

/**
 * Register User / Developer Baru
 */
async function register(req, res) {
  try {
    const { name, email, password, plan_tier } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password wajib diisi'
      });
    }

    // Cek email ganda
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar. Silakan login.'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      password_hash,
      role: 'developer',
      plan_tier: plan_tier || 'Free'
    });

    // Otomatis buat 1 API Key pertama untuk user baru
    const crypto = require('crypto');
    const randomHex = crypto.randomBytes(16).toString('hex');
    const rawApiKey = `nusa_live_${randomHex}`;
    const apiKeyPrefix = rawApiKey.substring(0, 18);
    const apiKeyHash = await bcrypt.hash(rawApiKey, 10);

    const initialKey = await ApiKey.create({
      user_id: newUser.id,
      key_name: 'Default Production Key',
      api_key_hash: apiKeyHash,
      api_key_prefix: apiKeyPrefix,
      is_active: true,
      usage_count: 0,
      rate_limit: newUser.plan_tier === 'Pro' ? 10000 : 1000
    });

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registrasi akun SaaS berhasil',
      data: {
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          plan_tier: newUser.plan_tier
        },
        initialApiKey: {
          id: initialKey.id,
          key_name: initialKey.key_name,
          apiKey: rawApiKey, // Hanya ditampilkan 1x saat pembuatan!
          message: 'Simpan API Key ini di tempat aman!'
        }
      }
    });
  } catch (err) {
    console.error('Error register:', err);
    res.status(500).json({
      success: false,
      message: 'Gagal melakukan registrasi: ' + err.message
    });
  }
}

/**
 * Login User & Penerbitan JWT Token
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi'
      });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Kredensial login tidak valid'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Kredensial login tidak valid'
      });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          plan_tier: user.plan_tier
        }
      }
    });
  } catch (err) {
    console.error('Error login:', err);
    res.status(500).json({
      success: false,
      message: 'Gagal login: ' + err.message
    });
  }
}

/**
 * Profile User
 */
async function getProfile(req, res) {
  try {
    const user = req.user;
    const apiKeysCount = await ApiKey.count({ where: { user_id: user.id } });

    res.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        plan_tier: user.plan_tier,
        apiKeysCount,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Gagal mengambil profil: ' + err.message
    });
  }
}

module.exports = {
  register,
  login,
  getProfile
};
