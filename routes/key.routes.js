const express = require('express');
const router = express.Router();
const { generateKey, listKeys, revokeKey } = require('../controllers/key.controller');
const { verifyJWT } = require('../middlewares/auth.middleware');

router.use(verifyJWT); // Semua route API Key wajib login JWT

router.post('/generate', generateKey);
router.get('/', listKeys);
router.delete('/:id/revoke', revokeKey);

module.exports = router;
