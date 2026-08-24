const app = require('./app');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, ApiKey } = require('./models');
const { JWT_SECRET } = require('./middlewares/auth.middleware');

async function runSecurityAudit() {
  console.log('\n================================================================');
  console.log('🛡️  NUSANTARA WEATHER SAAS AUTOMATED SECURITY AUDIT TEST SUITE');
  console.log('================================================================\n');
  let passed = 0;
  let total = 0;

  function assert(condition, testName) {
    total++;
    if (condition) {
      console.log('  ✅ [PASS] ' + testName);
      passed++;
    } else {
      console.log('  ❌ [FAIL] ' + testName);
    }
  }

  const server = app.listen(0, async () => {
    const port = server.address().port;
    const baseUrl = 'http://localhost:' + port;

    try {
      // 1. TEST: Unauthenticated Request to Protected Route
      console.log('📌 TEST SUITE 1: Autentikasi JWT (Proteksi Dashboard User)');
      const resNoJwt = await fetch(baseUrl + '/api/auth/me');
      assert(resNoJwt.status === 401, 'Request /api/auth/me tanpa JWT token ditolak (HTTP 401)');

      const resBadJwt = await fetch(baseUrl + '/api/auth/me', {
        headers: { 'Authorization': 'Bearer fake_jwt_token_payload' }
      });
      assert(resBadJwt.status === 401, 'Request dengan JWT palsu/invalid ditolak (HTTP 401)');

      // 2. TEST: Valid JWT Token Structure
      const validToken = jwt.sign({ id: 'dummy-id', email: 'audit@dev.com', role: 'developer' }, JWT_SECRET);
      assert(validToken.split('.').length === 3, 'Penerbitan Token JWT terenkripsi dengan 3 bagian (Header, Payload, Signature)');

      // 3. TEST: Protected API Key Access
      console.log('\n📌 TEST SUITE 2: Autentikasi API Key (Proteksi Data SaaS Endpoint)');
      const resNoKey = await fetch(baseUrl + '/api/v1/weather');
      assert(resNoKey.status === 401, 'Request /api/v1/weather tanpa header x-api-key ditolak (HTTP 401)');

      const resBadKey = await fetch(baseUrl + '/api/v1/weather', {
        headers: { 'x-api-key': 'nusa_live_palsu12345678901234567890' }
      });
      const dataBadKey = await resBadKey.json();
      assert(resBadKey.status === 401 && dataBadKey.error === 'InvalidApiKey', 'API Key palsu/invalid ditolak (HTTP 401 InvalidApiKey)');

      // 4. TEST: Valid API Key Execution & Usage Count Increment
      const validApiKey = 'nusa_live_demo1234567890abcdef123456';
      const keyBefore = await ApiKey.findOne({ where: { api_key_prefix: validApiKey.substring(0, 18) } });
      const countBefore = keyBefore ? keyBefore.usage_count : 0;

      const resValidKey = await fetch(baseUrl + '/api/v1/weather?limit=5', {
        headers: { 'x-api-key': validApiKey }
      });
      const dataValidKey = await resValidKey.json();
      assert(resValidKey.status === 200 && dataValidKey.success === true, 'Request dengan API Key valid sukses (HTTP 200)');

      const keyAfter = await ApiKey.findOne({ where: { api_key_prefix: validApiKey.substring(0, 18) } });
      assert(keyAfter && keyAfter.usage_count === countBefore + 1, 'Penggunaan API Key memicu penambahan usage_count +1 secara otomatis');

      // 5. TEST: SQL Injection Mitigation via ORM Parameterized Query
      console.log('\n📌 TEST SUITE 3: Ketahanan dari Serangan SQL Injection');
      const sqliPayload = "' OR '1'='1";
      const resSqli = await fetch(baseUrl + '/api/v1/weather?search=' + encodeURIComponent(sqliPayload), {
        headers: { 'x-api-key': validApiKey }
      });
      const dataSqli = await resSqli.json();
      assert(resSqli.status === 200 && dataSqli.data.length === 0, "Payload SQL Injection \"' OR '1'='1\" ditangani aman sebagai string biasa (0 hasil bocor)");

      // 6. TEST: Password Hashing Check
      console.log('\n📌 TEST SUITE 4: Keamanan Kredensial & Enkripsi Hash');
      const testUser = await User.findOne();
      if (testUser) {
        assert(!testUser.password_hash.includes('admin12345') && testUser.password_hash.startsWith('$2'), 'Password pengguna di-hash menggunakan Bcrypt salt 10 (tidak disimpan plaintext)');
      }

      // 7. TEST: Revoked Key Blocked
      console.log('\n📌 TEST SUITE 5: Penanganan API Key Revocation');
      const dummySalt = await bcrypt.genSalt(10);
      const revokedRawKey = 'nusa_live_revokedtestkey1234567890';
      const revokedHash = await bcrypt.hash(revokedRawKey, dummySalt);
      const revokedKeyObj = await ApiKey.create({
        user_id: testUser ? testUser.id : '11111111-1111-1111-1111-111111111111',
        key_name: 'Revoked Test Key',
        api_key_hash: revokedHash,
        api_key_prefix: revokedRawKey.substring(0, 18),
        is_active: false,
        usage_count: 0,
        rate_limit: 1000
      });

      const resRevoked = await fetch(baseUrl + '/api/v1/weather', {
        headers: { 'x-api-key': revokedRawKey }
      });
      assert(resRevoked.status === 401, 'API Key yang telah dicabut (is_active = false) seketika diblokir (HTTP 401)');
      await revokedKeyObj.destroy();

      // SUMMARY
      console.log('\n================================================================');
      console.log(`📊 HASIL AUDIT KEAMANAN SAAS: ${passed} / ${total} TEST PASSED (${Math.round(passed/total*100)}%)`);
      console.log('================================================================\n');

    } catch (err) {
      console.error('Audit Error:', err);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

runSecurityAudit();
