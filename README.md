# Azersun Performance Portal

Şirkət daxili performans idarəetmə sistemi (SAP SuccessFactors PM/GM modulunun sadələşdirilmiş, öz ehtiyaclarımıza uyğun versiyası). ~300 istifadəçi üçün nəzərdə tutulub.

## Stack

- **Next.js** (App Router, TypeScript, Tailwind) — frontend + backend bir yerdə
- **Supabase** — Postgres verilənlər bazası, autentifikasiya, Row Level Security

## Vəziyyət

- [x] Layihə skeleti (Next.js + Tailwind + Supabase client)
- [x] Verilənlər bazası sxemi (`supabase/migrations/0001_init.sql`)
- [x] Login/auth səhifəsi + qorunan marşrutlar (middleware)
- [x] Rol əsaslı naviqasiya (Employee / Manager / 2nd Manager / HRBP / Admin)
- [x] Performans forması: hədəflər (Self/Department/Sustainability), 4 pilləli qiymətləndirmə şkalası, şərhlər, imza
- [x] Hədəflərim (aggregasiya edilmiş görünüş)
- [x] Org Chart (rəhbərlik zənciri + birbaşa tabelik)
- [x] Şəxsi Kartım (profil)
- [x] İşçi Axtarışı
- [x] Admin: şablon yaratma, forma başlatma, rol idarəetməsi
- [ ] Supabase layihəsinin faktiki qoşulması (env dəyişənləri)
- [ ] İlkin istifadəçi məlumatlarının (300 nəfər) idxalı
- [ ] E-poçt bildirişləri
- [ ] Kompetensiya redaktəsi (admin tərəfindən)
- [ ] Hesabat/analitika paneli

## Verilənlər bazası strukturu

- `users` — işçilər, rol, manager zənciri (manager_id, second_manager_id, hrbp_id)
- `form_templates` — forma şablonları, bölmə çəkiləri (self/department/sustainability/competency)
- `performance_forms` — hər işçi üçün açılan konkret forma, status, tarixlər
- `objectives` — hədəflər (category, weight, metric, achievement score)
- `achievement_levels` — 4 pilləli qiymətləndirmə şkalası (1 Below Expectation → 4 Exceed Expectation)
- `competencies` — kompetensiya qiymətləndirməsi + şərhlər
- `form_comments` — Employee / 1st Manager / HRBP / 2nd Manager şərhləri
- `signatures` — imza və yekun qiymətləndirmə
- `form_route_history` — audit izi (kim, nə vaxt, hansı statusa keçirdi)

Bütün cədvəllərdə Row Level Security aktivdir: hər istifadəçi yalnız öz formasını, öz komandasının formasını (manager/2nd manager/HRBP kimi) və ya admin roluyla hər şeyi görə bilər.

## Lokal işə salma

```bash
npm install
cp .env.example .env.local   # Supabase məlumatlarını doldur
npm run dev
```

## Supabase quraşdırma

1. [supabase.com](https://supabase.com) — pulsuz layihə yarat
2. Project Settings → API bölməsindən URL və `anon key`-i `.env.local`-a köçür
3. SQL Editor-da `supabase/migrations/0001_init.sql` faylını işə sal
4. Authentication → Users bölməsindən ilk admin istifadəçini əl ilə yarat, sonra `users` cədvəlində eyni `id` ilə sətir əlavə et (`role = 'admin'`)

## Vercel-də deploy

Bu repo Vercel-ə qoşulduqda avtomatik build olunur. Environment Variables bölməsində `.env.example`-dəki 3 dəyişəni doldurmaq mütləqdir, əks halda build uğursuz olar.
