const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const keyRoutes = require('./key.routes');
const weatherRoutes = require('./weather.routes');

router.use('/auth', authRoutes);
router.use('/keys', keyRoutes);
router.use('/v1', weatherRoutes);

module.exports = router;
