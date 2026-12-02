# Celebrita Backend

Node.js + Express + MySQL (Sequelize). Sayt (`public/index.html`) və API eyni serverdən verilir.

## 1. Quraşdırma

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
# .env faylını açıb JWT_SECRET, JWT_REFRESH_SECRET, DB_PASSWORD və s. doldurun
npm run dev               # və ya: npm start
```

Brauzerdə açın: **http://localhost:3000**

Server ilk işə düşəndə özü: database yaradır (`celebrita`), cədvəlləri yaradır (`sequelize.sync()`),
5 məkanı və 4 menyu paketini əlavə edir. MySQL-in işlədiyindən əmin olun (XAMPP/MySQL Workbench).

> Test üçün email qoşmaq məcburi deyil: `EMAIL_USER` boşdursa OTP kodu **terminalda** görünür və
> OTP pəncərəsində "Test rejimi" yazısı ilə göstərilir (yalnız `NODE_ENV=development` olanda).

## 2. Qovluq strukturu

```
public/index.html            sayt (backendə bağlanmış)
uploads/                     admin-in yüklədiyi məkan şəkilləri
src/
  server.js                  app, middleware-lər, route-lar, start
  seed.js                    npm run seed
  config/connection.js       MySQL (Sequelize)
  config/relations.js        cədvəllər arası əlaqələr
  middleware/                auth, rateLimit, uploadFile, errorHandler, notFound
  utils/                     token, otp, email, passport (Google), session, seedData ...
  modules/
    auth/      email+şifrə qeydiyyat/giriş, şifrə bərpası, OTP, Google, refresh, logout
    otp/       OTP cədvəli
    auth/passwordReset.model.js  şifrə bərpa tokenləri
    user/      profil, admin üçün istifadəçi siyahısı
    venue/     məkanlar (public oxuma, admin CRUD + şəkil yükləmə)
    package/   menyu paketləri
    booking/   rezervasiyalar
    invite/    dəvətnamələr + qonaq RSVP (login olmadan)
    rsvp/      sahibin gördüyü cavablar
    seating/   oturma planı
```

Hər modul sənin köhnə layihədəki kimidir: `*.model.js` (cədvəl + Joi validasiya), `*.controller.js`, `*.route.js`.

## 3. Hesab, giriş və şifrə bərpası

- Profil səhifəsində ad/soyad, email və şifrə ilə qeydiyyat mümkündür (şifrə minimum 8 simvol).
- Mövcud hesab üçün email + şifrə ilə giriş edilir.
- Google OAuth ayrıca giriş seçimidir.
- Şifrə unudulanda email-ə 30 dəqiqəlik birdəfəlik yeniləmə linki göndərilir.
- Uğurlu şifrə və Google girişlərində hesab sahibinə bildiriş email-i göndərilir.
- Bu email funksiyaları üçün `.env`-də `EMAIL_USER` və `EMAIL_PASS` doldurulmalıdır.

Əsas auth API-ləri:

| Metod | Yol | Təsvir |
|---|---|---|
| POST | `/api/auth/register` | Ad, email, şifrə ilə qeydiyyat |
| POST | `/api/auth/login` | Email + şifrə ilə giriş |
| POST | `/api/auth/forgot-password` | Şifrə bərpa linki göndərilməsi |
| POST | `/api/auth/reset-password` | Tokenlə yeni şifrə təyin etmək |

## 4. OTP necə işləyir

1. `POST /api/auth/send-otp {email, purpose}` → 6 rəqəmli kod email-ə gedir (5 dəq etibarlı).
   Eyni email üçün 60 san gözləmə, saatda max 5 kod.
2. `POST /api/auth/verify-otp {email, code, purpose}` → 5 yanlış cəhddən sonra kod bloklanır.
3. `purpose`:
   - `login` → köhnə OTP login endpoint-i uyğunluq üçün saxlanılıb; əsas frontend girişi email + şifrə və Google ilədir.
   - `booking` → ödəniş təsdiqi. Qaytarılan `otpToken` rezervasiya yaradanda tələb olunur və **bir dəfə** işləyir.
   - `profile` → öz email-ini təsdiqləyir.

Kod bazada açıq saxlanmır (HMAC hash).

## 5. API

| Metod | Yol | Giriş | Təsvir |
|---|---|---|---|
| POST | `/api/auth/register` | – | Email + şifrə ilə qeydiyyat |
| POST | `/api/auth/login` | – | Email + şifrə ilə giriş |
| POST | `/api/auth/forgot-password` | – | Şifrə bərpa email-i |
| POST | `/api/auth/reset-password` | – | Yeni şifrə təyin et |
| POST | `/api/auth/send-otp` | – | OTP göndər (rezervasiya/email təsdiqi) |
| POST | `/api/auth/verify-otp` | – | OTP yoxla |
| GET | `/api/auth/google` | – | Google ilə giriş |
| POST | `/api/auth/refresh` | cookie | access token yenilə |
| GET | `/api/auth/me` | ✔ | cari istifadəçi |
| POST | `/api/auth/logout` | – | çıxış |
| GET/PUT | `/api/users/me` | ✔ | profil (ad, telefon) |
| GET | `/api/users` | admin | bütün istifadəçilər |
| GET | `/api/venues`, `/api/venues/:id` | – | məkanlar |
| POST/PUT/DELETE | `/api/venues`, `/api/venues/:id` | admin | məkan idarəsi |
| POST | `/api/venues/:id/images` | admin | şəkil yüklə (form-data, `images`) |
| GET | `/api/packages` | – | menyu paketləri |
| POST | `/api/bookings` | ✔ | rezervasiya (otpToken lazımdır) |
| GET | `/api/bookings/my` | ✔ | mənim rezervasiyalarım |
| PATCH | `/api/bookings/:id/cancel` | ✔ | ləğv et |
| GET | `/api/bookings` | admin | hamısı |
| POST | `/api/invites` | ✔ | dəvətnamə yarat |
| GET | `/api/invites/my` | ✔ | mənim dəvətnamələrim |
| PUT/DELETE | `/api/invites/:id` | ✔ | dəyiş / sil |
| GET | `/api/invites/:id/public` | – | qonaq üçün dəvətnamə |
| POST | `/api/invites/:id/rsvp` | – | qonaq cavabı `{answer:"yes"/"no", names:[...]}` |
| GET | `/api/rsvps/my` | ✔ | dəvətnamələrimə gələn cavablar |
| DELETE | `/api/rsvps/:id` | ✔ | cavabı sil |
| GET/PUT | `/api/seating` | ✔ | oturma planı (fərdi qonaq təyinatları) |

Cavab formatı: uğurda `{ message, data }`, xətada `{ message }` (düzgün HTTP status ilə).

## 6. Gmail ilə email göndərmək

1. Gmail hesabında 2-addımlı doğrulamanı aktiv edin.
2. Google Hesab → Təhlükəsizlik → **Tətbiq parolları (App passwords)** → 16 simvollu parol yaradın.
3. `.env`: `EMAIL_USER=sizin@gmail.com`, `EMAIL_PASS=16-simvollu-parol` (adi Gmail parolu işləmir).

## 7. Google ilə giriş

1. https://console.cloud.google.com → APIs & Services → Credentials → **OAuth client ID** (Web application).
2. *Authorized redirect URI*: `http://localhost:3000/api/auth/google/callback`
3. `.env`: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` (yuxarıdakı ünvan).

`GOOGLE_*` boşdursa düymə "hələ qoşulmayıb" mesajı verir, server yenə də işləyir.

## 8. Admin

`.env`-də `ADMIN_EMAILS=sizin@gmail.com` yazın. Bu email ilə daxil olanda rolunuz avtomatik `admin` olur
və məkan əlavə/dəyişmə/silmə, bütün rezervasiyalara baxma imkanı açılır (Postman ilə sına bilərsiniz).

## 9. Bilmək vacibdir

- **Ödəniş hələ demo-dur.** Kart məlumatı serverə göndərilmir, rezervasiyanın `paymentStatus` sahəsi `demo` yazılır.
  Real ödəniş üçün ödəniş provayderi (Epoint, Kapital Bank, Stripe və s.) qoşulmalıdır.
- Eyni məkan eyni tarixdə yalnız bir dəfə rezerv oluna bilər (409).
- Qiymət həmişə serverdə hesablanır (`məkan qiyməti × paket əmsalı × qonaq sayı`).
- Cədvəl strukturunu dəyişsəniz (model-ə yeni sütun), `sequelize.sync()` mövcud cədvəli dəyişmir.
  Development-də `server.js`-də `sequelize.sync({ alter: true })` yazıb bir dəfə işlədin.
- Canlı serverdə: `NODE_ENV=production` (cookie `secure` olur, HTTPS lazımdır), güclü `JWT_*` açarları,
  Nginx arxasındadırsa `TRUST_PROXY=true`.
- Frontend başqa serverdən (məs. Live Server) açılırsa: `public/index.html`-də `API_BASE_URL`-i
  `"http://localhost:3000"` edin və `.env`-də `CLIENT_URL`-ə frontend ünvanını yazın.


## 10. Ana səhifə əlaqə məlumatları

`.env`-də `INSTAGRAM_URL`, `CONTACT_PHONE`, `CONTACT_EMAIL` doldurun. Doldurulmayan əlaqə linki ana səhifənin footer-ində göstərilmir.

## 11. Admin məkan idarəetməsi

`ADMIN_EMAILS` siyahısındakı email ilə daxil olduqda naviqasiyada “Məkan idarəetməsi” görünür. Buradan məkan əlavə etmək, məlumatları dəyişmək və silmək/gizlətmək mümkündür. Məkanlar frontend-də statik deyil, MySQL-də saxlanılır.

## 12. Qonaqların fərdi yerləşdirilməsi və çap

Oturma planında RSVP ailə/qonaq qrupu başlığı altında adlar ayrıca göstərilir. Hər qonağı ayrıca seçib başqa masaya yerləşdirmək olar. Masa seçildikdə masa üzərində qonaq sayı görünür. “PDF / Çap siyahısı” düyməsi brauzerin çap pəncərəsini açır; oradan printer seçin və ya “Save as PDF” seçin.
