const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { sequelize, User, ApiKey, Weather } = require('../models');

const citiesData = [
  // JAWA
  { city: 'Jakarta Pusat', province: 'DKI Jakarta', island: 'Jawa', latitude: -6.1818, longitude: 106.8223, temperature: 31.5, humidity: 75, pressure: 1010, wind_speed: 12.5, wind_direction: 'Utara-Barat Daya', weather_condition: 'Hujan Ringan', aqi: 145, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 8, rain_probability: 60, station_code: 'JKT-01' },
  { city: 'Jakarta Selatan', province: 'DKI Jakarta', island: 'Jawa', latitude: -6.2615, longitude: 106.8106, temperature: 30.8, humidity: 78, pressure: 1009, wind_speed: 10.2, wind_direction: 'Barat', weather_condition: 'Hujan Ringan', aqi: 138, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 7, rain_probability: 65, station_code: 'JKT-02' },
  { city: 'Jakarta Barat', province: 'DKI Jakarta', island: 'Jawa', latitude: -6.1683, longitude: 106.7589, temperature: 32.0, humidity: 72, pressure: 1010, wind_speed: 11.0, wind_direction: 'Barat Laut', weather_condition: 'Berawan', aqi: 152, aqi_category: 'Tidak Sehat', uv_index: 9, rain_probability: 40, station_code: 'JKT-03' },
  { city: 'Jakarta Timur', province: 'DKI Jakarta', island: 'Jawa', latitude: -6.2250, longitude: 106.9004, temperature: 31.2, humidity: 74, pressure: 1010, wind_speed: 9.8, wind_direction: 'Selatan', weather_condition: 'Berawan Tebal', aqi: 140, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 7, rain_probability: 50, station_code: 'JKT-04' },
  { city: 'Jakarta Utara', province: 'DKI Jakarta', island: 'Jawa', latitude: -6.1214, longitude: 106.7741, temperature: 32.5, humidity: 80, pressure: 1011, wind_speed: 16.4, wind_direction: 'Utara', weather_condition: 'Cerah Berawan', aqi: 125, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 10, rain_probability: 30, station_code: 'JKT-05' },
  { city: 'Bogor', province: 'Jawa Barat', island: 'Jawa', latitude: -6.5971, longitude: 106.7973, temperature: 26.4, humidity: 88, pressure: 1007, wind_speed: 8.5, wind_direction: 'Selatan', weather_condition: 'Hujan Petir', aqi: 65, aqi_category: 'Sedang', uv_index: 5, rain_probability: 85, station_code: 'BGR-01' },
  { city: 'Depok', province: 'Jawa Barat', island: 'Jawa', latitude: -6.4025, longitude: 106.7942, temperature: 29.5, humidity: 81, pressure: 1008, wind_speed: 9.0, wind_direction: 'Barat Daya', weather_condition: 'Hujan Sedang', aqi: 110, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 6, rain_probability: 70, station_code: 'DPK-01' },
  { city: 'Tangerang', province: 'Banten', island: 'Jawa', latitude: -6.1783, longitude: 106.6319, temperature: 31.8, humidity: 76, pressure: 1009, wind_speed: 13.1, wind_direction: 'Barat', weather_condition: 'Cerah Berawan', aqi: 130, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 9, rain_probability: 35, station_code: 'TNG-01' },
  { city: 'Bekasi', province: 'Jawa Barat', island: 'Jawa', latitude: -6.2383, longitude: 106.9756, temperature: 32.8, humidity: 70, pressure: 1010, wind_speed: 10.5, wind_direction: 'Timur Laut', weather_condition: 'Cerah', aqi: 160, aqi_category: 'Tidak Sehat', uv_index: 10, rain_probability: 20, station_code: 'BKS-01' },
  { city: 'Bandung', province: 'Jawa Barat', island: 'Jawa', latitude: -6.9175, longitude: 107.6191, temperature: 24.2, humidity: 82, pressure: 1014, wind_speed: 7.2, wind_direction: 'Tenggara', weather_condition: 'Hujan Ringan', aqi: 52, aqi_category: 'Sedang', uv_index: 6, rain_probability: 60, station_code: 'BDG-01' },
  { city: 'Cimahi', province: 'Jawa Barat', island: 'Jawa', latitude: -6.8722, longitude: 107.5425, temperature: 25.0, humidity: 80, pressure: 1013, wind_speed: 6.8, wind_direction: 'Timur', weather_condition: 'Berawan', aqi: 58, aqi_category: 'Sedang', uv_index: 6, rain_probability: 45, station_code: 'CMH-01' },
  { city: 'Semarang', province: 'Jawa Tengah', island: 'Jawa', latitude: -6.9667, longitude: 110.4167, temperature: 33.2, humidity: 73, pressure: 1008, wind_speed: 14.2, wind_direction: 'Utara', weather_condition: 'Cerah', aqi: 95, aqi_category: 'Sedang', uv_index: 11, rain_probability: 15, station_code: 'SMG-01' },
  { city: 'Surakarta (Solo)', province: 'Jawa Tengah', island: 'Jawa', latitude: -7.5755, longitude: 110.8243, temperature: 30.5, humidity: 75, pressure: 1010, wind_speed: 8.9, wind_direction: 'Timur', weather_condition: 'Cerah Berawan', aqi: 82, aqi_category: 'Sedang', uv_index: 9, rain_probability: 25, station_code: 'SLO-01' },
  { city: 'Yogyakarta', province: 'DI Yogyakarta', island: 'Jawa', latitude: -7.7956, longitude: 110.3695, temperature: 29.8, humidity: 79, pressure: 1011, wind_speed: 9.4, wind_direction: 'Selatan', weather_condition: 'Hujan Ringan', aqi: 68, aqi_category: 'Sedang', uv_index: 7, rain_probability: 55, station_code: 'JOG-01' },
  { city: 'Surabaya', province: 'Jawa Timur', island: 'Jawa', latitude: -7.2575, longitude: 112.7521, temperature: 34.0, humidity: 68, pressure: 1009, wind_speed: 18.0, wind_direction: 'Timur Laut', weather_condition: 'Cerah', aqi: 115, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 11, rain_probability: 10, station_code: 'SBY-01' },
  { city: 'Malang', province: 'Jawa Timur', island: 'Jawa', latitude: -7.9666, longitude: 112.6326, temperature: 23.5, humidity: 84, pressure: 1015, wind_speed: 6.5, wind_direction: 'Tenggara', weather_condition: 'Berawan', aqi: 35, aqi_category: 'Baik', uv_index: 6, rain_probability: 40, station_code: 'MLG-01' },
  { city: 'Banyuwangi', province: 'Jawa Timur', island: 'Jawa', latitude: -8.2192, longitude: 114.3691, temperature: 31.0, humidity: 76, pressure: 1010, wind_speed: 15.0, wind_direction: 'Timur', weather_condition: 'Cerah Berawan', aqi: 48, aqi_category: 'Baik', uv_index: 9, rain_probability: 20, station_code: 'BWI-01' },

  // SUMATRA
  { city: 'Banda Aceh', province: 'Aceh', island: 'Sumatra', latitude: 5.5483, longitude: 95.3238, temperature: 31.0, humidity: 77, pressure: 1009, wind_speed: 11.2, wind_direction: 'Barat Laut', weather_condition: 'Hujan Ringan', aqi: 42, aqi_category: 'Baik', uv_index: 8, rain_probability: 60, station_code: 'BTJ-01' },
  { city: 'Medan', province: 'Sumatera Utara', island: 'Sumatra', latitude: 3.5952, longitude: 98.6722, temperature: 32.2, humidity: 81, pressure: 1008, wind_speed: 8.0, wind_direction: 'Utara', weather_condition: 'Hujan Sedang', aqi: 98, aqi_category: 'Sedang', uv_index: 8, rain_probability: 75, station_code: 'KNO-01' },
  { city: 'Pematangsiantar', province: 'Sumatera Utara', island: 'Sumatra', latitude: 2.9599, longitude: 99.0687, temperature: 27.5, humidity: 85, pressure: 1011, wind_speed: 6.0, wind_direction: 'Barat', weather_condition: 'Hujan Ringan', aqi: 45, aqi_category: 'Baik', uv_index: 6, rain_probability: 65, station_code: 'STR-01' },
  { city: 'Padang', province: 'Sumatera Barat', island: 'Sumatra', latitude: -0.9471, longitude: 100.4172, temperature: 29.0, humidity: 86, pressure: 1009, wind_speed: 10.0, wind_direction: 'Barat Daya', weather_condition: 'Hujan Petir', aqi: 38, aqi_category: 'Baik', uv_index: 6, rain_probability: 90, station_code: 'PDG-01' },
  { city: 'Bukittinggi', province: 'Sumatera Barat', island: 'Sumatra', latitude: -0.3056, longitude: 100.3692, temperature: 22.8, humidity: 89, pressure: 1016, wind_speed: 5.5, wind_direction: 'Selatan', weather_condition: 'Berawan Tebal', aqi: 28, aqi_category: 'Baik', uv_index: 5, rain_probability: 70, station_code: 'BKT-01' },
  { city: 'Pekanbaru', province: 'Riau', island: 'Sumatra', latitude: 0.5071, longitude: 101.4478, temperature: 33.0, humidity: 74, pressure: 1007, wind_speed: 7.5, wind_direction: 'Timur Laut', weather_condition: 'Cerah Berawan', aqi: 120, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 9, rain_probability: 30, station_code: 'PKU-01' },
  { city: 'Batam', province: 'Kepulauan Riau', island: 'Sumatra', latitude: 1.1301, longitude: 104.0529, temperature: 31.4, humidity: 79, pressure: 1010, wind_speed: 16.0, wind_direction: 'Timur', weather_condition: 'Hujan Ringan', aqi: 55, aqi_category: 'Sedang', uv_index: 8, rain_probability: 50, station_code: 'BTH-01' },
  { city: 'Jambi', province: 'Jambi', island: 'Sumatra', latitude: -1.6101, longitude: 103.6131, temperature: 32.0, humidity: 78, pressure: 1008, wind_speed: 6.8, wind_direction: 'Tenggara', weather_condition: 'Berawan', aqi: 88, aqi_category: 'Sedang', uv_index: 8, rain_probability: 40, station_code: 'DJB-01' },
  { city: 'Palembang', province: 'Sumatera Selatan', island: 'Sumatra', latitude: -2.9761, longitude: 104.7754, temperature: 33.5, humidity: 72, pressure: 1008, wind_speed: 9.2, wind_direction: 'Timur', weather_condition: 'Cerah Berawan', aqi: 105, aqi_category: 'Tidak Sehat bagi Kelompok Sensitif', uv_index: 10, rain_probability: 25, station_code: 'PLM-01' },
  { city: 'Bengkulu', province: 'Bengkulu', island: 'Sumatra', latitude: -3.8004, longitude: 102.2655, temperature: 29.2, humidity: 84, pressure: 1010, wind_speed: 12.0, wind_direction: 'Barat', weather_condition: 'Hujan Ringan', aqi: 32, aqi_category: 'Baik', uv_index: 7, rain_probability: 60, station_code: 'BKG-01' },
  { city: 'Bandar Lampung', province: 'Lampung', island: 'Sumatra', latitude: -5.4500, longitude: 105.2667, temperature: 31.5, humidity: 76, pressure: 1009, wind_speed: 11.5, wind_direction: 'Selatan', weather_condition: 'Cerah Berawan', aqi: 75, aqi_category: 'Sedang', uv_index: 9, rain_probability: 30, station_code: 'TKG-01' },

  // KALIMANTAN
  { city: 'Pontianak', province: 'Kalimantan Barat', island: 'Kalimantan', latitude: -0.0263, longitude: 109.3425, temperature: 32.6, humidity: 82, pressure: 1008, wind_speed: 7.0, wind_direction: 'Barat Daya', weather_condition: 'Hujan Petir', aqi: 92, aqi_category: 'Sedang', uv_index: 7, rain_probability: 80, station_code: 'PNK-01' },
  { city: 'Singkawang', province: 'Kalimantan Barat', island: 'Kalimantan', latitude: 0.9083, longitude: 108.9833, temperature: 31.0, humidity: 80, pressure: 1009, wind_speed: 8.2, wind_direction: 'Utara', weather_condition: 'Hujan Ringan', aqi: 45, aqi_category: 'Baik', uv_index: 8, rain_probability: 65, station_code: 'SKW-01' },
  { city: 'Palangkaraya', province: 'Kalimantan Tengah', island: 'Kalimantan', latitude: -2.2136, longitude: 113.9108, temperature: 32.0, humidity: 79, pressure: 1007, wind_speed: 6.5, wind_direction: 'Tenggara', weather_condition: 'Berawan', aqi: 78, aqi_category: 'Sedang', uv_index: 8, rain_probability: 45, station_code: 'PKY-01' },
  { city: 'Banjarmasin', province: 'Kalimantan Selatan', island: 'Kalimantan', latitude: -3.3194, longitude: 114.5908, temperature: 33.0, humidity: 75, pressure: 1008, wind_speed: 10.0, wind_direction: 'Selatan', weather_condition: 'Cerah Berawan', aqi: 85, aqi_category: 'Sedang', uv_index: 9, rain_probability: 35, station_code: 'BDJ-01' },
  { city: 'Balikpapan', province: 'Kalimantan Timur', island: 'Kalimantan', latitude: -1.2379, longitude: 116.8529, temperature: 30.8, humidity: 83, pressure: 1009, wind_speed: 12.4, wind_direction: 'Timur', weather_condition: 'Hujan Ringan', aqi: 40, aqi_category: 'Baik', uv_index: 7, rain_probability: 60, station_code: 'BPN-01' },
  { city: 'Samarinda', province: 'Kalimantan Timur', island: 'Kalimantan', latitude: -0.5021, longitude: 117.1536, temperature: 31.8, humidity: 80, pressure: 1008, wind_speed: 8.0, wind_direction: 'Utara', weather_condition: 'Berawan', aqi: 62, aqi_category: 'Sedang', uv_index: 8, rain_probability: 50, station_code: 'SRD-01' },
  { city: 'Nusantara (IKN)', province: 'Kalimantan Timur', island: 'Kalimantan', latitude: -0.9717, longitude: 116.7088, temperature: 30.2, humidity: 84, pressure: 1010, wind_speed: 9.5, wind_direction: 'Tenggara', weather_condition: 'Cerah Berawan', aqi: 25, aqi_category: 'Baik', uv_index: 7, rain_probability: 40, station_code: 'IKN-01' },
  { city: 'Tarakan', province: 'Kalimantan Utara', island: 'Kalimantan', latitude: 3.3271, longitude: 117.5804, temperature: 30.5, humidity: 82, pressure: 1009, wind_speed: 11.0, wind_direction: 'Timur Laut', weather_condition: 'Hujan Sedang', aqi: 35, aqi_category: 'Baik', uv_index: 7, rain_probability: 70, station_code: 'TRK-01' },

  // SULAWESI
  { city: 'Manado', province: 'Sulawesi Utara', island: 'Sulawesi', latitude: 1.4748, longitude: 124.8428, temperature: 29.5, humidity: 84, pressure: 1009, wind_speed: 10.5, wind_direction: 'Barat Laut', weather_condition: 'Hujan Ringan', aqi: 30, aqi_category: 'Baik', uv_index: 6, rain_probability: 65, station_code: 'MDC-01' },
  { city: 'Gorontalo', province: 'Gorontalo', island: 'Sulawesi', latitude: 0.5435, longitude: 123.0568, temperature: 32.2, humidity: 76, pressure: 1008, wind_speed: 9.0, wind_direction: 'Timur', weather_condition: 'Cerah', aqi: 42, aqi_category: 'Baik', uv_index: 10, rain_probability: 20, station_code: 'GTO-01' },
  { city: 'Palu', province: 'Sulawesi Tengah', island: 'Sulawesi', latitude: -0.8917, longitude: 119.8707, temperature: 33.8, humidity: 70, pressure: 1007, wind_speed: 7.8, wind_direction: 'Utara', weather_condition: 'Cerah Berawan', aqi: 70, aqi_category: 'Sedang', uv_index: 11, rain_probability: 15, station_code: 'PLW-01' },
  { city: 'Mamuju', province: 'Sulawesi Barat', island: 'Sulawesi', latitude: -2.6775, longitude: 118.8872, temperature: 30.0, humidity: 82, pressure: 1009, wind_speed: 11.0, wind_direction: 'Barat', weather_condition: 'Berawan', aqi: 36, aqi_category: 'Baik', uv_index: 7, rain_probability: 45, station_code: 'MMJ-01' },
  { city: 'Makassar', province: 'Sulawesi Selatan', island: 'Sulawesi', latitude: -5.1477, longitude: 119.4327, temperature: 32.5, humidity: 74, pressure: 1009, wind_speed: 16.5, wind_direction: 'Barat Daya', weather_condition: 'Cerah Berawan', aqi: 65, aqi_category: 'Sedang', uv_index: 10, rain_probability: 25, station_code: 'UPG-01' },
  { city: 'Kendari', province: 'Sulawesi Tenggara', island: 'Sulawesi', latitude: -3.9985, longitude: 122.5126, temperature: 31.0, humidity: 78, pressure: 1009, wind_speed: 10.0, wind_direction: 'Tenggara', weather_condition: 'Hujan Ringan', aqi: 40, aqi_category: 'Baik', uv_index: 8, rain_probability: 55, station_code: 'KDI-01' },

  // BALI & NUSA TENGGARA
  { city: 'Denpasar', province: 'Bali', island: 'Bali & Nusa Tenggara', latitude: -8.6705, longitude: 115.2126, temperature: 31.2, humidity: 77, pressure: 1010, wind_speed: 14.8, wind_direction: 'Tenggara', weather_condition: 'Cerah Berawan', aqi: 45, aqi_category: 'Baik', uv_index: 9, rain_probability: 20, station_code: 'DPS-01' },
  { city: 'Singaraja', province: 'Bali', island: 'Bali & Nusa Tenggara', latitude: -8.1120, longitude: 115.0882, temperature: 30.5, humidity: 75, pressure: 1011, wind_speed: 11.0, wind_direction: 'Utara', weather_condition: 'Cerah', aqi: 38, aqi_category: 'Baik', uv_index: 9, rain_probability: 15, station_code: 'SGR-01' },
  { city: 'Mataram', province: 'Nusa Tenggara Barat', island: 'Bali & Nusa Tenggara', latitude: -8.5833, longitude: 116.1167, temperature: 31.5, humidity: 76, pressure: 1010, wind_speed: 13.5, wind_direction: 'Tenggara', weather_condition: 'Cerah', aqi: 50, aqi_category: 'Baik', uv_index: 10, rain_probability: 10, station_code: 'AMI-01' },
  { city: 'Kupang', province: 'Nusa Tenggara Timur', island: 'Bali & Nusa Tenggara', latitude: -10.1772, longitude: 123.6070, temperature: 33.2, humidity: 65, pressure: 1011, wind_speed: 20.5, wind_direction: 'Timur', weather_condition: 'Cerah', aqi: 40, aqi_category: 'Baik', uv_index: 11, rain_probability: 5, station_code: 'KOE-01' },

  // MALUKU & PAPUA
  { city: 'Ambon', province: 'Maluku', island: 'Maluku', latitude: -3.6954, longitude: 128.1814, temperature: 28.8, humidity: 86, pressure: 1010, wind_speed: 12.0, wind_direction: 'Selatan', weather_condition: 'Hujan Sedang', aqi: 22, aqi_category: 'Baik', uv_index: 5, rain_probability: 80, station_code: 'AMQ-01' },
  { city: 'Ternate', province: 'Maluku Utara', island: 'Maluku', latitude: 0.7904, longitude: 127.3820, temperature: 29.8, humidity: 83, pressure: 1009, wind_speed: 9.5, wind_direction: 'Utara', weather_condition: 'Hujan Ringan', aqi: 26, aqi_category: 'Baik', uv_index: 7, rain_probability: 60, station_code: 'TTE-01' },
  { city: 'Jayapura', province: 'Papua', island: 'Papua', latitude: -2.5489, longitude: 140.7196, temperature: 31.0, humidity: 80, pressure: 1009, wind_speed: 8.8, wind_direction: 'Utara', weather_condition: 'Cerah Berawan', aqi: 20, aqi_category: 'Baik', uv_index: 9, rain_probability: 30, station_code: 'DJJ-01' },
  { city: 'Manokwari', province: 'Papua Barat', island: 'Papua', latitude: -0.8615, longitude: 134.0620, temperature: 30.2, humidity: 82, pressure: 1010, wind_speed: 9.0, wind_direction: 'Timur Laut', weather_condition: 'Hujan Ringan', aqi: 24, aqi_category: 'Baik', uv_index: 7, rain_probability: 55, station_code: 'MKW-01' },
  { city: 'Sorong', province: 'Papua Barat Daya', island: 'Papua', latitude: -0.8762, longitude: 131.2558, temperature: 29.8, humidity: 85, pressure: 1009, wind_speed: 11.0, wind_direction: 'Barat', weather_condition: 'Hujan Sedang', aqi: 25, aqi_category: 'Baik', uv_index: 6, rain_probability: 70, station_code: 'SOQ-01' },
  { city: 'Merauke', province: 'Papua Selatan', island: 'Papua', latitude: -8.4991, longitude: 140.4010, temperature: 31.8, humidity: 76, pressure: 1010, wind_speed: 17.5, wind_direction: 'Tenggara', weather_condition: 'Cerah', aqi: 18, aqi_category: 'Baik', uv_index: 10, rain_probability: 10, station_code: 'MKQ-01' }
];

async function seed() {
  try {
    console.log('🔄 Memulai Seeding Database NusantaraWeather SaaS...');
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    console.log('✅ Database terhubung & tabel disinkronkan.');

    // 1. Seed Admin & Default Developer User
    const salt = await bcrypt.genSalt(10);
    const adminPasswordHash = await bcrypt.hash('admin12345', salt);
    const devPasswordHash = await bcrypt.hash('developer123', salt);

    const adminUser = await User.create({
      name: 'Nusantara SaaS Admin',
      email: 'admin@nusantaraweather.id',
      password_hash: adminPasswordHash,
      role: 'admin',
      plan_tier: 'Enterprise'
    });

    const devUser = await User.create({
      name: 'Zaky Rizqi Hasanain',
      email: 'zaky@developer.com',
      password_hash: devPasswordHash,
      role: 'developer',
      plan_tier: 'Pro'
    });

    // 2. Seed Default API Key
    const defaultRawApiKey = 'nusa_live_demo1234567890abcdef123456';
    const apiKeyHash = await bcrypt.hash(defaultRawApiKey, 10);

    const demoApiKey = await ApiKey.create({
      user_id: devUser.id,
      key_name: 'Production Weather App Key',
      api_key_hash: apiKeyHash,
      api_key_prefix: defaultRawApiKey.substring(0, 18),
      is_active: true,
      usage_count: 42,
      rate_limit: 10000
    });

    // 3. Seed 52 Datasets Cuaca Indonesia
    console.log(`📦 Mengisi ${citiesData.length} data cuaca kota-kota di Indonesia...`);
    await Weather.bulkCreate(citiesData);

    console.log('\n======================================================');
    console.log('🎉 SEEDING SAKSES 100%! Data SaaS Siap Digunakan.');
    console.log('------------------------------------------------------');
    console.log('👤 Akun Dev Login:  zaky@developer.com / developer123');
    console.log('🔑 Default API Key: ' + defaultRawApiKey);
    console.log('📊 Jumlah Dataset:  ' + citiesData.length + ' Kota di Indonesia');
    console.log('======================================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Gagal melakukan seeding:', err);
    process.exit(1);
  }
}

seed();
