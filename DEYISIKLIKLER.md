# Yenilənmiş Celebrita versiyası

## Əlavə edilənlər
- Email + şifrə ilə qeydiyyat və giriş.
- Google OAuth ilə giriş və giriş bildiriş email-i.
- Şifrəni unutdum: email-ə 30 dəqiqəlik birdəfəlik reset linki.
- Qeydiyyat və giriş bildiriş email-ləri.
- Mövcud MySQL `users` cədvəlinə `passwordHash` sütununun avtomatik əlavə olunması.
- Admin panelində məkan əlavə etmək, dəyişmək və silmək/gizlətmək.
- Ana səhifənin footer hissəsində `.env`-dən Instagram, telefon və email linkləri.
- Qonaqları ailə/dəvətnamə qrupu altında ayrıca seçərək fərqli masalara yerləşdirmək.
- Masa üzrə qonaq sayı, ad siyahısı və brauzerdən çap / PDF saxlama.
- Tərcümə sorğularında uğursuz bir sorğunun digər mətnləri dayandırmaması üçün retry/fallback.

## `.env`-də doldurulmalı olanlar
- MySQL: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- Güclü JWT açarları: `JWT_SECRET`, `JWT_REFRESH_SECRET`
- Email: `EMAIL_USER`, `EMAIL_PASS` (Gmail App Password)
- Google giriş lazımdırsa: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
- Admin hesabı: `ADMIN_EMAILS`
- Əlaqə: `INSTAGRAM_URL`, `CONTACT_PHONE`, `CONTACT_EMAIL`

## İşə salma
```bash
npm install
# .env.example faylını .env adı ilə kopyalayın və yuxarıdakı məlumatları doldurun
npm run dev
```

Sayt `http://localhost:3000` ünvanında açılır. İlk giriş üçün `ADMIN_EMAILS`-də yazdığınız email ilə qeydiyyatdan keçin və ya daxil olun.

## PDF siyahısı
Oturma planında “PDF / Çap siyahısı” düyməsinə basın. Açılan çap pəncərəsində printer seçin və ya “Save as PDF” seçin.

## Qeydlər
- Email göndərilməsi üçün Gmail App Password lazımdır; adi Gmail şifrəsi işləməyəcək.
- Google OAuth üçün Google Cloud Console-da callback URL dəqiq uyğun olmalıdır.
- Paket quraşdırılması və MySQL inteqrasiya testi bu iş mühitində tamamlanmadı; lokalda `npm install` və MySQL ilə yoxlama tələb olunur.
- Mövcud RSVP qrup tipli masa təyinatları oxunmağa davam edir; yeni təyinatlar `RSVP_ID:QONAQ_INDEX` formatında fərdi saxlanılır.
