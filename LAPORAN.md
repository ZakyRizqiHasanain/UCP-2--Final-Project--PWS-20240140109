# LAPORAN FINAL PROJECT (UCP-2) — SAAS WEATHER & CLIMATE INTELLIGENCE API

- **Nama Project**: NusantaraWeather SaaS API Platform
- **Mata Kuliah**: Pengembangan Web Services (PWS)
- **Tech Stack**: Express.js, PostgreSQL / Supabase, Sequelize ORM, JWT (JSON Web Token), Vercel Serverless Ready, Tailwind CSS.

---

## 1. Deskripsi & Arsitektur Sistem SaaS

**NusantaraWeather** adalah platform *Software as a Service (SaaS)* penyedia API Data Cuaca, Iklim, dan Indeks Kualitas Udara (AQI) untuk **52 Kota Utama di Indonesia**. 

Sistem ini didesain menggunakan pola arsitektur SaaS modern (seperti OpenRouter / OpenWeatherMap) di mana:
1. **Pengguna / Developer**: Melakukan registrasi & login berbasis **JWT (JSON Web Token)** untuk mengakses Dashboard Manajemen.
2. **Manajemen API Key**: Developer dapat menerbitkan (*generate*), melihat statistik pemakaian, dan mencabut (*revoke*) API Key pribadi (`nusa_live_...`).
3. **Layanan API Terproteksi**: Klien/Aplikasi luar dapat mengonsumsi data cuaca 52 kota dengan mengirimkan header `x-api-key`. Setiap panggilan API memotong kuota (*rate limit*) dan mencatat statistik pemakaian secara *real-time*.

---

## 2. ERD (Entity Relationship Diagram)

Berikut adalah Diagram Relasi Entitas (ERD) antara tabel `users`, `api_keys`, dan `weather_datasets`:

```mermaid
erDiagram
    USERS ||--o{ API_KEYS : "generates & owns"
    
    USERS {
        uuid id PK
        string name
        string email UK
        string password_hash
        enum role "developer | admin"
        enum plan_tier "Free | Pro | Enterprise"
        datetime createdAt
        datetime updatedAt
    }

    API_KEYS {
        uuid id PK
        uuid user_id FK
        string key_name
        string api_key_hash
        string api_key_prefix
        boolean is_active
        integer usage_count
        integer rate_limit
        datetime last_used_at
        datetime createdAt
        datetime updatedAt
    }

    WEATHER_DATASETS {
        uuid id PK
        string city
        string province
        string island
        float latitude
        float longitude
        float temperature
        integer humidity
        integer pressure
        float wind_speed
        string wind_direction
        string weather_condition
        integer aqi
        string aqi_category
        integer uv_index
        integer rain_probability
        string station_code
        datetime createdAt
        datetime updatedAt
    }
```

---

## 3. Usecase Diagram

Diagram Usecase menggambarkan interaksi antara **Developer (Pengguna Dashboard)**, **Client Application (Pengonsumsi API)**, dan Sistem SaaS:

```mermaid
graph TD
    subgraph Aktor
        Dev[Aktor: Developer / User]
        Client[Aktor: External Client App]
    end

    subgraph NusantaraWeather SaaS Platform
        UC1(1. Registrasi Akun Developer)
        UC2(2. Login & Penerbitan Token JWT)
        UC3(3. Generate API Key Baru)
        UC4(4. Lihat Daftar & Statistik API Key)
        UC5(5. Pencabutan / Revoke API Key)
        UC6(6. Konsumsi API Data Cuaca via x-api-key)
        UC7(7. Filter & Pencarian Data 52 Kota)
        UC8(8. Pembatasan Quota / Rate Limiting)
    end

    Dev --> UC1
    Dev --> UC2
    Dev --> UC3
    Dev --> UC4
    Dev --> UC5

    Client --> UC6
    Client --> UC7
    
    UC6 -->|Includes Verification| UC8
```

---

## 4. Activity Diagram / Userflow

### Userflow A: Authentikasi User & Generator API Key
```mermaid
flowchart TD
    Start([User Buka Web SaaS]) --> Register[Registrasi Akun Baru]
    Register --> Login[Login Kredensial Email & Password]
    Login --> JWT[Server Terbitkan JWT Token 7 Hari]
    JWT --> Dash[Masuk Dashboard Developer Console]
    Dash --> GenKey[Klik 'Buat API Key Baru']
    GenKey --> Hash[Server Hash API Key & Simpan Prefix]
    Hash --> ViewKey[Tampilkan API Key Raw nusa_live_... ke User 1x]
    ViewKey --> Save[User Simpan API Key di App Klien]
    Save --> End([Selesai])
```

### Userflow B: Verifikasi Header API Key & Pemanggilan Endpoint SaaS
```mermaid
flowchart TD
    StartReq([Klien Kirim Request HTTP GET /api/v1/weather]) --> HeaderCheck{Header x-api-key Ada?}
    HeaderCheck -- Tidak --> Err401[Return HTTP 401 Unauthorized]
    HeaderCheck -- Ya --> KeyQuery[Cari Prefix & Verifikasi Hash API Key]
    KeyQuery --> ActiveCheck{API Key Aktif & Valid?}
    ActiveCheck -- Tidak --> Err401Key[Return HTTP 401 Invalid / Revoked Key]
    ActiveCheck -- Ya --> QuotaCheck{Usage Count < Rate Limit?}
    QuotaCheck -- Tidak --> Err429[Return HTTP 429 Rate Limit Exceeded]
    QuotaCheck -- Ya --> ProcessReq[Proses Query & Update usage_count + 1]
    ProcessReq --> Return200[Return HTTP 200 JSON Data Cuaca 52 Kota]
    Return200 --> EndReq([Selesai])
```

---

## 5. Kompleksitas & Struktur Data (52 Kota Indonesia)

Sistem menyediakan **52 data kompleks** yang mencakup kota-kota besar di seluruh wilayah Indonesia (Jawa, Sumatra, Kalimantan, Sulawesi, Bali, Nusa Tenggara, Maluku, dan Papua).

Setiap record memiliki 17 atribut lengkap:
- **Indentifikasi & Lokasi**: `city`, `province`, `island`, `latitude`, `longitude`, `station_code`.
- **Parameter Meteorologi**: `temperature` (°C), `humidity` (%), `pressure` (hPa), `wind_speed` (km/h), `wind_direction`, `weather_condition`.
- **Kualitas Udara & Indeks Lingkungan**: `aqi`, `aqi_category` (*Baik*, *Sedang*, *Tidak Sehat*), `uv_index`, `rain_probability` (%).

---

## 6. Spesifikasi Endpoint API

| Method | Endpoint | Auth | Keterangan |
|--------|----------|------|------------|
| `POST` | `/api/auth/register` | Open | Registrasi developer & buat API Key default |
| `POST` | `/api/auth/login` | Open | Login & penerbitan Token JWT |
| `GET` | `/api/auth/me` | JWT | Profil user & info tier |
| `POST` | `/api/keys/generate` | JWT | Penerbitan API Key baru (`nusa_live_...`) |
| `GET` | `/api/keys` | JWT | Daftar API Key & statistik penggunaan |
| `DELETE` | `/api/keys/:id/revoke` | JWT | Pencabutan (revoke) API Key |
| `GET` | `/api/v1/weather` | API Key | **Daftar 52 data cuaca** (Filter `city`, `island`, `search`) |
| `GET` | `/api/v1/weather/city/:city` | API Key | Detail data cuaca spesifik kota |
| `GET` | `/api/v1/weather/aqi/rankings` | API Key | Ranking kota terbersih & terpolusi |
| `GET` | `/api/v1/weather/stats` | API Key | Statistik rata-rata suhu, kelembaban, dan AQI |

---

## 7. Petunjuk Deployment ke Vercel & Supabase

### 1. Setup Supabase / PostgreSQL (Database Cloud)
1. Buat project baru di [Supabase.com](https://supabase.com).
2. Ambil string koneksi PostgreSQL pada menu **Project Settings -> Database -> Connection String (URI)**.
3. Contoh: `postgres://postgres.xxxx:password@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres`

### 2. Setup Vercel (Hosting Serverless)
1. Push repository ini ke akun GitHub Anda.
2. Buka [Vercel.com](https://vercel.com) dan klik **Add New Project**.
3. Import repository GitHub Anda (`UCP-2-(Final Project)`).
4. Di bagian **Environment Variables**, tambahkan:
   - `DATABASE_URL` = `[Connection URI Supabase Anda]`
   - `JWT_SECRET` = `[Random Secret Key Anda]`
5. Klik **Deploy**. Vercel akan otomatis membaca `vercel.json` dan mempublikasikan SaaS API Platform Anda ke domain Vercel.
