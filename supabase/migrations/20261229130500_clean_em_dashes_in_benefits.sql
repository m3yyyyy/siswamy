-- Clean em-dashes (U+2014) and middle dots (U+00B7) from live benefit and checklist copy.
-- Safe and idempotent: only updates fields that still contain those characters.

begin;

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'BKOKU Higher Education Aid (OKU Students)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Kewangan Orang Kurang Upaya (BKOKU)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Non-repayable federal financial assistance covering tuition fees and a monthly living allowance for Malaysian OKU students (JKM card holders) enrolled in full-time or part-time IPT programmes, regardless of household income.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan kewangan persekutuan tanpa bayar balik merangkumi yuran pengajian dan elaun sara hidup bulanan bagi pelajar OKU Malaysia (pemegang kad JKM) sepenuh atau separuh masa di IPT tanpa mengira had pendapatan keluarga.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check latest full-time vs part-time tuition cap and semester payout dates with your campus HEP unit; no duplicate federal full scholarship.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sahkan had yuran sepenuh/separuh masa dan tarikh bayaran terkini di unit HEP kampus; tiada tajaan penuh persekutuan berganda.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm active JKM OKU card registration and enrollment at an accredited IPTA, IPTS, Polytechnic or Community College.", "step_ms": "Pastikan pendaftaran kad OKU JKM aktif dan pengajian di IPTA, IPTS, Politeknik atau Kolej Komuniti diiktiraf."}, {"step_en": "Submit your application through your institution''s HEP/BKOKU coordinator and track via biasiswa.mohe.gov.my.", "step_ms": "Hantar permohonan melalui penyelaras HEP/BKOKU IPT dan semak status di biasiswa.mohe.gov.my."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 7, 8, 9], "notes_en": "Typically submitted through HEP at the start of each intake semester.", "notes_ms": "Lazimnya dihantar melalui HEP pada awal setiap semester kemasukan."}]'::jsonb else deadlines end
where slug = 'kpt-bkoku-allowance'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'KPM Form 6 & Bantuan Awal Persekolahan (BAP)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Awal Persekolahan (BAP) & Bantuan Tingkatan 6 KPM' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Annual school-start cash assistance (historically RM150) plus Biasiswa Kecil Persekutuan / Form 6 study aid pathways administered through Malaysian government schools.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan tunai awal sesi persekolahan (lazimnya RM150) serta laluan Biasiswa Kecil Persekutuan dan bantuan Tingkatan 6 di sekolah kerajaan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check KPM circulars for the latest annual BAP amount and Form 6 allowance criteria.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak pekeliling KPM bagi kadar BAP dan syarat elaun Tingkatan 6 terkini.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm active enrollment at a KPM government or government-aided secondary school / Form 6 centre.", "step_ms": "Pastikan pendaftaran aktif di sekolah menengah kerajaan atau pusat Tingkatan 6 KPM."}, {"step_en": "Receive disbursement instructions directly from your school class teacher or HEM coordinator.", "step_ms": "Terima arahan penyaluran terus daripada guru kelas atau penyelaras HEM sekolah."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2], "notes_en": "Typically disbursed at the start of the new school academic year.", "notes_ms": "Lazimnya diagihkan pada awal tahun akademik persekolahan."}]'::jsonb else deadlines end
where slug = 'kpm-form6-bap-aid'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Sumbangan Asas Rahmah (SARA) Essentials Credit' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Kredit Keperluan Asas Sumbangan Asas Rahmah (SARA)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Cashless MyKad essentials credit redeemable at participating grocery stores and campus supermarkets for eligible STR / eKasih households and qualifying adult citizens.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Kredit tanpa tunai melalui MyKad untuk pembelian barang keperluan asas di kedai runcit terpilih bagi isi rumah STR / eKasih dan warganegara dewasa yang layak.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Annual amounts and whether 18+ single adults qualify separately depend on the active Budget/MOF circular.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Jumlah tahunan dan kelayakan bujang 18+ bergantung kepada pekeliling Belanjawan/MOF semasa.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check individual or household eligibility via the official MyKasih or Budi MADANI / STR portals using your MyKad number.", "step_ms": "Semak kelayakan individu atau isi rumah melalui portal rasmi MyKasih atau STR menggunakan nombor MyKad."}, {"step_en": "Spend approved credits using your physical MyKad at participating supermarkets displaying the MyKasih label.", "step_ms": "Gunakan baki kredit menggunakan MyKad fizikal di pasar raya yang mengambil bahagian."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Credited on MOF/MyKasih schedules; check balance regularly before year-end expiry.", "notes_ms": "Dikreditkan mengikut jadual MOF/MyKasih; semak baki sebelum tamat tempoh akhir tahun."}]'::jsonb else deadlines end
where slug = 'sara-student-credit'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Hadiah Pengajian IPT Selangor (HPIPT RM1,000)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Hadiah Pengajian IPT Selangor (HPIPT RM1,000)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'One-off RM1,000 registration grant for Selangor-born or long-term resident students entering Year 1 of a recognized full-time Certificate, Diploma or Degree programme at local IPTA or IPTS.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Geran pendaftaran sekali bayar RM1,000 untuk anak negeri atau pemastautin tetap Selangor yang memasuki Tahun 1 pengajian Sijil, Diploma atau Ijazah sepenuh masa di IPTA/IPTS tempatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Strictly for Selangor home-state residents (studying in Selangor or elsewhere in Malaysia). Confirm current income ceiling (historically <=RM5,000) and batch dates on the portal.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terhad kepada anak/pemastautin Selangor sahaja. Sahkan had pendapatan semasa (lazimnya <=RM5,000) dan tarikh sesi di portal rasmi.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm Selangor birth or >=11-year residency and household income below the active HPIPT threshold.", "step_ms": "Sahkan kelahiran Selangor atau bermastautin >=11 tahun dan pendapatan isi rumah di bawah had HPIPT semasa."}, {"step_en": "Register and upload supporting documents on the official HPIPT Selangor portal during the open batch window.", "step_ms": "Daftar dan muat naik dokumen di portal rasmi HPIPT Selangor sepanjang tempoh permohonan dibuka."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 8, 9, 10], "notes_en": "Opens in scheduled batches each year; verify active window at hpipt.selangor.gov.my.", "notes_ms": "Dibuka mengikut sesi tahunan; semak tarikh semasa di hpipt.selangor.gov.my."}]'::jsonb else deadlines end
where slug = 'selangor-hpipt-1000'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MAIK Kelantan IPT Study Aid (Bantuan IPT Zakat)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Pengajian IPT MAIK Kelantan' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Zakat-funded higher education aid for Kelantan Muslim students studying full-time in recognized local IPTA, IPTS, Polytechnics or overseas institutions (available to Year 1 and continuing students based on Had Kifayah review).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan zakat pendidikan tinggi untuk pelajar Islam Kelantan yang mengikuti pengajian sepenuh masa di IPTA, IPTS, Politeknik atau luar negara (layak untuk Tahun 1 dan pelajar semasa mengikut Had Kifayah).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Muslim Kelantan home-state students only; exact payout amount varies by study level, local vs overseas track and Had Kifayah assessment.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Untuk pelajar Islam bermastautin Kelantan sahaja; kadar bantuan bergantung kepada peringkat pengajian dan penilaian Had Kifayah.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Ensure your Kelantan residency/parental eligibility meets MAIK guidelines.", "step_ms": "Pastikan kelayakan mastautin/asal Kelantan memenuhi garis panduan MAIK."}, {"step_en": "Apply online through the MAIK e-Agihan / pendidikan portal and upload stamped offer/enrollment verification.", "step_ms": "Mohon secara dalam talian melalui portal e-Agihan / pendidikan MAIK bersama surat pengesahan tawaran atau pelajar."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Check e-maik.my for current intake processing schedules and required stamp approvals.", "notes_ms": "Semak e-maik.my untuk jadual pemprosesan dan pengesahan dokumen semasa."}]'::jsonb else deadlines end
where slug = 'kelantan-maik-ipt-zakat'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'BUDI Sabah One-Off IPT Registration Aid' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Tunai Pendaftaran IPT Sabah (BUDI)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'One-off Sabah state cash grant for first-time Malaysian Sabah entrants into Foundation/Matriculation/Diploma (~RM1,500) or Bachelor''s Degree (~RM2,000) programmes at local public or private institutions.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan tunai sekali bayar Kerajaan Negeri Sabah bagi kemasukan pertama anak Sabah ke Asasi/Matrikulasi/Diploma (~RM1,500) atau Ijazah Sarjana Muda (~RM2,000) di IPT tempatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 BUDI batch closed on 19 December 2026. Monitor budi.sabah.gov.my for the 2027 intake reopening date and updated income ceiling.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sesi BUDI 2026 ditutup pada 19 Disember 2026. Pantau budi.sabah.gov.my untuk tarikh pembukaan semula sesi 2027.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm Sabah origin/parental IC code and household income eligibility on the BUDI portal.", "step_ms": "Sahkan asal Sabah/kod MyKad ibu bapa dan syarat pendapatan isi rumah di portal BUDI."}, {"step_en": "Create an account and upload documents at budi.sabah.gov.my before the annual batch closing date.", "step_ms": "Daftar akaun dan muat naik dokumen di budi.sabah.gov.my sebelum tarikh tutup sesi tahunan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": "2026-12-19", "relative_days_limit": null, "typical_months": [3, 4, 5, 6, 7, 8, 9, 10, 11, 12], "notes_en": "2026 batch closed 19 December 2026; check portal for 2027 opening.", "notes_ms": "Sesi 2026 ditutup pada 19 Disember 2026; semak portal bagi pembukaan 2027."}]'::jsonb else deadlines end
where slug = 'sabah-budi-ipt-grant'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Sarawak IPT Registration Aid & Loan-Scholarship' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Pendaftaran IPT & Biasiswa Yayasan Sarawak' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'State education foundation support for Sarawak-born students (MyKad ''K'' status) including IPT registration aid, laptop vouchers and study financing across local and overseas institutions.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Sokongan yayasan pendidikan negeri bagi pelajar Sarawak (status ''K'' MyKad) termasuk bantuan pendaftaran IPT, baucar peranti dan pembiayaan pengajian dalam atau luar negara.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check Yayasan Sarawak notices for current-year Free Tertiary Education scheme rollouts and S Pay Global disbursement rules.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak pengumuman Yayasan Sarawak bagi skim pendidikan tinggi percuma terkini dan kaedah bayaran S Pay Global.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register or log in via SarawakID on the Yayasan Sarawak portal.", "step_ms": "Daftar atau log masuk menggunakan SarawakID di portal Yayasan Sarawak."}, {"step_en": "Submit your IPT offer letter and Sarawak residency proofs before the intake cutoff.", "step_ms": "Hantar surat tawaran IPT dan bukti mastautin Sarawak sebelum tarikh tutup sesi."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Sub-schemes open throughout the year; verify current intake windows on yayasansarawak.org.my.", "notes_ms": "Skim berbeza dibuka sepanjang tahun; semak tarikh semasa di yayasansarawak.org.my."}]'::jsonb else deadlines end
where slug = 'sarawak-yss-ipt-grant'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'YPJ Skim Bantuan Pendaftaran IPT (Johor)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Skim Bantuan Pendaftaran IPT Yayasan Pelajaran Johor (YPJ)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'One-off initial registration grant for Johorean students entering recognized full-time Certificate, Diploma or Degree studies at local IPTA/IPTS/Polytechnics.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan pendaftaran sekali bayar bagi anak Johor yang memasuki pengajian Sijil, Diploma atau Ijazah sepenuh masa di IPTA/IPTS/Politeknik.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check ypj.gov.my for exact payout tiers, income limits and separate loan/scholarship tracks.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak ypj.gov.my bagi kadar bantuan, had pendapatan, serta laluan pinjaman/biasiswa berasingan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Verify Johor birth or continuous residency requirement on portal.ypj.gov.my.", "step_ms": "Sahkan syarat kelahiran atau mastautin Johor di portal.ypj.gov.my."}, {"step_en": "Submit your online application and required certified copies during the active intake window.", "step_ms": "Hantar permohonan dalam talian dan salinan dokumen disahkan semasa tempoh permohonan dibuka."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 7, 8, 9, 10], "notes_en": "Check YPJ portal announcements for batch opening and closing dates.", "notes_ms": "Semak pengumuman portal YPJ bagi tarikh buka dan tutup sesi."}]'::jsonb else deadlines end
where slug = 'johor-ypj-ipt-grant'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Kedah BAKIPT State IPT Registration Grant (i-BAKIPT)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Awal Kemasukan IPT Negeri Kedah (i-BAKIPT)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'One-off RM300 state registration aid for Kedah students entering Year 1 of approved full-time public/private higher education institutions, separate from LZNK Zakat assistance.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan pendaftaran IPT sekali bayar RM300 bagi pelajar Kedah yang memasuki Tahun 1 di IPT awam/swasta diiktiraf, berasingan daripada bantuan zakat LZNK.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Verify active batch cutoff and whether the eservices.kedah.gov.my/ibakipt portal redirects or requires state SSO login. Separate from LZNK''s Agihan Awal IPT.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sahkan tarikh tutup sesi semasa di eservices.kedah.gov.my/ibakipt. Berasingan daripada Agihan Awal IPT LZNK.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm Kedah birth/residency and active SPPNK intake criteria at sppnk.kedah.gov.my/ibakipt/.", "step_ms": "Sahkan kelahiran/mastautin Kedah dan syarat sesi semasa di sppnk.kedah.gov.my/ibakipt/."}, {"step_en": "Submit the online application through eservices.kedah.gov.my/ibakipt with your offer letter and bank proof.", "step_ms": "Hantar permohonan dalam talian di eservices.kedah.gov.my/ibakipt bersama surat tawaran dan penyata bank."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 8, 9, 10], "notes_en": "Opens in state-announced batches via SPPNK Kedah.", "notes_ms": "Dibuka mengikut sesi pengumuman SPPNK Kedah."}]'::jsonb else deadlines end
where slug = 'kedah-bakipt-sppnk'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Penang iBITA IPT Registration Assistance' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Pendaftaran IPT Pulau Pinang (iBITA)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'State cash aid (typically RM800–RM1,000 depending on Peninsula vs East Malaysia campus) for Penang residents registered as voters/residents entering Year 1 at local IPTs. Separate from Zakat MAINPP.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan tunai negeri (lazimnya RM800–RM1,000 mengikut lokasi kampus Semenanjung atau Sabah/Sarawak) bagi anak/penduduk Pulau Pinang yang memasuki Tahun 1 di IPT tempatan. Berasingan daripada Zakat MAINPP.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check ibita.penang.gov.my for exact payout tiers and active intake dates. Open to all races/religions meeting Penang criteria.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak ibita.penang.gov.my bagi kadar bayaran terkini dan tarikh permohonan. Terbuka kepada semua kaum/agama yang layak.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check active eligibility and household income limits on ibita.penang.gov.my.", "step_ms": "Semak kelayakan dan had pendapatan isi rumah di ibita.penang.gov.my."}, {"step_en": "Submit your online form with offer letter and parent voter/residence verification during the intake window.", "step_ms": "Hantar borang dalam talian bersama surat tawaran dan pengesahan pemastautin semasa tempoh permohonan dibuka."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [2, 3, 8, 9, 10], "notes_en": "Check iBITA portal for periodic intake windows.", "notes_ms": "Semak portal iBITA bagi tempoh permohonan berkala."}]'::jsonb else deadlines end
where slug = 'penang-ibita-ipt-grant'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Perak IPT Initial Assistance (Bantuan Awal IPT)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Awal IPT Yayasan Perak' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'One-off state grant (~RM500–RM1,000 by study level) for Perak-born students entering Year 1 of full-time Certificate, Diploma or Degree studies.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan awal sekali bayar (~RM500–RM1,000 mengikut peringkat) bagi anak Perak yang memasuki Tahun 1 pengajian Sijil, Diploma atau Ijazah sepenuh masa.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check Yayasan Perak for current income ceilings and separate Perak Zakat (MAIPk) education aid options.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak Yayasan Perak bagi had pendapatan semasa serta bantuan zakat pendidikan MAIPk berasingan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm Perak birth/residency criteria on yayasanperak.gov.my.", "step_ms": "Sahkan syarat kelahiran/mastautin Perak di yayasanperak.gov.my."}, {"step_en": "Apply online within the post-registration deadline with required certified documents.", "step_ms": "Mohon secara dalam talian dalam tempoh selepas pendaftaran bersama dokumen sokongan disahkan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "POST_REGISTRATION", "open_date": null, "close_date": null, "relative_days_limit": 90, "typical_months": [], "notes_en": "Typically requires submission within a few months of registration; confirm on yayasanperak.gov.my.", "notes_ms": "Lazimnya perlu dihantar dalam beberapa bulan selepas mendaftar; sahkan di yayasanperak.gov.my."}]'::jsonb else deadlines end
where slug = 'perak-yayasan-perak-ipt'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Pahang Bantuan Awal IPT & Study Aid' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Awal IPT & Biasiswa Yayasan Pahang' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'State education grants and loans for Pahang-born or long-term resident students entering Malaysian higher education institutions.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Geran dan pinjaman pendidikan negeri bagi anak jati atau pemastautin tetap Pahang yang melanjutkan pengajian ke IPT tempatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Confirm latest Bantuan Awal / Biasiswa Pahang rules and MUIP Zakat compatibility on the portal.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sahkan syarat Bantuan Awal / Biasiswa Pahang terkini serta keselarasan bantuan Zakat MUIP.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check eligibility for Pahang origin/residency on yp.org.my.", "step_ms": "Semak syarat kelayakan anak/pemastautin Pahang di yp.org.my."}, {"step_en": "Submit your online application during the open batch cycle.", "step_ms": "Hantar permohonan dalam talian semasa tempoh sesi dibuka."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 8, 9, 10], "notes_en": "Check yp.org.my for scheduled batch openings.", "notes_ms": "Semak yp.org.my bagi jadual pembukaan sesi."}]'::jsonb else deadlines end
where slug = 'pahang-yayasan-pahang-ipt'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Terengganu Bantuan Persediaan IPT' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Persediaan IPT Yayasan Terengganu' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'State preparation grant for eligible Terengganu students entering local or overseas IPTs (Foundation, Diploma or Degree), separate from MAIDAM Zakat aid.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan persediaan negeri bagi pelajar Terengganu yang memasuki IPT dalam atau luar negara (Asasi, Diploma atau Ijazah), berasingan daripada zakat MAIDAM.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check yt.gov.my for active payout rates and income criteria. Separate from MAIDAM''s Bantuan Awal IPT.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak yt.gov.my bagi kadar semasa dan syarat pendapatan. Berasingan daripada Bantuan Awal IPT MAIDAM.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Verify Terengganu voter/residency status via yt.gov.my.", "step_ms": "Sahkan status pengundi/mastautin Terengganu di yt.gov.my."}, {"step_en": "Submit your online application with certified documents before registration or batch cutoff.", "step_ms": "Hantar permohonan dalam talian bersama dokumen disahkan sebelum tarikh tutup sesi."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 7, 8, 9], "notes_en": "Check yt.gov.my announcements for active intake dates.", "notes_ms": "Semak pengumuman yt.gov.my bagi tarikh permohonan semasa."}]'::jsonb else deadlines end
where slug = 'terengganu-yt-ipt-grant'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Negeri Sembilan IPT Registration Grant & Loan' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Sara Hidup & Pendaftaran IPT Yayasan Negeri Sembilan' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'State aid for Negeri Sembilan students including one-off IPT entry grants, student living allowance schemes and study loans.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan negeri bagi anak Negeri Sembilan termasuk geran kemasukan IPT sekali bayar, bantuan sara hidup dan pinjaman pelajaran.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Verify active schemes, income caps and whether living allowance applies separately from initial grants.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sahkan skim aktif, had pendapatan, serta bantuan sara hidup yang ditawarkan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm Negeri Sembilan residency/origin requirements on yns.gov.my.", "step_ms": "Sahkan syarat asal/mastautin Negeri Sembilan di yns.gov.my."}, {"step_en": "Complete online registration and document upload through the YNS portal.", "step_ms": "Lengkapkan pendaftaran dalam talian dan muat naik dokumen di portal YNS."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Check yns.gov.my for active monthly/semester cutoffs.", "notes_ms": "Semak yns.gov.my bagi tarikh tutup bulanan atau semester semasa."}]'::jsonb else deadlines end
where slug = 'ns-yns-ipt-grant'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'TAPEM Melaka IPT Entry Aid (Bantuan IPT)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Kemasukan IPT TAPEM Melaka' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'One-off state grant (~RM300–RM600 depending on study level) and state education loan pathways for Melaka-born students entering recognized IPTs.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan sekali bayar (~RM300–RM600 mengikut peringkat) dan laluan pinjaman pendidikan negeri bagi anak Melaka yang memasuki IPT diiktiraf.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check TAPEM for current grant values and separate Zakat Melaka IPT schemes.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak TAPEM bagi kadar semasa serta skim zakat IPT Zakat Melaka berasingan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Verify Melaka birth/residency requirements at tapem.melaka.gov.my.", "step_ms": "Sahkan syarat kelahiran/mastautin Melaka di tapem.melaka.gov.my."}, {"step_en": "Apply online within the advertised post-registration period.", "step_ms": "Mohon dalam talian dalam tempoh selepas pendaftaran yang diiklankan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 8, 9, 10], "notes_en": "Check tapem.melaka.gov.my for active intake dates.", "notes_ms": "Semak tapem.melaka.gov.my bagi tarikh sesi semasa."}]'::jsonb else deadlines end
where slug = 'melaka-tapem-ipt-grant'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MAIPs Perlis IPT Zakat Aid (Bantuan Pengajian Tinggi)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Pengajian Tinggi Zakat MAIPs Perlis' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Zakat-funded higher education assistance for eligible Perlis Muslim students entering local or overseas IPTs.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan zakat pengajian tinggi bagi pelajar Islam Perlis yang layak melanjutkan pengajian di IPT dalam atau luar negara.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Muslim Perlis residents only; exact amounts depend on level and Had Kifayah review.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Untuk penduduk Islam Perlis sahaja; kadar bergantung kepada peringkat pengajian dan penilaian Had Kifayah.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Review Perlis residency and Had Kifayah criteria on maips.gov.my.", "step_ms": "Semak syarat mastautin Perlis dan Had Kifayah di maips.gov.my."}, {"step_en": "Submit your IPT application online or via the district/amil channel with stamped supporting docs.", "step_ms": "Hantar permohonan IPT dalam talian atau melalui saluran amil/daerah bersama dokumen sokongan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Check maips.gov.my for current semester submission windows.", "notes_ms": "Semak maips.gov.my bagi tempoh permohonan semester semasa."}]'::jsonb else deadlines end
where slug = 'perlis-maips-ipt-zakat'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Wilayah Persekutuan Education Aid (KL / Putrajaya / Labuan)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Pendidikan Yayasan Wilayah Persekutuan (KL / Putrajaya / Labuan)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Non-Zakat state-equivalent IPT registration grants and student scholarships for residents of Kuala Lumpur, Putrajaya and Labuan (separate from MAIWP Zakat aid).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan pendidikan dan geran pendaftaran IPT bagi pemastautin Kuala Lumpur, Putrajaya dan Labuan (berasingan daripada zakat MAIWP).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Open to all races/religions residing in WP; verify active domain and batch schedules on yayasanwp.org/pendidikan.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terbuka kepada semua kaum/agama bermastautin di WP; sahkan jadual sesi terkini di yayasanwp.org/pendidikan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Review active education programmes and residency requirements at yayasanwp.org/pendidikan.", "step_ms": "Semak program pendidikan aktif dan syarat mastautin di yayasanwp.org/pendidikan."}, {"step_en": "Submit your online application during open batches with proof of WP residence.", "step_ms": "Hantar permohonan dalam talian semasa sesi dibuka bersama bukti pemastautin Wilayah Persekutuan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 8, 9, 10], "notes_en": "Check yayasanwp.org/pendidikan for active batch windows.", "notes_ms": "Semak yayasanwp.org/pendidikan bagi tarikh pembukaan sesi."}]'::jsonb else deadlines end
where slug = 'wp-ywp-maiwp-ipt-aid'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'PTPTN Study Loan, RM1,500 WPP & First-Class Honours Waiver' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pinjaman PTPTN, WPP RM1,500 & Pengecualian Kelas Pertama' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Federal education financing covering IPTA/IPTS tuition and living costs (1% Ujrah fee), RM1,500 advance WPP grant-loan for eligible STR students and loan repayment exemption pathways for qualifying First-Class Honours graduates.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pembiayaan pendidikan persekutuan untuk IPTA/IPTS (ujrah 1%), Wang Pendahuluan Pinjaman (WPP) RM1,500 bagi pelajar STR layak, serta laluan pengecualian bayaran balik bagi graduan Kelas Pertama.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check PTPTN''s latest Budget/policy announcements regarding First-Class Honours waiver eligibility (e.g., B40/M40 or IPTA rules) before assuming automatic waiver.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak pengumuman polisi terkini PTPTN berkaitan syarat pengecualian Kelas Pertama sebelum membuat andaian pengecualian automatik.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Open an SSPN account (mandatory) and apply online via the myPTPTN app before your institution''s cutoff.", "step_ms": "Buka akaun SSPN (wajib) dan mohon melalui aplikasi myPTPTN sebelum tarikh tutup IPT."}, {"step_en": "Accept any RM1,500 WPP warrant via Bank Islam if notified prior to registration.", "step_ms": "Tebus waran WPP RM1,500 melalui Bank Islam sekiranya ditawarkan sebelum pendaftaran."}, {"step_en": "Upon graduating with First-Class Honours, check the latest income-group/IPTA waiver policy and apply via myPTPTN within 12 months.", "step_ms": "Selepas bergraduat Kelas Pertama, semak polisi pengecualian terkini dan mohon melalui myPTPTN dalam tempoh 12 bulan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 7, 8, 9, 10], "notes_en": "Deadlines follow two PTPTN monthly groups per university intake.", "notes_ms": "Tarikh tutup mengikut dua kumpulan bulanan PTPTN bagi setiap ambilan universiti."}]'::jsonb else deadlines end
where slug = 'ptptn-wpp-first-class'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'LHDN Self-Education Tax Relief & KWSP Akaun Sejahtera' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pelepasan Cukai Pendidikan LHDN & Pengeluaran KWSP Akaun Sejahtera' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Working students can claim LHDN self-education income tax relief (historically up to RM7,000/year for qualifying degrees/masters/PhD/upskilling) and apply to withdraw tuition funds from KWSP Akaun Sejahtera (Account 2).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pelajar yang bekerja boleh menuntut pelepasan cukai pendidikan sendiri LHDN (lazimnya sehingga RM7,000/tahun) serta mengeluarkan simpanan KWSP Akaun Sejahtera (Akaun 2) bagi yuran pengajian.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Verify active annual LHDN relief cap (and upskilling sub-limit) on hasil.gov.my for the relevant Year of Assessment; undergraduate degrees generally qualify in approved fields or post-degree studies per LHDN rules.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sahkan had pelepasan tahunan LHDN terkini di hasil.gov.my bagi Tahun Taksiran berkaitan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Keep official university tuition invoices and payment receipts under your own name for annual LHDN e-Filing.", "step_ms": "Simpan invois yuran dan resit bayaran rasmi atas nama sendiri untuk e-Filing LHDN tahunan."}, {"step_en": "Log in to KWSP i-Akaun to apply for Education Withdrawal (Akaun Sejahtera) using your enrollment confirmation and fee invoice.", "step_ms": "Log masuk ke i-Akaun KWSP untuk memohon Pengeluaran Pendidikan (Akaun Sejahtera) dengan surat pengesahan pelajar dan invois yuran."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "KWSP withdrawal is year-round; LHDN tax filing runs annually each spring.", "notes_ms": "Pengeluaran KWSP dibuka sepanjang tahun; e-Filing LHDN dibuka setiap awal tahun."}]'::jsonb else deadlines end
where slug = 'lhdn-kwsp-working-student-relief'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Pakej Rahmah Siswa / Prepaid Student Data Plans' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pakej Rahmah Siswa & Pelan Data Prabayar Pelajar' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Discounted 4G/5G prepaid data packs and starter bundles offered by participating Malaysian telcos (CelcomDigi, Maxis/Hotlink, U Mobile, Unifi Mobile, Yes) for tertiary students and youths.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pelan data prabayar 4G/5G diskaun serta pek permulaan yang ditawarkan oleh syarikat telekomunikasi Malaysia untuk pelajar IPT dan belia.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Exact GB quotas, validity days and FUP speed caps change frequently across telcos. Confirm inside your telco app before topping up.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Kuota GB, tempoh sah dan had kelajuan FUP berubah mengikut telco. Sahkan dalam aplikasi sebelum melanggan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check participating plans on your telco app (Hotlink, CelcomDigi, U Mobile, Unifi, Yes) or MCMC/KKD notices.", "step_ms": "Semak pelan terlibat di aplikasi telco masing-masing atau pengumuman rasmi MCMC/KKD."}, {"step_en": "Verify active student status or age eligibility using your MyKad and Student Card / .edu.my email.", "step_ms": "Sahkan status pelajar atau umur menggunakan MyKad dan kad pelajar / e-mel .edu.my."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Available continuously through participating Malaysian telcos.", "notes_ms": "Tersedia sepanjang tahun melalui syarikat telekomunikasi terpilih."}]'::jsonb else deadlines end
where slug = 'pakej-rahmah-siswa-data'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MyRapid Student Concession Card (Rapid Pelajar, 50% Off)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Kad Konsesi Pelajar MyRapid (Rapid Pelajar, Diskaun 50%)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '50% fare discount on Rapid KL LRT, MRT, Monorail, BRT and Rapid KL buses (plus participating Rapid Penang/Kuantan services) for full-time Malaysian students aged 18+ or school students.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Diskaun tambang 50% untuk LRT, MRT, Monorel, BRT dan bas Rapid KL (serta perkhidmatan Rapid Penang/Kuantan terlibat) bagi pelajar sepenuh masa Malaysia.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Applies to students studying inside Rapid KL / Klang Valley coverage (or Rapid Penang / Kuantan areas). Renewal is required periodically with a fresh confirmation letter.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terpakai bagi pelajar di kawasan liputan Rapid KL / Lembah Klang (atau Rapid Penang / Kuantan). Pembaharuan berkala diperlukan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Prepare a digital passport photo, MyKad and official student confirmation letter (signed within the last 30 days).", "step_ms": "Sediakan gambar pasport digital, MyKad dan surat pengesahan pelajar rasmi (bertarikh dalam tempoh 30 hari)."}, {"step_en": "Apply online via myrapid.com.my concession portal and collect/activate your card at the designated hub (e.g., Pasar Seni / selected stations).", "step_ms": "Mohon secara dalam talian melalui portal konsesi myrapid.com.my dan ambil/aktifkan kad di kaunter terpilih."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round; apply at the start of semester before commuting daily.", "notes_ms": "Dibuka sepanjang tahun; mohon awal semester sebelum mula berulang-alik."}]'::jsonb else deadlines end
where slug = 'rapid-pelajar-klang-valley'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'FLYsiswa Digital Flight Voucher (RM400)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Baucar Penerbangan Digital FLYsiswa (RM400)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Digital flight subsidy voucher (historically RM300–RM400) for eligible public university, polytechnic, community college, matriculation and IPG students travelling by air between Peninsular Malaysia and Sabah, Sarawak or Labuan.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Baucar subsidi tiket penerbangan digital (lazimnya RM300–RM400) bagi pelajar UA, Politeknik, Kolej Komuniti, Matrikulasi dan IPG yang berulang-alik antara Semenanjung Malaysia dengan Sabah, Sarawak atau Labuan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Requires inter-region travel between Peninsular Malaysia and East Malaysia/Labuan. 2026 FLYsiswa voucher redemption closes on 31 December 2026.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terhad kepada perjalanan antara Semenanjung dengan Sabah/Sarawak/Labuan. Penebusan baucar 2026 ditutup pada 31 Disember 2026.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check eligibility on subsidikenderaan / FLYsiswa portal (subsidiudara.mot.gov.my) using your MyKad number.", "step_ms": "Semak kelayakan di portal FLYsiswa (subsidiudara.mot.gov.my) menggunakan nombor MyKad."}, {"step_en": "Claim the digital voucher through your preferred airline (Malaysia Airlines, AirAsia, Batik Air, Firefly, MASwings) and redeem before year-end cutoff.", "step_ms": "Tuntut baucar digital melalui syarikat penerbangan pilihan dan tebus sebelum tarikh tutup akhir tahun."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "FIXED_DATE", "open_date": "2026-01-01", "close_date": "2026-12-31", "relative_days_limit": null, "typical_months": [], "notes_en": "2026 redemption deadline closes 31 December 2026.", "notes_ms": "Tarikh akhir penebusan baucar 2026 ialah 31 Disember 2026."}]'::jsonb else deadlines end
where slug = 'flysiswa-madani-flight-voucher'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'BAS.MY Concession Card (Free / Subsidised Stage Buses)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Kad Konsesi BAS.MY (Bas Henti-Henti Percuma / Subsidi)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free or heavily subsidised stage-bus rides across participating BAS.MY state-capital networks (rebranded from myBAS) for eligible students, OKU and senior citizens.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Tambang bas henti-henti percuma atau bersubsidi di rangkaian ibu negeri BAS.MY (jenama baharu myBAS) bagi pelajar, OKU dan warga emas yang layak.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Availability and annual registration fee depend on each city''s BAS.MY operator rollout.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Liputan laluan dan caj pendaftaran tahunan bergantung kepada pengendali BAS.MY bandar tersebut.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check whether your campus town operates a BAS.MY route network via apad.gov.my.", "step_ms": "Semak sama ada bandar kampus mempunyai rangkaian BAS.MY melalui apad.gov.my."}, {"step_en": "Register at the local BAS.MY terminal counter or operator site with your MyKad and Student Card.", "step_ms": "Daftar di kaunter terminal BAS.MY atau laman pengendali tempatan dengan MyKad dan kad pelajar."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Issued year-round at participating city bus hubs.", "notes_ms": "Dikeluarkan sepanjang tahun di hab bas negeri terlibat."}]'::jsonb else deadlines end
where slug = 'bas-my-concession-pass'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'GitHub Student Developer Pack (Cloud, Copilot & Tools)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'GitHub Student Developer Pack (Awan, Copilot & Perisian)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free developer bundle featuring GitHub Pro, GitHub Copilot Student access, cloud starter credits (including Azure for Students without credit card), free domain names and JetBrains/design tools.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pakej pembangun percuma merangkumi GitHub Pro, akses Copilot Student, kredit awan (termasuk Azure for Students tanpa kad kredit), nama domain percuma dan perisian JetBrains.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Partner offers rotate periodically; Azure for Students credits require separate Microsoft email verification and typically renew yearly while enrolled.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Tawaran rakan kongsi berubah secara berkala; kredit Azure for Students memerlukan pengesahan Microsoft berasingan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit education.github.com/pack and sign in with your personal GitHub account.", "step_ms": "Layari education.github.com/pack dan log masuk dengan akaun GitHub peribadi."}, {"step_en": "Verify active student status using your .edu.my email address or a clear photo of your dated student card / enrollment letter.", "step_ms": "Sahkan status pelajar aktif dengan e-mel .edu.my atau gambar kad pelajar bertarikh."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round; re-verify student status every 2 years if still enrolled.", "notes_ms": "Dibuka sepanjang tahun; sahkan semula setiap 2 tahun jika masih belajar."}]'::jsonb else deadlines end
where slug = 'github-student-developer-pack'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Education Hardware Pricing (Apple, Samsung & Lenovo MY)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Harga Pendidikan Peranti (Apple, Samsung & Lenovo Malaysia)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Year-round student discounts (~5%–20% depending on model and seasonal Back-to-School promos) on MacBooks, iPads, Galaxy tablets/laptops and ThinkPad/LOQ notebooks verified via UNiDAYS or .edu.my email.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Diskaun pelajar sepanjang tahun (~5%–20% mengikut model dan promosi musim kembali ke kampus) untuk MacBook, iPad, tablet Galaxy dan komputer riba melalui UNiDAYS atau e-mel .edu.my.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Annual unit purchase limits apply; Back-to-School free accessory bundles usually run mid-year.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Had pembelian unit tahunan dikenakan; promosi aksesori percuma lazimnya berlangsung pertengahan tahun.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit the official Malaysia Education Store pages for Apple, Samsung or Lenovo and click Student Verification.", "step_ms": "Layari halaman Kedai Pendidikan rasmi Malaysia untuk Apple, Samsung atau Lenovo."}, {"step_en": "Verify via UNiDAYS or your .edu.my email before checkout (keep proof ready for spot audits).", "step_ms": "Sahkan melalui UNiDAYS atau e-mel .edu.my sebelum membuat pembayaran."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Year-round base discounts; biggest freebie promos typically appear June–September.", "notes_ms": "Diskaun asas sepanjang tahun; promosi tambahan lazimnya pada Jun–September."}]'::jsonb else deadlines end
where slug = 'edu-hardware-discounts-my'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Kad MySiswa (Campus Debit Card) & Group Takaful' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Kad MySiswa (Kad Debit Kampus) & Takaful Berkelompok' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Hybrid public-university matric card and RHB MySiswa debit card granting student discounts plus standard semester-fee Group Takaful coverage bundled by Malaysian public universities.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Kad matrik universiti awam dan kad debit RHB MySiswa yang memberi diskaun pelajar serta peringatan perlindungan Takaful Berkelompok dalam yuran semester UA.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check individual IPTA coverage caps and claim deadlines for Group Takaful (accidents/bereavement).' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak had perlindungan dan tempoh tuntutan Takaful Berkelompok di UA masing-masing.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Receive and activate your RHB MySiswa card through your IPTA orientation / RHB mobile banking app.", "step_ms": "Terima dan aktifkan kad RHB MySiswa semasa orientasi UA / aplikasi perbankan RHB."}, {"step_en": "Confirm your semester Group Takaful certificate details with your university''s Bursary / HEP office in case of emergencies.", "step_ms": "Simpan maklumat sijil Takaful Berkelompok yuran semester bersama pejabat Bendahari / HEP universiti."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Issued automatically upon registration at participating public universities.", "notes_ms": "Dikeluarkan semasa pendaftaran di Universiti Awam terlibat."}]'::jsonb else deadlines end
where slug = 'rhb-mysiswa-debit-card'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Foodbank Siswa, Menu Rahmah & Tabung Kebajikan Pelajar' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Foodbank Siswa, Menu Rahmah & Tabung Kebajikan Pelajar' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free campus dry-food pantry support, RM5 balanced Menu Rahmah meals at participating canteens/outlets and emergency university welfare funds for sudden family hardship.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bekalan makanan kering percuma Foodbank Siswa, hidangan seimbang Menu Rahmah RM5 dan Tabung Kebajikan Pelajar untuk kecemasan keluarga.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Campus pantry distributions run on weekly or semester stock cycles. Check your university HEP announcements.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Agihan pantri kampus mengikut stok mingguan atau semester. Rujuk makluman HEP universiti.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Locate participating Menu Rahmah eateries on KPDN''s portal or visit your campus Student Affairs (HEP) Foodbank Siswa pantry.", "step_ms": "Cari premis Menu Rahmah di portal KPDN atau kunjungi pantri Foodbank Siswa HEP kampus."}, {"step_en": "Apply directly to your university''s Tabung Kebajikan Pelajar if facing urgent medical, bereavement or disaster expenses.", "step_ms": "Mohon terus ke Tabung Kebajikan Pelajar universiti jika menghadapi kecemasan perubatan atau bencana."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Accessible continuously via participating outlets and university HEP offices.", "notes_ms": "Boleh diakses sepanjang tahun melalui premis terlibat dan pejabat HEP."}]'::jsonb else deadlines end
where slug = 'foodbank-siswa-menu-rahmah'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'KKM RM1 Outpatient Clinic & RM2 Dental Care' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Klinik Kesihatan KKM RM1 & Pergigian RM2' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Heavily subsidised primary healthcare (RM1 outpatient registration, RM2 dental scaling/filling) for Malaysian citizens booked easily through the MySejahtera app.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Rawatan kesihatan awam bersubsidi (RM1 pesakit luar, RM2 pergigian) bagi warganegara Malaysia melalui tempahan janji temu aplikasi MySejahtera.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Standard RM1/RM2 fees apply to Malaysian citizens; specialist referrals or non-standard procedures may carry higher nominal charges.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Kadar RM1/RM2 terpakai kepada warganegara Malaysia; rujukan pakar mungkin mempunyai caj tambahan kecil.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Open the MySejahtera app and tap Appointments to pick your nearest Klinik Kesihatan or Klinik Pergigian.", "step_ms": "Buka aplikasi MySejahtera dan pilih Janji Temu di Klinik Kesihatan atau Pergigian berhampiran."}, {"step_en": "Bring your physical MyKad for registration (university students may also carry campus medical/takaful letters).", "step_ms": "Bawa MyKad fizikal semasa pendaftaran."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Year-round healthcare access; book non-urgent dental slots early.", "notes_ms": "Akses sepanjang tahun; tempah slot pergigian bukan kecemasan lebih awal."}]'::jsonb else deadlines end
where slug = 'kkm-rm1-clinic-dental'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Talian HEAL 15555 (Mental Health) & NSRC 997 (Scam Help)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Talian HEAL 15555 (Kesihatan Mental) & NSRC 997 (Anti-Scam)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free national crisis resources: call Talian HEAL 15555 (daily, 8am–12am) for confidential mental health counseling and dial NSRC 997 (within 24 hours) if hit by an online banking or job/loan scam.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Talian bantuan kebangsaan percuma: hubungi Talian HEAL 15555 (harian, 8 pagi–12 tengah malam) untuk sokongan kesihatan mental dan dail NSRC 997 (dalam 24 jam) bagi kes penipuan dalam talian.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Save 15555 and 997 in your contacts and access the SiswaMY /offline card anytime without mobile data. For life-threatening emergencies, call 999.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Simpan 15555 dan 997 dalam kenalan atau buka kad /offline SiswaMY tanpa data internet. Kecemasan nyawa: dail 999.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Dial 15555 directly from any Malaysian phone line to speak confidentially with a KKM counseling psychology officer.", "step_ms": "Dail 15555 terus untuk bercakap secara sulit dengan Pegawai Psikologi Kaunseling KKM."}, {"step_en": "For financial scams, call 997 immediately (within 24 hours) to help freeze outgoing transfers, then lodge a police report.", "step_ms": "Bagi penipuan kewangan, dail 997 segera (dalam 24 jam) untuk membantu menyekat aliran wang dan buat laporan polis."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Available daily year-round (verify live NSRC operating hours at your bank/PDRM notice).", "notes_ms": "Dibuka setiap hari sepanjang tahun (sahkan waktu operasi NSRC terkini bersama bank/PDRM)."}]'::jsonb else deadlines end
where slug = 'talian-heal-15555-nsrc-997'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MySIP Paid Internship Scheme & Student Worker Wage Rights' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Skim Latihan Industri MySIP & Hak Gaji Kerja Sambilan' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Structured paid internship programme via TalentCorp offering minimum monthly allowance standards (1:3 tax-incentive employer tier, historically RM500–RM600/month minimum) plus statutory Employment Act awareness for part-time student workers.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Program latihan industri berbayar melalui TalentCorp dengan piawaian elaun minimum (insentif potongan cukai majikan) serta kesedaran hak gaji minimum pekerja sambilan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check TalentCorp''s latest MySIP guideline for active allowance tiers (Degree vs Diploma) and statutory minimum wage circulars from KESUMA.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak panduan MySIP TalentCorp terkini bagi kadar elaun minimum Ijazah/Diploma serta pekeliling gaji minimum KESUMA.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Browse verified paid MySIP internship hosts on TalentCorp''s official portal (talentcorp.com.my) before your practicum semester.", "step_ms": "Cari majikan MySIP bertauliah di portal rasmi TalentCorp sebelum semester latihan industri."}, {"step_en": "Keep written offer letters and payslips for any part-time job; consult JTKSM / Labour Office if unpaid wages occur.", "step_ms": "Simpan surat tawaran dan slip gaji bertulis bagi kerja sambilan; rujuk JTKSM jika berlaku tunggakan gaji."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Apply 3–6 months before your scheduled industrial training semester.", "notes_ms": "Mohon 3–6 bulan sebelum semester latihan industri bermula."}]'::jsonb else deadlines end
where slug = 'mysip-internship-labour-rights'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'u-Pustaka Free National Digital Library Access' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Akses Perpustakaan Digital Percuma u-Pustaka' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free nationwide digital access to e-books, audiobooks, journals, academic databases and newspapers for all registered Malaysian residents.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Akses digital percuma seluruh negara ke e-buku, buku audio, jurnal, pangkalan data akademik dan akhbar bagi pemastautin Malaysia berdaftar.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Some commercial journal databases enforce simultaneous-user seat limits. Retry off-peak if temporarily full.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sesetengah pangkalan data mempunyai had pengguna serentak. Cuba semula di luar waktu puncak jika penuh.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Sign up for a free member account at u-pustaka.gov.my using your MyKad number.", "step_ms": "Daftar akaun ahli percuma di u-pustaka.gov.my menggunakan nombor MyKad."}, {"step_en": "Log in to borrow e-books or read academic journals and newspapers via the linked e-resource platforms.", "step_ms": "Log masuk untuk meminjam e-buku atau membaca jurnal akademik dan akhbar digital."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Instant free registration open year-round.", "notes_ms": "Pendaftaran percuma dibuka sepanjang tahun."}]'::jsonb else deadlines end
where slug = 'upustaka-digital-library'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Student Streaming, Shopee For Youth & Cinema Discounts' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pelan Penstriman Pelajar, Shopee For Youth & Wayang' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Roughly 50% off music/video subscriptions (Spotify Premium Student, Apple Music + Apple TV bundle, YouTube Premium Student), youth shopping vouchers on Shopee and weekday student movie rates.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Diskaun ~50% langganan muzik/video (Spotify, Apple Music + Apple TV, YouTube Premium Student), baucar Shopee For Youth, serta tiket wayang hari bekerja pelajar.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Annual re-verification applies and student streaming pricing is typically capped at 4 years total per account.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pengesahan semula tahunan diperlukan dan kadar pelajar lazimnya dihadkan kepada 4 tahun bagi setiap akaun.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Choose your streaming plan''s Student tier and verify enrollment via SheerID / UNiDAYS using your .edu.my email or student card.", "step_ms": "Pilih pelan Student bagi platform penstriman dan sahkan melalui SheerID / UNiDAYS."}, {"step_en": "Activate Shopee For Youth / cinema student pricing inside the respective app using your MyKad or matric card.", "step_ms": "Aktifkan baucar Shopee For Youth atau harga pelajar wayang dalam aplikasi berkaitan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Available year-round; cancel/renew before annual SheerID re-check.", "notes_ms": "Tersedia sepanjang tahun; semak semula status sebelum pembaharuan tahunan SheerID."}]'::jsonb else deadlines end
where slug = 'student-streaming-shopee-cinema'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'JPA Overseas Sponsorship (PKL / PPN Track)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Khas Penajaan Luar Negara JPA (PKL / PPN)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Merit-based federal full scholarship supporting top SPM leavers through local preparatory programmes and approved overseas undergraduate degrees.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Biasiswa penuh persekutuan berasaskan merit bagi lepasan SPM cemerlang melalui program persediaan tempatan ke ijazah sarjana muda luar negara.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check penajaan.jpa.gov.my for exact active programme naming, bond duration and closing date after SPM results release.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak nama rasmi program, tempoh ikatan kontrak dan tarikh tutup terkini di penajaan.jpa.gov.my.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Review current SPM grade thresholds and approved destination countries at penajaan.jpa.gov.my.", "step_ms": "Semak syarat gred SPM dan negara destinasi di penajaan.jpa.gov.my."}, {"step_en": "Apply online during the post-SPM announcement window and sit the Student Assessment Centre (SAC) if shortlisted.", "step_ms": "Mohon dalam talian selepas keputusan SPM dan hadiri SAC jika disenarai pendek."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [5, 6], "notes_en": "Typically opens shortly after official SPM results release.", "notes_ms": "Lazimnya dibuka selepas keputusan rasmi SPM diumumkan."}]'::jsonb else deadlines end
where slug = 'jpa-pkl-overseas'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'JPA Program Ijazah Dalam Negara (PIDN)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Ijazah Dalam Negara JPA (PIDN)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Convertible federal degree sponsorship for active Year 1 / current Malaysian undergraduates enrolled at participating local public and selected private universities.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Penajaan boleh ubah persekutuan bagi pelajar ijazah sarjana muda Tahun 1 / semasa di Universiti Awam dan IPTS terpilih tempatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check latest convertible-loan repayment waiver terms (public vs private sector service tiers) before signing.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak syarat terkini penukaran pinjaman boleh ubah mengikut sektor perkhidmatan sebelum menandatangani perjanjian.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm active CGPA and remaining semester requirements at penajaan.jpa.gov.my.", "step_ms": "Sahkan syarat PNGK semasa dan baki semester di penajaan.jpa.gov.my."}, {"step_en": "Apply online during the annual PIDN intake window (usually early year) with your university transcript.", "step_ms": "Mohon dalam talian semasa tempoh pengambilan PIDN tahunan bersama transkrip universiti."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [2, 3, 4], "notes_en": "Typically opens in Q1/Q2 each year on penajaan.jpa.gov.my.", "notes_ms": "Lazimnya dibuka pada suku pertama/kedua setiap tahun di penajaan.jpa.gov.my."}]'::jsonb else deadlines end
where slug = 'jpa-pidn-degree'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'JPA JKPJ Engineering & Science Track (Japan, Korea, France, Germany)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Khas Jepun, Korea, Perancis & Jerman JPA (JKPJ)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Specialized federal scholarship funding language preparation and overseas engineering, science or technology degrees in Japan, South Korea, France or Germany.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Biasiswa khas persekutuan merangkumi persediaan bahasa dan ijazah kejuruteraan/sains/teknologi di Jepun, Korea Selatan, Perancis atau Jerman.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Requires completing intensive local language prep before departure; convertible-loan bond conditions apply.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Perlu melengkapkan kursus persediaan bahasa tempatan sebelum berlepas; tertakluk kepada terma pinjaman boleh ubah.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check SPM subject criteria for your target country track on penajaan.jpa.gov.my.", "step_ms": "Semak syarat subjek SPM bagi negara sasaran di penajaan.jpa.gov.my."}, {"step_en": "Submit your online application during the annual JKPJ post-SPM window.", "step_ms": "Hantar permohonan dalam talian semasa tempoh tahunan JKPJ pasca-SPM."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [5, 6], "notes_en": "Typically opens after SPM results release alongside other JPA programmes.", "notes_ms": "Lazimnya dibuka selepas keputusan SPM bersama program JPA lain."}]'::jsonb else deadlines end
where slug = 'jpa-jkpj-overseas'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MARA Young Talent Development Programme (YTP)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Pembangunan Bakat Muda MARA (YTP)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Convertible sponsorship for top Bumiputera SPM leavers covering preparatory courses (e.g., IB, A-Level, Foundation) through local or overseas undergraduate degrees.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Penajaan boleh ubah bagi lepasan SPM Bumiputera cemerlang merangkumi kursus persediaan (IB, A-Level, Asasi) hingga ijazah sarjana muda dalam/luar negara.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Bumiputera citizens only; verify active annual household income bands and conversion reduction percentages on MARA''s portal.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terhad kepada warganegara Bumiputera; sahkan had pendapatan isi rumah dan kadar pengurangan bayaran balik di portal MARA.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check SPM grade requirements and active tracks on educationloan.mara.gov.my.", "step_ms": "Semak syarat gred SPM dan laluan pengajian aktif di educationloan.mara.gov.my."}, {"step_en": "Apply online during the post-SPM YTP intake window and complete required interviews/assessments.", "step_ms": "Mohon dalam talian semasa tempoh YTP pasca-SPM dan lengkapkan penilaian/temu duga."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [5, 6], "notes_en": "Typically opens shortly after SPM results release.", "notes_ms": "Lazimnya dibuka selepas keputusan rasmi SPM."}]'::jsonb else deadlines end
where slug = 'mara-ytp-foundation'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MARA Tertiary Education Sponsorship Programme (TESP)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Penajaan Pengajian Tertiari MARA (TESP)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Convertible education financing covering tuition fees and monthly living allowance for Bumiputera undergraduate students pursuing approved degrees at local IPTA and IPTS.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pembiayaan pendidikan boleh ubah merangkumi yuran pengajian dan elaun sara hidup bagi pelajar Bumiputera yang mengikuti ijazah sarjana muda di IPTA/IPTS tempatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Bumiputera citizens only; verify active parental income cap and guarantor requirements inside the portal guidelines.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terhad kepada warganegara Bumiputera; sahkan had pendapatan ibu bapa dan syarat penjamin terkini.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm your university/course appears on MARA''s approved TESP list and check latest CGPA rules.", "step_ms": "Pastikan IPT dan kursus tersenarai dalam senarai TESP MARA serta semak syarat PNGK."}, {"step_en": "Submit your online application at educationloan.mara.gov.my during the open batch window.", "step_ms": "Hantar permohonan dalam talian di educationloan.mara.gov.my sepanjang tempoh dibuka."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [2, 3, 8, 9], "notes_en": "Typically opens once or twice yearly aligned with university intakes.", "notes_ms": "Lazimnya dibuka sekali atau dua kali setahun mengikut ambilan universiti."}]'::jsonb else deadlines end
where slug = 'mara-tesp-degree'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MyBrain 2.0 Postgraduate Scholarship (Master''s & PhD)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Biasiswa MyBrain 2.0 (Sarjana & PhD)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Federal postgraduate scholarship supporting tuition fees and monthly living allowances for unemployed or non-fixed-income Malaysian citizens pursuing Master''s or PhD degrees locally.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Biasiswa pascasiswazah persekutuan merangkumi yuran pengajian dan elaun sara hidup bagi warganegara Malaysia yang tidak bekerja/tiada pendapatan tetap di peringkat Sarjana atau PhD tempatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check KPT notices for active annual quotas, age caps and whether part-time candidates are excluded.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak pengumuman KPT bagi kuota tahunan, had umur dan syarat pengajian sepenuh masa.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check latest eligibility (field priority, CGPA and employment criteria) on biasiswa.mohe.gov.my/MyBrain2/.", "step_ms": "Semak syarat kelayakan terkini (bidang keutamaan, PNGK, status bekerja) di biasiswa.mohe.gov.my/MyBrain2/."}, {"step_en": "Register and upload offer letter plus research proposal during the annual application window.", "step_ms": "Daftar dan muat naik surat tawaran serta kertas cadangan penyelidikan sepanjang tempoh dibuka."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [4, 5, 6], "notes_en": "Check biasiswa.mohe.gov.my for active MyBrain 2.0 intake dates.", "notes_ms": "Semak biasiswa.mohe.gov.my bagi tarikh pembukaan MyBrain 2.0 terkini."}]'::jsonb else deadlines end
where slug = 'kpt-mybrain-2-postgrad'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'KTMB MyRailLife Free Rail Pass (Students & OKU)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pas Percuma KTMB MyRailLife (Pelajar & OKU)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Unlimited free rides on KTM Komuter Klang Valley, Komuter Utara and Shuttle Timuran for eligible school students (Year 1–Form 6) and OKU card holders.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Perjalanan percuma tanpa had bagi KTM Komuter Lembah Klang, Komuter Utara dan Shuttle Timuran untuk pelajar sekolah (Tahun 1–Tingkatan 6) dan pemegang kad OKU.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'University students without OKU status use the KTMB Student i-Card discount instead of MyRailLife.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pelajar universiti tanpa status OKU perlu menggunakan Kad i-Card Pelajar KTMB berbanding MyRailLife.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register online via the KTMB Mobile (KITS) app or at a manned KTMB counter.", "step_ms": "Daftar secara dalam talian melalui aplikasi KTMB Mobile (KITS) atau di kaunter KTMB."}, {"step_en": "Upload MyKad, birth certificate or JKM OKU card plus school verification where applicable.", "step_ms": "Muat naik MyKad, sijil lahir atau kad OKU JKM bersama pengesahan sekolah jika berkenaan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Registration remains open year-round via KTMB KITS.", "notes_ms": "Pendaftaran dibuka sepanjang tahun melalui KTMB KITS."}]'::jsonb else deadlines end
where slug = 'ktmb-myraillife-pass'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'KTMB Student i-Card (ETS & Intercity Concession)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Kad i-Card Pelajar KTMB (Diskaun ETS & Intercity)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Concession fare discount (historically up to 40% off KTM ETS, Intercity and selected Komuter fares) for full-time Malaysian IPT students registered inside the KTMB KITS app.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Diskaun tambang konsesi (lazimnya sehingga 40% bagi ETS, Intercity dan Komuter terpilih) untuk pelajar IPT Malaysia sepenuh masa melalui aplikasi KTMB KITS.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Annual concession renewal required; check exact discount percentage and blackout/route rules in KITS before booking ETS tickets.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pembaharuan tahunan diperlukan; semak peratus diskaun dan laluan terlibat dalam aplikasi KITS sebelum menempah.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Download KTMB Mobile (KITS) and verify your student concession profile online.", "step_ms": "Muat turun KTMB Mobile (KITS) dan mohon profil konsesi pelajar."}, {"step_en": "Upload your dated student card / confirmation letter and pay the nominal annual processing fee once approved.", "step_ms": "Muat naik kad pelajar/surat pengesahan bertarikh dan bayar yuran tahunan kecil selepas diluluskan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Apply online at least a week before peak holiday ETS ticket releases.", "notes_ms": "Mohon sekurang-kurangnya seminggu lebih awal sebelum musim puncak tiket ETS."}]'::jsonb else deadlines end
where slug = 'ktmb-student-icard'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MyLesen B2 Sponsored Motorcycle Licence' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program MyLesen B2 (Lesen Motosikal B40)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Government-sponsored B2 motorcycle driving licence course (covering theory test, practical training and JPJ exam fees) for eligible B40 youths and students aged 16+.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Tajaan kursus lesen memandu motosikal B2 (merangkumi ujian teori, latihan praktikal dan ujian JPJ) bagi belia dan pelajar B40 berumur 16 tahun ke atas.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Quotas fill rapidly per state each year; you must have no active JPJ/PDRM blacklist or existing driving licence.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Kuota negeri penuh dengan pantas setiap tahun; pemohon mesti bebas senarai hitam JPJ/PDRM dan belum memiliki lesen.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Watch state JPJ and university HEP announcements for open MyLesen B2 quotas.", "step_ms": "Pantau pengumuman JPJ negeri dan HEP universiti bagi kuota MyLesen B2."}, {"step_en": "Register at the designated JPJ state portal/driving institute with MyKad and B40/STR proof.", "step_ms": "Daftar melalui portal JPJ negeri / institut memandu ditetapkan bersama MyKad dan bukti B40/STR."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 4, 5], "notes_en": "Annual state quotas typically open in the first half of the year.", "notes_ms": "Kuota negeri tahunan lazimnya dibuka pada separuh pertama tahun."}]'::jsonb else deadlines end
where slug = 'jpj-mylesen-b2'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Google AI Student Offer (Gemini & Cloud Storage)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Tawaran Pelajar Google AI (Gemini & Storan Awan)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Promotional student pricing or trial offers on Google AI plans combining expanded Gemini capabilities and cloud storage for verified university students (18+).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Tawaran harga promosi atau percubaan pelajar bagi pelan Google AI termasuk ciri Gemini lanjutan dan storan awan untuk pelajar universiti disahkan (18+).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Check active Malaysia eligibility, trial duration and auto-renewal cancellation date before signing up.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Semak kelayakan Malaysia semasa, tempoh percubaan dan tarikh pembatalan pembaharuan automatik.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit Google''s student AI offer page (gemini.google/students or one.google.com) signed into your personal Google account.", "step_ms": "Layari halaman tawaran pelajar Google AI sambil log masuk akaun Google peribadi."}, {"step_en": "Verify active university enrollment via SheerID using your .edu.my email or enrollment proof.", "step_ms": "Sahkan status pelajar universiti melalui SheerID menggunakan e-mel .edu.my atau bukti pendaftaran."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Promotional windows rotate periodically; confirm live pricing before checkout.", "notes_ms": "Tempoh promosi berubah secara berkala; sahkan harga semasa sebelum melanggan."}]'::jsonb else deadlines end
where slug = 'google-ai-plus-student'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Baucar Buku MADANI (MySiswaPlace, Cycle Closed)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Baucar Buku MADANI (MySiswaPlace, Sesi Ditutup)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Annual RM100 digital book voucher redeemed via MySiswaPlace (KPT) or DELIMa (KPM) for academic and general reading purchases. Kept in catalog for historical tracking after the 2026 cycle closed.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Baucar buku digital RM100 tahunan melalui MySiswaPlace (KPT) atau DELIMa (KPM) untuk pembelian bahan bacaan. Disimpan dalam katalog selepas sesi 2026 ditutup.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 cycle (MySiswaPlace) closed in September 2026. Marked EXPIRED until KPT announces a 2027 cycle.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sesi 2026 (MySiswaPlace) ditutup pada September 2026. Ditanda EXPIRED sehingga KPT mengumumkan sesi 2027.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Monitor official KPT / MySiswaPlace notices for any future Budget-year book voucher announcement.", "step_ms": "Pantau pengumuman rasmi KPT / MySiswaPlace bagi sebarang baucar buku sesi akan datang."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": "2026-09-30", "relative_days_limit": null, "typical_months": [5, 6, 7, 8, 9], "notes_en": "2026 MySiswaPlace cycle closed in September 2026.", "notes_ms": "Sesi MySiswaPlace 2026 telah ditutup pada September 2026."}]'::jsonb else deadlines end
where slug = 'kpt-baucar-buku-madani'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'LZS Higher Education Dermasiswa (BDPT Selangor)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Dermasiswa Pengajian Tinggi LZS (BDPT Selangor)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Zakat-funded higher education assistance covering IPT entry preparation and tuition fees for registered Selangor asnaf fakir, miskin or mualaf students enrolled at LZS panel institutions (with partner universities adding living/hostel support).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan zakat pendidikan tinggi merangkumi wang persediaan masuk IPT dan yuran pengajian bagi asnaf fakir, miskin atau mualaf berdaftar dengan LZS di panel pusat pengajian LZS.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 Portal Pendidikan submissions closed on 15 December 2026. Separate from Selangor''s HPIPT grant; age limits (generally <= 25) and CGPA thresholds apply depending on the panel institution.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Permohonan Portal Pendidikan 2026 ditutup pada 15 Disember 2026. Berasingan daripada geran HPIPT Selangor; had umur (lazimnya <= 25 tahun) dan PNGK bergantung kepada panel IPT.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm active registration as asnaf fakir, miskin or mualaf with Lembaga Zakat Selangor (MAIS).", "step_ms": "Sahkan pendaftaran aktif sebagai asnaf fakir, miskin atau mualaf dengan Lembaga Zakat Selangor (MAIS)."}, {"step_en": "Obtain an offer letter from an LZS panel higher learning institution (and apply for recognized funding such as PTPTN if requested by the partner uni).", "step_ms": "Dapatkan surat tawaran daripada panel pusat pengajian LZS (dan mohon tajaan diiktiraf seperti PTPTN jika disyaratkan oleh IPT rakan)."}, {"step_en": "Submit the BDPT application online at zakatselangor.com.my/pendidikan/ before the annual Portal Pendidikan cutoff.", "step_ms": "Hantar permohonan BDPT secara dalam talian di zakatselangor.com.my/pendidikan/ sebelum tarikh tutup tahunan Portal Pendidikan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 3, 4, 8, 9, 10, 11], "notes_en": "2026 portal window closed 15 December 2026. Watch LZS Portal Pendidikan for 2027 reopening.", "notes_ms": "Tempoh Portal Pendidikan 2026 ditutup pada 15 Disember 2026. Pantau portal LZS untuk pembukaan 2027."}]'::jsonb else deadlines end
where slug = 'lzs-bdpt-zakat-selangor'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MAIWP Bantuan Am Pelajaran & Persediaan IPT (WP)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Am Pelajaran & Persediaan IPT MAIWP' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Year-round education Zakat support for eligible asnaf Muslim residents of Kuala Lumpur, Putrajaya and Labuan, covering one-off preparation/IPT aid (reported up to RM1,000 prep, RM2,000 cert, RM3,500 diploma, RM5,000 degree, RM6,000 master''s, RM8,000 PhD locally; up to RM8,000–RM12,000 abroad) plus a separate one-time laptop grant.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan zakat pendidikan sepanjang tahun bagi asnaf Islam di Kuala Lumpur, Putrajaya dan Labuan, merangkumi bantuan persediaan/am IPT (sehingga RM1,000 pra-persediaan hingga RM8,000 PhD dalam negara; luar negara lebih tinggi) serta bantuan komputer riba sekali sepanjang pengajian.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Do not use the legacy ebaitulmal.maiwp.gov.my URL cited on old guides. Full-time study only (minimum 3-month course) and cannot hold another full scholarship simultaneously; exact amounts follow MAIWP Had Kifayah assessment.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Jangan gunakan pautan lama ebaitulmal.maiwp.gov.my daripada panduan lama. Pengajian sepenuh masa sahaja (minimum 3 bulan) tanpa tajaan penuh lain; kadar muktamad tertakluk kepada penilaian Had Kifayah MAIWP.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Review eligibility and required forms on the official MAIWP Education Aid portal (maiwp.gov.my/portal-main/bantuan-pendidikan).", "step_ms": "Semak syarat kelayakan dan senarai borang di portal rasmi bantuan pendidikan MAIWP (maiwp.gov.my/portal-main/bantuan-pendidikan)."}, {"step_en": "Check Had Kifayah eligibility for Kuala Lumpur, Putrajaya or Labuan residency (or PPZ-MAIWP zakat-payer pathway where applicable).", "step_ms": "Sahkan kelayakan Had Kifayah pemastautin KL, Putrajaya atau Labuan (atau laluan pembayar zakat PPZ-MAIWP jika berkaitan)."}, {"step_en": "Submit before registration or within 1 month of registering for the new semester; diploma/degree students may separately apply for MAIWP laptop aid.", "step_ms": "Hantar sebelum mendaftar atau dalam tempoh 1 bulan dari tarikh pendaftaran semester; pelajar diploma/ijazah boleh memohon bantuan komputer riba secara berasingan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "POST_REGISTRATION", "open_date": null, "close_date": null, "relative_days_limit": 30, "typical_months": [], "notes_en": "Accepted year-round; apply prior to enrollment or within ~1 month of registration for Persediaan IPT.", "notes_ms": "Diterima sepanjang tahun; mohon sebelum mendaftar atau dalam tempoh ~1 bulan dari tarikh pendaftaran."}]'::jsonb else deadlines end
where slug = 'maiwp-bantuan-am-ipt'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MAIDAM Terengganu Initial IPT Aid (Dalam & Luar Negara)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Awal Pengajian IPT MAIDAM Terengganu' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Non-repayable initial Zakat study grant for first-time Terengganu Muslim entrants into Certificate, Pre-Diploma, Foundation/Matriculation, Diploma or Degree programmes (local or overseas), plus separate ongoing Bantuan IPT and post-graduation flight reimbursement.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan awal pengajian zakat tanpa bayar balik bagi pelajar Islam Terengganu kemasukan pertama Sijil, Pra-Diploma, Asasi/Matrikulasi, Diploma atau Ijazah (dalam/luar negara), selain Bantuan IPT berkala dan tambang penerbangan tamat belajar.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Strict 3-month (90-day) window from registration. Requires Terengganu residency (1+ year for state natives / 3+ consecutive years for permanent residents), gross parental income <= RM20,000 and working parents must pay zakat to MAIDAM. Note: MAIDAM laptop aid did not open new applications in 2026.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Tempoh ketat 3 bulan (90 hari) dari pendaftaran. Terhad kepada penduduk Terengganu (1+ tahun / pemastautin tetap 3+ tahun), pendapatan kasar ibu bapa <= RM20,000 dan ibu bapa bekerja wajib berzakat kepada MAIDAM.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register and submit your application online at yp.maidam.gov.my/iptonline/ within 3 months of IPT registration.", "step_ms": "Daftar dan hantar permohonan dalam talian di yp.maidam.gov.my/iptonline/ dalam tempoh 3 bulan dari tarikh daftar pengajian."}, {"step_en": "Upload applicant, parent and dependent sibling MyKad copies, official offer letter and latest household salary slips/pension proof.", "step_ms": "Muat naik salinan MyKad pemohon/ibu bapa/adik-beradik tanggungan, surat tawaran rasmi dan slip gaji/penyata pencen terkini."}, {"step_en": "Track SMS and portal updates for approval or continuing Bantuan IPT offers.", "step_ms": "Semak makluman SMS dan status portal bagi kelulusan atau tawaran Bantuan IPT lanjutan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "POST_REGISTRATION", "open_date": "2026-01-01", "close_date": null, "relative_days_limit": 90, "typical_months": [], "notes_en": "Apply within 3 months (90 days) of your IPT registration date; applications remain open subject to annual allocation.", "notes_ms": "Mohon dalam tempoh 3 bulan (90 hari) dari tarikh pendaftaran IPT tertakluk kepada peruntukan tahunan."}]'::jsonb else deadlines end
where slug = 'maidam-ypm-bantuan-awal-ipt'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Zakat MAINPP Skim Permulaan IPT (Penang)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Skim Permulaan IPT Zakat MAINPP (Pulau Pinang)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Fixed-rate Zakat start-up grant for Penang Muslim students entering full-time IPTA/IPTS/overseas studies: RM800 (Certificate/Matriculation/Form 6), RM900 (Vocational Diploma), RM1,000 (Diploma), RM1,200 (Degree) and RM2,500 (Overseas).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Bantuan permulaan zakat berkadar tetap bagi pelajar Islam Pulau Pinang ke IPTA/IPTS/luar negara: RM800 (Sijil/Matrikulasi/Tingkatan 6), RM900 (Diploma Vokasional), RM1,000 (Diploma), RM1,200 (Ijazah Sarjana Muda) dan RM2,500 (Luar Negara).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 deadline closes 31 December 2026. First attempt per level only, full-time minimum 1 year duration and cannot combine with Zakat aid from another state. Separate from Penang''s state-government iBITA grant.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Tarikh tutup 2026 ialah 31 Disember 2026. Kali pertama bagi setiap peringkat sahaja, sepenuh masa minimum 1 tahun dan tidak boleh menerima zakat negeri lain serentak. Berasingan daripada iBITA.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register a digital account on the MAINPP education portal at pendidikan.mainpp.gov.my.", "step_ms": "Daftar akaun digital di portal pendidikan rasmi MAINPP di pendidikan.mainpp.gov.my."}, {"step_en": "Upload supporting documents (MyKad, offer letter, proof of 12-month Penang residence and income verification).", "step_ms": "Muat naik dokumen sokongan (MyKad, surat tawaran, bukti bermastautin 12 bulan di Pulau Pinang dan pengesahan pendapatan)."}, {"step_en": "Submit within 6 months of registration and before the 31 December 2026 annual closing date.", "step_ms": "Hantar dalam tempoh 6 bulan dari tarikh pendaftaran dan sebelum tarikh tutup tahunan 31 Disember 2026."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "FIXED_DATE", "open_date": "2026-01-01", "close_date": "2026-12-31", "relative_days_limit": null, "typical_months": [], "notes_en": "2026 Skim Permulaan IPT closes on Thursday, 31 December 2026.", "notes_ms": "Permohonan Skim Permulaan IPT 2026 ditutup pada Khamis, 31 Disember 2026."}, {"type": "POST_REGISTRATION", "open_date": null, "close_date": null, "relative_days_limit": 180, "typical_months": [], "notes_en": "Must be submitted within 6 months (180 days) of IPT registration.", "notes_ms": "Mesti dikemukakan dalam tempoh 6 bulan (180 hari) dari tarikh pendaftaran IPT."}]'::jsonb else deadlines end
where slug = 'mainpp-skim-permulaan-ipt'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'LZNK Skim Agihan Awal IPT (Kedah)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Skim Agihan Awal IPT LZNK (Kedah)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'One-off Zakat fisabilillah initial IPT assistance for Muslim Kedah residents aged 18+ entering Year 1 of a full-time Certificate, Diploma or Degree programme (minimum 1 year, MQA/KPM recognized, local or overseas).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Agihan awal zakat fisabilillah sekali bayar untuk pelajar Islam bermastautin di Kedah berumur 18+ yang memasuki Tahun 1 Sijil, Diploma atau Ijazah sepenuh masa (minimum 1 tahun, diiktiraf MQA/KPM, dalam atau luar negara).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Excludes STPM and STAM. Once per study level only; exact grant amount is not published as a flat rate and depends on LZNK assessment. Separate from Kedah''s RM300 BAKIPT state grant.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Tidak termasuk STPM dan STAM. Sekali bagi setiap peringkat pengajian; kadar tepat tertakluk kepada penilaian LZNK. Berasingan daripada geran negeri BAKIPT RM300.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Apply online via LZNK''s IPT portal (ipt.zakatkedah.com.my) or through the Amil AI mobile app (Google Play / App Store).", "step_ms": "Mohon secara dalam talian melalui portal IPT LZNK (ipt.zakatkedah.com.my) atau aplikasi mudah alih Amil AI."}, {"step_en": "Prepare MyKad, offer letter, household income slip and latest utility bill to complete the submission.", "step_ms": "Sediakan MyKad, surat tawaran, slip pendapatan isi rumah dan bil utiliti terkini bagi melengkapkan permohonan."}, {"step_en": "Track status via LZNK Semakan Agihan or toll-free line 1800-88-1740; incomplete forms may be rejected.", "step_ms": "Semak status melalui menu Semakan Agihan LZNK atau talian 1800-88-1740; borang tidak lengkap boleh ditolak."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Accepted year-round for qualifying Year 1 entrants; call 1800-88-1740 for district queries.", "notes_ms": "Diterima sepanjang tahun bagi kemasukan Tahun 1 yang layak; hubungi 1800-88-1740 untuk pertanyaan daerah."}]'::jsonb else deadlines end
where slug = 'lznk-skim-agihan-awal-ipt'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'PETRONAS Education Sponsorship Programme (PESP)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Penajaan Pendidikan PETRONAS (PESP)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Full sponsorship covering pre-university/foundation through Bachelor''s degree (tuition + living stipend) for current-year SPM leavers across engineering, data/IT, geoscience, finance and business disciplines.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Penajaan penuh dari peringkat persediaan/asasi hingga ijazah sarjana muda (yuran + elaun sara hidup) untuk lepasan SPM tahun semasa dalam bidang kejuruteraan, data/IT, geosains, kewangan dan perniagaan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 cycle (March–April 2026) is closed. University placement depends on PETRONAS needs and results. First-choice campus is not guaranteed.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sesi 2026 (Mac–April 2026) telah ditutup. Penempatan universiti bergantung kepada keperluan PETRONAS dan keputusan akademik.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Verify SPM track eligibility: Local Track requires min 8A & CEFR B1; Overseas Track requires min 4A+ & 4A & CEFR C1.", "step_ms": "Sahkan kelayakan trek SPM: Tempatan minimum 8A & CEFR B1; Luar Negara minimum 4A+ & 4A & CEFR C1."}, {"step_en": "Apply online at educationsponsorship.petronas.com.my during the narrow post-SPM window with co-curricular records and essay.", "step_ms": "Mohon dalam talian di educationsponsorship.petronas.com.my sepanjang tempoh pendek pasca-SPM bersama rekod kokurikulum dan esei."}, {"step_en": "Complete PETRONAS online cognitive/personality/leadership assessments and attend the interview if shortlisted.", "step_ms": "Lengkapkan ujian penilaian kognitif/personaliti/kepimpinan dalam talian serta sesi temu duga jika disenarai pendek."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [3, 4], "notes_en": "2026 application window ran March–April 2026 (now closed). Prepare documents right after SPM trials.", "notes_ms": "Tempoh permohonan 2026 ialah Mac–April 2026 (ditutup). Sediakan dokumen sebaik peperiksaan SPM selesai."}]'::jsonb else deadlines end
where slug = 'petronas-pesp-scholarship'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan UEM Undergraduate Global Scholarship (SPM)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Biasiswa Global Prasiswazah Yayasan UEM (SPM)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Full GLC scholarship for SPM leavers covering pre-university study at KYUEM followed by an undergraduate degree at top global universities in Engineering, IT/Data/CS, Business/Finance/Accounting or Environmental Studies.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Biasiswa penuh GLC untuk lepasan SPM merangkumi pra-universiti di KYUEM diikuti ijazah sarjana muda di universiti terkemuka luar negara dalam bidang Kejuruteraan, IT/Data, Perniagaan/Perakaunan atau Alam Sekitar.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 cycle closed on 12 April 2026. Carries a 5-year service bond with UEM Group; scholars cannot hold other financial assistance concurrently.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sesi 2026 ditutup pada 12 April 2026. Tertakluk kepada ikatan kontrak perkhidmatan 5 tahun bersama Kumpulan UEM.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm Form 4 & Form 5 track record and min 7As (A+/A) in relevant SPM subjects.", "step_ms": "Pastikan rekod Tingkatan 4 & 5 cemerlang dan minimum 7A (A+/A) dalam subjek SPM berkaitan."}, {"step_en": "Submit online application at uem.com.my/yayasan-scholarship before the April closing date.", "step_ms": "Hantar permohonan dalam talian di uem.com.my/yayasan-scholarship sebelum tarikh tutup April."}, {"step_en": "Bring original academic and co-curricular certificates if shortlisted for interviews.", "step_ms": "Bawa sijil asal akademik dan kokurikulum sekiranya dipanggil temu duga."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [3, 4], "notes_en": "Last recorded closing date: 12 April 2026 (typically opens March–April).", "notes_ms": "Tarikh tutup sesi 2026: 12 April 2026 (lazimnya dibuka Mac–April)."}]'::jsonb else deadlines end
where slug = 'yayasan-uem-global-spm'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan UEM Wira Scholarship (IPTA Degree)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Biasiswa Wira Yayasan UEM (Ijazah IPTA)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Undergraduate sponsorship for STPM, Matriculation and Foundation students pursuing Business/Finance/Accounting, Engineering, IT/Computer Science/Data or Environmental Studies at Malaysian public universities (IPTAs).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Biasiswa prasiswazah untuk pelajar lepasan STPM, Matrikulasi dan Asasi dalam bidang Perniagaan/Perakaunan, Kejuruteraan, IT/Sains Komputer/Data atau Alam Sekitar di Universiti Awam (IPTA).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Carries a 3-year service bond with UEM Group and excludes overlapping scholarships. Currently marked closed on Yayasan UEM''s portal. Monitor for the next intake.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Tertakluk kepada ikatan kontrak 3 tahun bersama Kumpulan UEM. Permohonan semasa ditutup di portal rasmi. Pantau pembukaan sesi seterusnya.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm min CGPA 3.50 in STPM, Matriculation or Foundation plus admission pathway to a Malaysian IPTA.", "step_ms": "Pastikan PNGK minimum 3.50 dalam STPM, Matrikulasi atau Asasi bagi pengajian di IPTA."}, {"step_en": "Apply online at uem.com.my/yayasan-scholarship when the Wira intake opens (check email: scholarship.info@uemnet.com).", "step_ms": "Mohon dalam talian di uem.com.my/yayasan-scholarship apabila pengambilan Wira dibuka."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [4, 5, 8, 9], "notes_en": "Currently closed; check uem.com.my/yayasan-scholarship for next Wira intake announcement.", "notes_ms": "Ditutup buat masa ini; semak uem.com.my/yayasan-scholarship untuk pengumuman sesi baharu."}]'::jsonb else deadlines end
where slug = 'yayasan-uem-wira-ipta'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Bank Rakyat PPBU (Convertible Loan)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pembiayaan Pendidikan Boleh Ubah Yayasan Bank Rakyat (PPBU)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Convertible financing up to RM11,000/yr (Diploma, max 3 yrs) or RM12,000/yr (Degree, max 4 yrs) at local IPTA/IPTS. Final CGPA 3.50–4.00 converts 100% into a non-repayable incentive (0% repayment).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pembiayaan boleh ubah sehingga RM11,000/tahun (Diploma, maks 3 tahun) atau RM12,000/tahun (Ijazah, maks 4 tahun) di IPTA/IPTS. PNGK akhir 3.50–4.00 menerima insentif 100% (0% bayaran balik).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 cycle ran 3 August – 14 September 2026 (USAT 17–22 Sep). Excludes Foundation/Matriculation/final-year students and double sponsorship. Age 18 at application and <= 30 upon graduation. Priority given to Bank Rakyat shareholders/children and banking-related fields (IT, Accounting, Management, Law/Social Science, Islamic Studies, Comms, Education).' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sesi 2026 dibuka 3 Ogos – 14 September 2026. Tidak termasuk Asasi/Matrikulasi/pelajar tahun akhir; umur 18 tahun ke atas dan <= 30 semasa tamat pengajian. Keutamaan kepada anggota Bank Rakyat.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm academic entry: Diploma needs SPM min 5A; Degree needs Diploma/Matric/STPM min CGPA 3.30 (or STAM Jayyid Jiddan).", "step_ms": "Sahkan kelayakan akademik: Diploma SPM min 5A; Ijazah PNGK min 3.30 (Diploma/Matrik/STPM atau STAM Jayyid Jiddan)."}, {"step_en": "Register and upload all documents online at application.yayasanbankrakyat.com.my during the Aug–Sep cycle.", "step_ms": "Daftar dan muat naik semua dokumen di application.yayasanbankrakyat.com.my semasa tempoh Ogos–Sept."}, {"step_en": "Sit the online USAT screening assessment and prepare 2 guarantors (one parent + one employed Malaysian <= 60 earning >= RM1,000/mo) if offered.", "step_ms": "Jawab ujian USAT dalam talian dan sediakan 2 penjamin jika ditawarkan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [8, 9], "notes_en": "2026 window ran 3 August – 14 September 2026; USAT ran 17–22 September 2026.", "notes_ms": "Tempoh sesi 2026 ialah 3 Ogos – 14 September 2026; ujian USAT pada 17–22 September 2026."}]'::jsonb else deadlines end
where slug = 'ybr-ppbu-convertible-loan'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Bantuan Kewangan Asasi Universiti Awam (BKA UA)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Kewangan Asasi Universiti Awam (BKA UA)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Non-repayable federal foundation financing for B40 and M40 households (income below RM10,000/month) enrolled in approved Asasi programmes across 11 public universities (UM, UKM, UPM, UiTM, UUM, UMS, USIM, UNIMAS, UniSZA, UIAM, UPNM), historically RM3,920/year including RM2,500 pocket allowance.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pembiayaan asasi tanpa bayar balik bagi keluarga B40/M40 (pendapatan bawah RM10,000/bulan) di 11 Universiti Awam (UM, UKM, UPM, UiTM, UUM, UMS, USIM, UNIMAS, UniSZA, UIAM, UPNM), lazimnya RM3,920/tahun termasuk wang saku RM2,500.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Household income must be below RM10,000/month. Non-repayable if completed successfully, but repayment/compensation is triggered if you withdraw or fail to complete the programme. (2026 results opened 24 November 2026.)' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pendapatan keluarga mesti kurang daripada RM10,000/bulan. Tiada bayaran balik jika tamat dengan jayanya, namun wajib ganti jika gagal/berhenti. (Keputusan 2026 dibuka 24 November 2026.)' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Enroll in an approved Asasi programme at one of the 11 participating public universities via UPUOnline.", "step_ms": "Daftar dalam program Asasi yang diiktiraf di salah satu daripada 11 Universiti Awam terlibat melalui UPUOnline."}, {"step_en": "Submit supporting documents through your university''s student affairs/administrator and check status on biasiswa.mohe.gov.my.", "step_ms": "Serahkan dokumen melalui pentadbir universiti masing-masing dan semak keputusan di biasiswa.mohe.gov.my."}, {"step_en": "Print, sign (3 copies with 1 guarantor) and submit the agreement documents during registration/claim processing.", "step_ms": "Cetak dan lengkapkan 3 salinan borang perjanjian bersama seorang penjamin semasa urusan pendaftaran."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [7, 8, 9, 10, 11], "notes_en": "Processed via your UA upon Asasi registration; 2026 results released 24 November 2026.", "notes_ms": "Diproses melalui UA masing-masing selepas pendaftaran Asasi; keputusan 2026 diumumkan 24 November 2026."}]'::jsonb else deadlines end
where slug = 'kpt-bka-ua-foundation'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Bantuan Kewangan Asasi TVET (5 Selected Polytechnics)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Kewangan Asasi TVET (5 Politeknik Terpilih)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Targeted federal financial sponsorship for B40 and M40 SPM leavers enrolled in Asasi TVET foundation programmes across 5 selected public polytechnics.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Penajaan kewangan persekutuan khusus untuk lepasan SPM golongan B40 dan M40 yang mengikuti program Asasi TVET di 5 politeknik awam terpilih.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Limited to 5 selected public polytechnics offering Asasi TVET. Confirm exact annual stipend and bond clauses in your offer guideline on biasiswa.mohe.gov.my.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terhad kepada 5 politeknik awam terpilih yang menawarkan Asasi TVET. Sahkan kadar elaun terkini dan terma perjanjian di biasiswa.mohe.gov.my.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Accept an Asasi TVET offer at one of the 5 participating polytechnics via UPUOnline.", "step_ms": "Terima tawaran Asasi TVET di salah satu daripada 5 politeknik terpilih melalui UPUOnline."}, {"step_en": "Check and submit your BKA TVET agreement and guarantor documents through biasiswa.mohe.gov.my and your polytechnic HEP.", "step_ms": "Semak dan serahkan borang perjanjian BKA TVET serta dokumen penjamin melalui biasiswa.mohe.gov.my dan HEP politeknik."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [7, 8, 9, 10], "notes_en": "Coordinated via participating polytechnics after intake registration.", "notes_ms": "Diselaraskan melalui politeknik terlibat selepas pendaftaran kemasukan."}]'::jsonb else deadlines end
where slug = 'kpt-bka-tvet-polytechnic'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'JPA Dermasiswa B40 (Diploma & TVET, Non-Repayable)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Dermasiswa B40 JPA (Diploma & TVET)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Non-repayable full scholarship for SPM leavers from low-income families pursuing Diploma or TVET Diploma programmes at public universities (UA), Polytechnics, TVETMARA and selected public skills institutes (ILKA), covering tuition, RM700/month living allowance, book allowance and technical tools allowance.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Biasiswa penuh tanpa bayar balik bagi lepasan SPM berpendapatan rendah untuk pengajian Diploma atau Diploma TVET di UA, Politeknik, TVETMARA dan ILKA terpilih, merangkumi yuran, elaun sara hidup RM700/bulan, elaun buku dan elaun perkakas.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '2026 window ran 3–16 August 2026 (results Oct 2026). Uses PER-CAPITA income <= RM5,249/mo (not flat household total), so larger M40 families can still qualify. Age cap < 19 (< 20 for remove-class) on 31 Dec of SPM year.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Tempoh 2026 ialah 3–16 Ogos 2026. Menggunakan pendapatan PER KAPITA <= RM5,249/bulan, membolehkan keluarga besar turut layak. Had umur bawah 19 tahun (20 bagi peralihan) pada 31 Dis tahun SPM.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check eligibility on penajaan.jpa.gov.my right after the annual DB40 press announcement (August).", "step_ms": "Semak kelayakan di penajaan.jpa.gov.my sebaik iklan rasmi DB40 dibuka (Ogos)."}, {"step_en": "Verify household per-capita income is <= RM5,249/month (total household income divided by number of dependents).", "step_ms": "Pastikan pendapatan per kapita isi rumah <= RM5,249/bulan (jumlah pendapatan dibahagi bilangan tanggungan)."}, {"step_en": "Submit online before the ~2-week cutoff and check results on penajaan.jpa.gov.my (2026 results opened 13 Oct 2026).", "step_ms": "Hantar dalam tempoh ~2 minggu dan semak keputusan di penajaan.jpa.gov.my (keputusan 2026 dibuka 13 Okt 2026)."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [8, 10], "notes_en": "2026 cycle ran 3–16 August 2026; results released 13–22 October 2026.", "notes_ms": "Sesi 2026 dibuka 3–16 Ogos 2026; keputusan diumumkan 13–22 Oktober 2026."}]'::jsonb else deadlines end
where slug = 'jpa-db40-tvet-diploma'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Bantuan Kewangan Pelajar Kolej Komuniti (BKPKK)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Bantuan Kewangan Pelajar Kolej Komuniti (BKPKK)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Non-repayable living allowance for low-income full-time Certificate students (minimum 4 semesters) at Malaysian Community Colleges, listed by JPPKK/MOE at RM1,800/semester (RM300/month), with recent 2026 updates referencing RM2,400/semester (RM400/month).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Elaun sara hidup tanpa bayar balik bagi pelajar Sijil sepenuh masa (minimum 4 semester) daripada keluarga berpendapatan rendah di Kolej Komuniti, dirujuk pada RM1,800/semester (RM300/bulan) dan semakan akhir 2026 sehingga RM2,400/semester (RM400/bulan).' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Conflicting late-2026 rate figures: official MOE/JPPKK FAQs list RM1,800/sem & <= RM3,000 income cap, while a Dec 2026 guide lists RM2,400/sem & <= RM5,249 cap. Confirm the live intake circular with your Kolej Komuniti HEP. Maintain CGPA >= 2.00 for renewal; no overlapping scholarships.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Rujukan kadar akhir 2026 berbeza: FAQ rasmi KPM/JPPKK menyenaraikan RM1,800/sem & had pendapatan <= RM3,000, manakala panduan Dis 2026 menyebut RM2,400/sem & had <= RM5,249. Sahkan pekeliling terkini di HEP Kolej Komuniti.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Apply through your Community College''s Student Affairs (HEP) office after enrollment (Semester 1 or 2 entrants).", "step_ms": "Mohon melalui Unit Hal Ehwal Pelajar (HEP) Kolej Komuniti selepas pendaftaran (Semester 1 atau 2)."}, {"step_en": "Submit parent income verification and sign the BKPKK agreement within 14 days of approval.", "step_ms": "Serahkan bukti pendapatan ibu bapa dan tandatangani perjanjian BKPKK dalam tempoh 14 hari selepas kelulusan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 7, 8], "notes_en": "Applications open internally at Community Colleges at the start of each intake semester.", "notes_ms": "Permohonan dibuka secara dalaman di Kolej Komuniti pada awal setiap semester kemasukan."}]'::jsonb else deadlines end
where slug = 'kpt-bkpkk-kolej-komuniti'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'PTPK Skills Training Loan (SKM / DKM / DLKM)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pinjaman Latihan Kemahiran PTPK (SKM / DKM / DLKM)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Shariah-compliant federal TVET training loan covering approved tuition fees (per January 2026 fee caps) plus up to RM400/month living allowance for Malaysian trainees aged 15–50 taking full-time SKM, DKM or DLKM courses at PTPK-registered training providers.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pinjaman latihan kemahiran TVET persekutuan patuh syariah merangkumi yuran pengajian (mengikut kadar baharu Jan 2026) serta elaun sara hidup sehingga RM400/bulan untuk pelatih berumur 15–50 tahun di pusat latihan berdaftar PTPK.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Repayable loan (not a grant): typically carries a 3% annual admin charge with repayment starting 6 months after completing training. Not open to IPTA/IPTS/school students holding other government sponsorships.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pinjaman boleh bayar balik (bukan geran): lazimnya dikenakan caj tadbir 3% setahun dan bayaran balik bermula 6 bulan selepas tamat latihan. Tidak terbuka kepada pelajar IPTA/IPTS/sekolah tajaan lain.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Enroll in a JPK-accredited SKM, DKM or DLKM course at a PTPK-registered training provider.", "step_ms": "Daftar dalam kursus SKM, DKM atau DLKM yang diiktiraf JPK di penyedia latihan berdaftar PTPK."}, {"step_en": "Apply through your training centre on e-SMART@PTPK (smart.ptpk.gov.my) with a qualified guarantor (age 21–50, permanent job, income >= RM700/mo).", "step_ms": "Mohon melalui pusat latihan di e-SMART@PTPK (smart.ptpk.gov.my) bersama penjamin layak (umur 21–50, bekerja tetap, gaji >= RM700/bulan)."}, {"step_en": "Open the designated disbursement account for living-allowance payouts; tuition pays directly to the training provider.", "step_ms": "Buka akaun bank ditetapkan bagi pengeluaran elaun sara hidup; yuran dibayar terus kepada pusat latihan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Managed per training-provider intake cycle under updated Jan 2026 fee caps on smart.ptpk.gov.my.", "notes_ms": "Diuruskan mengikut kitaran ambilan penyedia latihan berdasarkan kadar yuran baharu Jan 2026 di smart.ptpk.gov.my."}]'::jsonb else deadlines end
where slug = 'ptpk-skill-training-loan'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Rakyat Digital Global Learning Pass (3-Month Free Coursera)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pas Pembelajaran Global Rakyat Digital (3 Bulan Coursera Percuma)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Government-funded 3-month Coursera pass for Malaysians covering 10,000+ courses and industry certificates from Google, IBM, Meta and Yale across AI, Cloud, Data and Cybersecurity.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pas Coursera percuma selama 3 bulan tajaan kerajaan untuk rakyat Malaysia merangkumi 10,000+ kursus dan sijil industri daripada Google, IBM, Meta dan Yale dalam AI, Awan, Data dan Keselamatan Siber.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then '25,000-license rolling waitlist. License will be revoked if you do not finish the mandatory intro course within 14 days of activation.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Senarai menunggu berkala untuk 25,000 lesen. Lesen akan ditarik balik jika kursus pengenalan wajib tidak ditamatkan dalam 14 hari.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register on rakyatdigital.gov.my and log in using your MyDigital ID.", "step_ms": "Daftar di rakyatdigital.gov.my dan log masuk menggunakan MyDigital ID anda."}, {"step_en": "Join the Global Learning Pass waitlist and wait for your Coursera invite email.", "step_ms": "Sertai senarai menunggu Pas Pembelajaran Global dan tunggu e-mel jemputan Coursera."}, {"step_en": "Accept the invite using the same email and complete the mandatory ''Understanding Digital Transformation'' course within 14 days to keep your 3-month access active.", "step_ms": "Terima jemputan menggunakan e-mel sama dan tamatkan kursus wajib ''Understanding Digital Transformation'' dalam 14 hari untuk mengekalkan akses 3 bulan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "WAITLIST_ROLLING", "open_date": null, "close_date": null, "relative_days_limit": 14, "typical_months": [], "notes_en": "Rolling waitlist; once activated, complete the mandatory starter module within 14 days to retain full 3-month Coursera access.", "notes_ms": "Senarai menunggu berkala; selepas diaktifkan, tamatkan modul pengenalan wajib dalam 14 hari untuk kekalkan akses penuh 3 bulan."}]'::jsonb else deadlines end
where slug = 'rakyat-digital-coursera-pass'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'AI Untuk Rakyat 2.0 Certificate + 3 Months Free AI Tools' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Sijil AI Untuk Rakyat 2.0 + 3 Bulan Langganan Alat AI Percuma' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'National self-paced AI literacy certification (6 modules including Agentic AI & Cloud untuk Rakyat). Malaysian youths aged 18–30 who complete all modules unlock 3 months of free AI tools including Google Gemini Enterprise and YTL IlmuChat.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pensijilan literasi AI kebangsaan secara kendiri (6 modul termasuk Agentic AI & Cloud untuk Rakyat). Belia Malaysia berumur 18–30 tahun yang tamat semua modul layak mendapat 3 bulan alat AI percuma termasuk Google Gemini Enterprise dan YTL IlmuChat.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'The core certification is open to all Malaysians, while the complimentary 3-month AI tool bundle and Youth AI Contest apply specifically to citizens aged 18–30.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pensijilan asas terbuka kepada semua rakyat Malaysia, manakala pakej alat AI percuma 3 bulan dan Pertandingan AI Belia khusus untuk warganegara berumur 18–30 tahun.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit rakyatdigital.gov.my and register an account with your MyKad details.", "step_ms": "Layari rakyatdigital.gov.my dan daftar akaun menggunakan maklumat MyKad."}, {"step_en": "Complete all 6 self-paced AI Untuk Rakyat 2.0 modules (~4 hours total) to download your digital certificate.", "step_ms": "Tamatkan kesemua 6 modul kendiri AI Untuk Rakyat 2.0 (~4 jam) untuk muat turun sijil digital."}, {"step_en": "Youths aged 18–30 can claim the 3-month complimentary AI tool passes directly from the rewards dashboard.", "step_ms": "Belia berumur 18–30 tahun boleh menebus pas alat AI percuma 3 bulan terus di papan pemuka ganjaran."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced learning modules and digital certificates are open year-round.", "notes_ms": "Modul pembelajaran kendiri dan sijil digital dibuka sepanjang tahun."}, {"type": "FIXED_DATE", "open_date": null, "close_date": "2027-01-18", "relative_days_limit": null, "typical_months": [1], "notes_en": "Youth AI Innovation Contest submission window closes 18 January 2027.", "notes_ms": "Tempoh penyertaan Pertandingan Inovasi AI Belia ditutup pada 18 Januari 2027."}]'::jsonb else deadlines end
where slug = 'ai-untuk-rakyat-2'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Yayasan Peneraju Industry Certification Financing (Tech, Accounting & Finance)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pembiayaan Sijil Profesional Yayasan Peneraju (Teknologi, Akaun & Kewangan)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Flexible financing scheme (up to full certification cost) for Bumiputera talents pursuing globally recognized certifications in Cloud, Cybersecurity, AI, Data, ACCA, ICAEW and Finance.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Skim pembiayaan fleksibel (sehingga kos penuh pensijilan) untuk bakat Bumiputera yang mengambil sijil profesional diiktiraf global dalam Awan, Keselamatan Siber, AI, Data, ACCA, ICAEW dan Kewangan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Courses operate on quarterly seat quotas. Once a quarter fills, applications pause until the next quarterly cycle opens.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Kursus tertakluk kepada kuota tempat suku tahunan. Apabila penuh, permohonan dibuka semula pada suku tahun berikutnya.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Browse open Technology, Accounting and Finance courses at peneraju.org/courses.", "step_ms": "Semak kursus Teknologi, Perakaunan dan Kewangan yang dibuka di peneraju.org/courses."}, {"step_en": "Check the Approved Training Partner (ATP) entry criteria and submit your online application before quarterly quotas fill.", "step_ms": "Semak syarat kemasukan Rakan Latihan Diluluskan (ATP) dan hantar permohonan sebelum kuota suku tahunan penuh."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "QUARTERLY_QUOTA", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 4, 7, 10], "notes_en": "Courses open in quarterly cohorts and close automatically once seat quotas are filled.", "notes_ms": "Kursus dibuka mengikut kohort suku tahunan dan ditutup sebaik kuota tempat dipenuhi."}]'::jsonb else deadlines end
where slug = 'yayasan-peneraju-tech-pro-certs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Google Career Certificates Scholarship (Gemilang Malaysia)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Biasiswa Sijil Kerjaya Google (Gemilang Malaysia)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Sponsored Coursera scholarships for job-ready Google Career Certificates (IT Support, Data Analytics, Cybersecurity, UX Design, Project Management, AI Essentials) plus access to the Gemilang Malaysia Employer Consortium.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Biasiswa Coursera tajaan penuh untuk Sijil Kerjaya Google (Sokongan IT, Analitik Data, Keselamatan Siber, Reka Bentuk UX, Pengurusan Projek, AI) berserta akses ke Konsortium Majikan Gemilang Malaysia.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Scholarships are distributed in batches via local NGO and university partners rather than directly by Google.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Biasiswa diagihkan secara berkumpulan melalui NGO tempatan dan universiti rakan kongsi, bukan terus daripada Google.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit grow.google/intl/en_my/certificates/ and select an active Malaysian scholarship distribution partner (such as Yayasan Tunku Abdul Rahman or Women in Tech).", "step_ms": "Layari grow.google/intl/en_my/certificates/ dan pilih rakan pengagih biasiswa Malaysia yang aktif (seperti Yayasan Tunku Abdul Rahman atau Women in Tech)."}, {"step_en": "Submit the partner application form and complete your certificate track within the allocated license period.", "step_ms": "Hantar borang permohonan rakan kongsi dan tamatkan trek sijil dalam tempoh lesen yang diberikan."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "INTAKE_BASED", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [2, 5, 8, 11], "notes_en": "Scholarship batches open periodically through local Malaysian partner organizations.", "notes_ms": "Kumpulan biasiswa dibuka secara berkala melalui organisasi rakan kongsi tempatan Malaysia."}]'::jsonb else deadlines end
where slug = 'google-career-certificates-gemilang-my'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'AWS Student Rewards ($100 Exam Voucher + 12-Mo Skill Builder)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Ganjaran Pelajar AWS (Baucar Peperiksaan $100 + 12 Bln Skill Builder)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Verified higher-ed students (18+) unlock 12 months of AWS Skill Builder immediately, then earn $30 AWS credits and a free $100 AWS Foundational Certification exam voucher (Cloud Practitioner or AI Practitioner) by completing Builder Center badges.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pelajar IPT yang disahkan (18+) menerima 12 bulan AWS Skill Builder serta-merta, diikuti kredit AWS $30 dan baucar peperiksaan Pensijilan Asas AWS bernilai $100 (Cloud/AI Practitioner) selepas melengkapkan lencana Builder Center.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Requires students to be aged 18+ and actively enrolled at an accredited higher-education institution. Exam voucher unlocks after earning 21 eligible Builder Center badges.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terbuka kepada pelajar berumur 18+ yang berdaftar aktif di IPT diiktiraf. Baucar peperiksaan dibuka selepas mengumpul 21 lencana Builder Center.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Create an AWS Builder ID at builder.aws.com and verify your university enrollment through SheerID.", "step_ms": "Cipta AWS Builder ID di builder.aws.com dan sahkan status pelajar universiti anda melalui SheerID."}, {"step_en": "Activate your free 12-month AWS Skill Builder subscription, then complete 7, 14 and 21 badges to unlock credits and your $100 Foundational exam voucher.", "step_ms": "Aktifkan langganan percuma 12 bulan AWS Skill Builder, kemudian lengkapkan 7, 14 dan 21 lencana untuk menebus kredit serta baucar peperiksaan $100."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round for SheerID-verified higher-education students; rewards unlock as you complete badges.", "notes_ms": "Dibuka sepanjang tahun untuk pelajar IPT yang disahkan SheerID; ganjaran dibuka mengikut lencana yang disiapkan."}]'::jsonb else deadlines end
where slug = 'aws-student-rewards-builder-center'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Oracle University Free OCI, AI & Agentic AI Certifications' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pensijilan Percuma Oracle University (OCI, AI & Agentic AI)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free official training paths and proctored online certification exams for Oracle Cloud Infrastructure (OCI) Foundations, OCI AI Foundations, Oracle Agentic AI Foundations, Multicloud and OCI Architect Associate.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Latihan rasmi dan peperiksaan pensijilan dalam talian 100% percuma untuk Oracle Cloud Infrastructure (OCI) Foundations, OCI AI Foundations, Oracle Agentic AI Foundations, Multicloud dan OCI Architect Associate.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Foundations exams are permanently free; Associate-level free offers can rotate seasonally. Check the exam fee indicator before scheduling.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Peperiksaan tahap Foundations percuma sepanjang masa; tawaran percuma tahap Associate boleh berubah mengikut musim.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Sign up for a free Oracle MyLearn account at mylearn.oracle.com.", "step_ms": "Daftar akaun percuma Oracle MyLearn di mylearn.oracle.com."}, {"step_en": "Enroll in any free Foundations or OCI Architect Associate learning path and take the official exam directly inside MyLearn.", "step_ms": "Sertai mana-mana trek pembelajaran Foundations atau OCI Architect Associate percuma dan duduki peperiksaan rasmi terus di MyLearn."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced courses and free Foundations exams are available year-round.", "notes_ms": "Kursus kendiri dan peperiksaan percuma tahap Foundations tersedia sepanjang tahun."}]'::jsonb else deadlines end
where slug = 'oracle-oci-ai-free-certifications'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MongoDB Associate Developer / DBA Certification ($150 Free Voucher)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pensijilan MongoDB Associate Developer / DBA (Baucar Percuma $150)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Students verified through the GitHub Student Developer Pack receive a 100% free proctored MongoDB Associate Certification exam voucher (worth USD $150) plus $50 in MongoDB Atlas credits.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pelajar yang disahkan melalui GitHub Student Developer Pack layak menerima baucar peperiksaan pensijilan MongoDB Associate 100% percuma (bernilai USD $150) berserta kredit MongoDB Atlas bernilai $50.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'You must complete the full MongoDB University learning path before the free $150 exam voucher unlocks.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Anda mesti melengkapkan keseluruhan laluan pembelajaran MongoDB University sebelum baucar peperiksaan $150 dibuka.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Verify your active student status on the GitHub Student Developer Pack first.", "step_ms": "Sahkan status pelajar aktif anda pada GitHub Student Developer Pack terlebih dahulu."}, {"step_en": "Link your GitHub account at mongodb.com/students and complete the official Associate Developer or DBA learning path.", "step_ms": "Pautkan akaun GitHub anda di mongodb.com/students dan tamatkan laluan pembelajaran rasmi Associate Developer atau DBA."}, {"step_en": "Redeem your 100% free exam voucher code and book your online proctored exam.", "step_ms": "Tebus kod baucar peperiksaan 100% percuma anda dan tempah peperiksaan dalam talian."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round for students with an active GitHub Student Developer Pack.", "notes_ms": "Dibuka sepanjang tahun untuk pelajar yang memiliki GitHub Student Developer Pack aktif."}]'::jsonb else deadlines end
where slug = 'mongodb-associate-student-cert'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Microsoft Applied Skills (Free) & Academic Certification Pricing' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Microsoft Applied Skills (Percuma) & Harga Akademik Peperiksaan' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Earn 100% free live-lab Microsoft Applied Skills credentials across Azure, AI, Security and Power Platform, plus automatic Malaysia-eligible academic discounts on official role-based exams (AZ-900, AZ-104, AI-900, PL-300).' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Dapatkan kelayakan makmal langsung Microsoft Applied Skills secara 100% percuma dalam Azure, AI, Keselamatan dan Power Platform, berserta diskaun akademik rasmi (layak di Malaysia) untuk peperiksaan seperti AZ-900, AZ-104, AI-900 dan PL-300.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Academic pricing is verified annually via Microsoft Learn; Applied Skills assessments require no exam fee and are open to everyone.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Harga akademik perlu disahkan setiap tahun di Microsoft Learn; penilaian Applied Skills percuma tanpa yuran peperiksaan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Sign in to learn.microsoft.com/en-us/credentials/ and verify your student status in your Certification Profile using your .edu.my email.", "step_ms": "Log masuk ke learn.microsoft.com/en-us/credentials/ dan sahkan status pelajar dalam Profil Pensijilan menggunakan e-mel .edu.my."}, {"step_en": "Take any Microsoft Applied Skills live-lab assessment at RM0 or book Pearson VUE exams with academic pricing auto-applied at checkout.", "step_ms": "Ambil penilaian makmal langsung Microsoft Applied Skills secara RM0 atau tempah peperiksaan Pearson VUE dengan harga akademik secara automatik."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Available year-round; student academic verification renews every 12 months.", "notes_ms": "Tersedia sepanjang tahun; pengesahan akademik pelajar diperbaharui setiap 12 bulan."}]'::jsonb else deadlines end
where slug = 'microsoft-applied-skills-academic-certs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'freeCodeCamp & Foundational C# with Microsoft Certifications' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pensijilan freeCodeCamp & Foundational C# Bersama Microsoft' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free project-based developer certifications covering Full-Stack Web, Python, Data Analysis, Information Security and the official Foundational C# with Microsoft exam credential.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pensijilan pembangun berasaskan projek 100% percuma merangkumi Web Full-Stack, Python, Analitik Data, Keselamatan Maklumat dan kelayakan rasmi Foundational C# bersama Microsoft.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Requires completing all 5 capstone projects per track (or passing the timed C# exam) to unlock each verified certificate.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Memerlukan penyiapan 5 projek akhir bagi setiap trek (atau lulus peperiksaan C# bermasa) untuk mendapatkan sijil.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Create a free account at freecodecamp.org/learn and pick a certification track.", "step_ms": "Cipta akaun percuma di freecodecamp.org/learn dan pilih trek pensijilan."}, {"step_en": "Complete the required projects (or link Microsoft Learn trophies for the C# exam) to claim your verifiable certificate URL.", "step_ms": "Siapkan projek wajib (atau pautkan trofi Microsoft Learn untuk peperiksaan C#) bagi menuntut pautan sijil rasmi."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced and completely free year-round with no enrollment deadlines.", "notes_ms": "Pembelajaran kendiri dan percuma sepanjang tahun tanpa tarikh tutup."}]'::jsonb else deadlines end
where slug = 'freecodecamp-microsoft-csharp-certs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'MICPA Student Sponsorship Programme (SSP, Accounting)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program Tajaan Pelajar MICPA (SSP, Perakaunan)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Sponsors eligible Accounting degree students across 16 Malaysian universities for up to 3 MICPA × CA ANZ professional qualifying subjects, paired with an internship placement and conditional full-time job offer.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Menaja pelajar Ijazah Perakaunan yang layak di 16 universiti Malaysia sehingga 3 subjek kelayakan profesional MICPA × CA ANZ, berserta penempatan latihan industri dan tawaran kerja bersyarat.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Open to Malaysian Accounting undergraduates at recognized local universities; sponsoring firms conduct interviews for internship and job placement.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Terbuka kepada pelajar Ijazah Perakaunan warganegara Malaysia di universiti tempatan diiktiraf; firma penaja akan mengadakan sesi temuduga.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Confirm your university is among the 16 MICPA-recognized Malaysian campuses (including UiTM, UM, UKM, UTM, USM, UPM, UUM, IIUM, MMU, TAR UMT and UTAR).", "step_ms": "Pastikan universiti anda tersenarai antara 16 kampus Malaysia diiktiraf MICPA (termasuk UiTM, UM, UKM, UTM, USM, UPM, UUM, IIUM, MMU, TAR UMT dan UTAR)."}, {"step_en": "Apply via your accounting faculty coordinator or micpa.com.my with your latest transcript (min CGPA 3.35) and MUET result (min Band 3).", "step_ms": "Mohon melalui penyelaras fakulti perakaunan atau micpa.com.my berserta transkrip terkini (min CGPA 3.35) dan keputusan MUET (min Band 3)."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [2, 3, 8, 9], "notes_en": "Aligns with semester intakes and MICPA exam registration windows at partner universities.", "notes_ms": "Selaras dengan pengambilan semester dan tempoh pendaftaran peperiksaan MICPA di universiti rakan kongsi."}]'::jsonb else deadlines end
where slug = 'micpa-student-sponsorship-programme'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'ACCA Accelerate Programme (Discounted Registration & Waived Fees)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Program ACCA Accelerate (Diskaun Pendaftaran & Pengecualian Yuran)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Partner-university fast-track for Accounting & Finance undergraduates offering discounted ACCA initial registration, waived annual subscription fees while studying and deferred exemption fees.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Laluan pantas di universiti rakan kongsi untuk pelajar Ijazah Perakaunan & Kewangan yang menawarkan diskaun pendaftaran awal ACCA, pengecualian yuran langganan tahunan semasa belajar dan penangguhan yuran pengecualian.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Typically requires Year 2/3 (or Sem 5+) enrollment with min CGPA ~3.0 at an ACCA Accelerate partner university in Malaysia.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Lazimnya memerlukan status pelajar Tahun 2/3 (atau Sem 5+) dengan min CGPA ~3.0 di universiti rakan kongsi ACCA Accelerate Malaysia.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check with your university accounting department for your campus ACCA Accelerate promo code.", "step_ms": "Semak dengan jabatan perakaunan universiti anda untuk mendapatkan kod promosi ACCA Accelerate kampus."}, {"step_en": "Register online at accaglobal.com/my using the Accelerate code and upload your student status letter and latest transcript.", "step_ms": "Daftar dalam talian di accaglobal.com/my menggunakan kod Accelerate serta muat naik surat pengesahan pelajar dan transkrip."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "INTAKE_BASED", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [3, 9, 10], "notes_en": "Campus registration drives typically run once per semester with ACCA Malaysia.", "notes_ms": "Pendaftaran kampus lazimnya dijalankan setiap semester bersama ACCA Malaysia."}]'::jsonb else deadlines end
where slug = 'acca-accelerate-malaysia'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'CFA Program Student & Access Scholarships (Exam Reduced to $400–$600)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Biasiswa Pelajar & Akses Program CFA (Yuran Dikurangkan ke $400–$600)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Major fee reductions for finance and business students taking the CFA exam: Access Scholarship cuts fees to USD $400 (any university, need-based) while Student Scholarship cuts fees to USD $600 at CFA-affiliated universities.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pengurangan yuran besar untuk pelajar kewangan dan perniagaan yang menduduki peperiksaan CFA: Biasiswa Akses mengurangkan yuran ke USD $400 (mana-mana universiti, berdasarkan keperluan) manakala Biasiswa Pelajar ke USD $600 di universiti rakan CFA.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Never register and pay for a CFA exam while a scholarship application is pending. Doing so automatically voids your scholarship application.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Jangan daftar atau bayar peperiksaan CFA semasa permohonan biasiswa masih diproses kerana ia akan membatalkan permohonan secara automatik.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Check whether your university is a CFA Institute University Affiliation partner (for Student Scholarship) or apply directly to the need-based Access Scholarship.", "step_ms": "Semak sama ada universiti anda ialah rakan gabungan CFA Institute (untuk Biasiswa Pelajar) atau mohon terus Biasiswa Akses berdasarkan keperluan kewangan."}, {"step_en": "Do NOT register for the exam before submitting your scholarship application. Wait for the award decision first.", "step_ms": "JANGAN daftar peperiksaan sebelum menghantar permohonan biasiswa. Tunggu keputusan kelulusan terlebih dahulu."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "FIXED_DATE", "open_date": "2027-02-09", "close_date": "2027-03-02", "relative_days_limit": null, "typical_months": [2, 3], "notes_en": "Next Access Scholarship window (for Nov 2027 exams) runs 9 Feb – 2 Mar 2027.", "notes_ms": "Tempoh Biasiswa Akses seterusnya (untuk peperiksaan Nov 2027) dibuka pada 9 Feb – 2 Mac 2027."}, {"type": "RECURRING_ANNUAL", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7], "notes_en": "Student Scholarship cycle runs annually from 1 Sep to 15 Jul at CFA-affiliated universities.", "notes_ms": "Kitaran Biasiswa Pelajar dibuka setiap tahun dari 1 Sep hingga 15 Jul di universiti rakan CFA."}]'::jsonb else deadlines end
where slug = 'cfa-program-student-access-scholarships'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'PMI Student Membership & CAPM Certification Discount' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Keahlian Pelajar PMI & Diskaun Pensijilan CAPM' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Full-time degree/diploma students pay only USD $26/year for PMI Student Membership, unlocking up to 30% off the CAPM (Certified Associate in Project Management) exam plus free PMBOK Guide PDF downloads.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pelajar sepenuh masa diploma/ijazah hanya membayar USD $26/tahun untuk Keahlian Pelajar PMI, membuka diskaun sehingga 30% untuk peperiksaan CAPM serta muat turun PDF PMBOK Guide percuma.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'CAPM exam requires 23 hours of project management education (can be met via a university course or PMI online module).' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Peperiksaan CAPM memerlukan 23 jam pendidikan pengurusan projek (boleh dipenuhi melalui kursus universiti atau modul dalam talian PMI).' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit pmi.org/membership/student and create a PMI account.", "step_ms": "Layari pmi.org/membership/student dan cipta akaun PMI."}, {"step_en": "Verify full-time enrollment at an accredited college or university to unlock the USD $26 student membership rate and member exam pricing.", "step_ms": "Sahkan pendaftaran sepenuh masa di IPT diiktiraf untuk menikmati kadar keahlian pelajar USD $26 dan harga peperiksaan ahli."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Student membership and member exam discounts are available year-round.", "notes_ms": "Keahlian pelajar dan diskaun peperiksaan ahli tersedia sepanjang tahun."}]'::jsonb else deadlines end
where slug = 'pmi-student-membership-capm'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'SOLIDWORKS SkillForce (Free CSWA Exam + CAD License for Interns)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'SOLIDWORKS SkillForce (Peperiksaan CSWA & Lesen CAD Percuma)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Malaysian engineering and CAD students (18+) with a confirmed internship offer receive a free CSWA (Certified SOLIDWORKS Associate) exam voucher worth USD $99 plus free 3DEXPERIENCE SOLIDWORKS Premium for their 3–6 month internship.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pelajar kejuruteraan dan CAD di Malaysia (18+) dengan surat tawaran latihan industri layak menerima baucar peperiksaan CSWA percuma bernilai USD $99 serta lesen 3DEXPERIENCE SOLIDWORKS Premium sepanjang tempoh LI 3–6 bulan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Requires an active internship offer letter (Latihan Industri); students aged 18+ at Malaysian engineering/TVET institutions qualify.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Memerlukan surat tawaran Latihan Industri yang sah; terbuka kepada pelajar berumur 18+ di IPT/TVET Malaysia.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit IME Technology''s SOLIDWORKS SkillForce page (cadcam.com.my) or the SOLIDWORKS SkillForce portal.", "step_ms": "Layari halaman SOLIDWORKS SkillForce IME Technology (cadcam.com.my) atau portal SOLIDWORKS SkillForce."}, {"step_en": "Submit your student ID and official internship offer letter (3–6 months duration) to receive your license and CSWA exam voucher.", "step_ms": "Hantar kad pelajar dan surat tawaran latihan industri rasmi (tempoh 3–6 bulan) untuk menerima lesen serta baucar peperiksaan CSWA."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Apply once you receive your official internship offer letter.", "notes_ms": "Mohon sebaik sahaja anda menerima surat tawaran latihan industri rasmi."}]'::jsonb else deadlines end
where slug = 'solidworks-skillforce-cswa-my'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Huawei ICT Academy Free Courses & HCIA Exam Vouchers' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Kursus Percuma Akademi ICT Huawei & Baucar Peperiksaan HCIA' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Access 250+ free networking, 5G, Cloud, AI and Cybersecurity courses on Huawei Talent Online. Students at partner Malaysian universities can also claim free HCIA Pearson VUE exam vouchers through campus academies and Huawei ICT Competition tracks.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Akses 250+ kursus percuma rangkaian, 5G, Awan, AI dan Keselamatan Siber di Huawei Talent Online. Pelajar di universiti rakan kongsi Malaysia juga boleh menebus baucar peperiksaan HCIA Pearson VUE percuma melalui akademi kampus.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Online courses and completion certificates are free for everyone, while free Pearson VUE HCIA exam vouchers depend on partner-university quotas or competition milestones.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Kursus dalam talian dan sijil penyertaan percuma untuk semua, manakala baucar peperiksaan HCIA Pearson VUE percuma tertakluk kepada kuota universiti rakan kongsi.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register a student account on Huawei Talent Online (e.huawei.com/en/talent/).", "step_ms": "Daftar akaun pelajar di Huawei Talent Online (e.huawei.com/en/talent/)."}, {"step_en": "Associate your account with your Malaysian university''s Huawei ICT Academy (or join the annual Huawei ICT Competition) to unlock free HCIA exam voucher allocations.", "step_ms": "Pautkan akaun anda dengan Akademi ICT Huawei universiti Malaysia anda (atau sertai Pertandingan ICT Huawei tahunan) untuk baucar peperiksaan HCIA percuma."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced training is open year-round; campus voucher batches and Huawei ICT Competition open each academic year.", "notes_ms": "Latihan kendiri dibuka sepanjang tahun; agihan baucar kampus dan Pertandingan ICT Huawei dibuka setiap tahun akademik."}]'::jsonb else deadlines end
where slug = 'huawei-ict-academy-hcia'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Google Skillshop Certifications (Google Ads, GA4 & Digital Marketing)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pensijilan Google Skillshop (Google Ads, GA4 & Pemasaran Digital)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free official Google certifications covering Google Ads (Search, Display, Video, Measurement), Google Analytics 4 (GA4) and Fundamentals of Digital Marketing, widely recognized for marketing, business and mass comm resumes.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pensijilan rasmi Google 100% percuma merangkumi Google Ads (Search, Display, Video), Google Analytics 4 (GA4) dan Asas Pemasaran Digital, sangat diiktiraf untuk resume pemasaran, perniagaan dan komunikasi massa.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Google Ads and GA4 certifications stay valid for 1 year and can be renewed for free online.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pensijilan Google Ads dan GA4 sah selama 1 tahun dan boleh diperbaharui secara percuma dalam talian.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Sign in to skillshop.withgoogle.com using any Google account.", "step_ms": "Log masuk ke skillshop.withgoogle.com menggunakan mana-mana akaun Google."}, {"step_en": "Complete the free learning path and pass the online assessment (80% passing score) to download your official certificate.", "step_ms": "Tamatkan modul pembelajaran percuma dan lulus penilaian dalam talian (markah lulus 80%) untuk muat turun sijil rasmi."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced training and certification exams are free year-round.", "notes_ms": "Latihan kendiri dan peperiksaan pensijilan percuma sepanjang tahun."}]'::jsonb else deadlines end
where slug = 'google-skillshop-ads-ga4-certs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'HubSpot Academy Certifications (Inbound Marketing, SEO & CRM)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pensijilan HubSpot Academy (Pemasaran Inbound, SEO & CRM)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free, LinkedIn-embeddable industry certifications covering Inbound Marketing, Content Marketing, SEO, Social Media Strategy, Digital Advertising and Sales/CRM operations.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Pensijilan industri percuma yang boleh dipaut terus ke LinkedIn merangkumi Pemasaran Inbound, Pemasaran Kandungan, SEO, Strategi Media Sosial, Pengiklanan Digital dan operasi Jualan/CRM.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Some tracks require a brief practical submission (e.g., building a sample workflow in a free HubSpot sandbox) before the badge is issued.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sesetengah trek memerlukan latihan praktikal ringkas dalam akaun percubaan percuma HubSpot sebelum sijil dikeluarkan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Sign up for a free HubSpot Academy account at academy.hubspot.com.", "step_ms": "Daftar akaun percuma HubSpot Academy di academy.hubspot.com."}, {"step_en": "Choose a certification course, complete the short video lessons with practical exercises and pass the online exam to add the badge to LinkedIn.", "step_ms": "Pilih kursus pensijilan, tonton pelajaran video ringkas dan latihan praktikal, kemudian lulus peperiksaan untuk tambah lencana ke LinkedIn."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round with unlimited free course access and exam retakes.", "notes_ms": "Dibuka sepanjang tahun dengan akses kursus dan ulangan peperiksaan percuma."}]'::jsonb else deadlines end
where slug = 'hubspot-academy-marketing-crm-certs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Forage Free Virtual Job Simulations (Law, Finance & Consulting)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Simulasi Kerja Maya Percuma Forage (Undang-Undang, Kewangan & Perundingan)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free self-paced virtual work simulations built with top global firms including Clifford Chance, Linklaters, JPMorgan, BCG, PwC and Deloitte, earning verified completion certificates you can list on your resume and LinkedIn.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Simulasi tugasan kerja maya kendiri 100% percuma bersama firma global terkemuka termasuk Clifford Chance, Linklaters, JPMorgan, BCG, PwC dan Deloitte, lengkap dengan sijil pengesahan untuk resume dan LinkedIn.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Simulations count as verified extracurricular / virtual experience certificates rather than formal employment; list them under Certifications or Virtual Experience on your CV.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Simulasi diiktiraf sebagai sijil pengalaman maya dan bukan pekerjaan rasmi; senaraikan di bawah bahagian Pensijilan atau Pengalaman Maya pada resume.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Create a free student account at theforage.com and filter simulations by Law, Banking, Consulting or Tech.", "step_ms": "Cipta akaun pelajar percuma di theforage.com dan tapis simulasi mengikut Undang-Undang, Perbankan, Perundingan atau Teknologi."}, {"step_en": "Complete the guided real-world tasks (typically 3–6 hours) and compare your work with model answers to unlock your official certificate.", "step_ms": "Siapkan tugasan dunia sebenar berpandu (lazimnya 3–6 jam) dan bandingkan jawapan contoh untuk mendapatkan sijil rasmi."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round with unlimited free simulations and self-paced deadlines.", "notes_ms": "Dibuka sepanjang tahun dengan akses simulasi percuma tanpa had."}]'::jsonb else deadlines end
where slug = 'forage-virtual-job-simulations'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'WIPO Academy DL-101 Intellectual Property Certificate (UN)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Sijil Harta Intelek WIPO Academy DL-101 (Pertubuhan Bangsa-Bangsa Bersatu)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free official United Nations (WIPO) general course on Intellectual Property covering copyright, patents, trademarks and industrial designs, ideal for Law, Engineering, Tech and Creative students.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Kursus umum Harta Intelek rasmi Pertubuhan Bangsa-Bangsa Bersatu (WIPO) 100% percuma merangkumi hak cipta, paten, cap dagangan dan reka bentuk industri, sesuai untuk pelajar Undang-Undang, Kejuruteraan, Teknologi dan Kreatif.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'DL-101 runs in scheduled multi-week sessions multiple times per year; register early before each session closes.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Kursus DL-101 dijalankan mengikut sesi berjadual beberapa kali setahun; daftar awal sebelum sesi ditutup.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register a free account on the WIPO eLearning Center (welc.wipo.int).", "step_ms": "Daftar akaun percuma di WIPO eLearning Center (welc.wipo.int)."}, {"step_en": "Enroll in the free DL-101 General Course on Intellectual Property during an open session and pass the final online exam to download your UN certificate.", "step_ms": "Daftar kursus percuma DL-101 General Course on Intellectual Property semasa sesi dibuka dan lulus peperiksaan akhir dalam talian untuk muat turun sijil PBB."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "INTAKE_BASED", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 4, 7, 10], "notes_en": "Multiple free global sessions open every year on the WIPO eLearning Center.", "notes_ms": "Beberapa sesi global percuma dibuka setiap tahun di WIPO eLearning Center."}]'::jsonb else deadlines end
where slug = 'wipo-academy-dl101-ip-cert'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'WHO Academy Free Public Health & Clinical Certificates' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Sijil Kesihatan Awam & Klinikal Percuma Akademi WHO' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free self-paced courses and verifiable World Health Organization certificates covering infection prevention, clinical emergencies, mental health and global public health, tailored for Medical, Nursing, Pharmacy and Allied Health students.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Kursus kendiri dan sijil rasmi Pertubuhan Kesihatan Sedunia (WHO) 100% percuma merangkumi kawalan jangkitan, kecemasan klinikal, kesihatan mental dan kesihatan awam, sesuai untuk pelajar Perubatan, Kejururawatan, Farmasi dan Sains Kesihatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'WHO transitioned many OpenWHO tracks into the unified WHO Academy platform. Use your real full name on signup so certificates match your CV.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'WHO telah menyatukan banyak kursus OpenWHO ke platform WHO Academy. Gunakan nama penuh sebenar semasa pendaftaran bagi paparan sijil.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Sign up for a free learner account on the WHO Academy platform (whoacademy.org).", "step_ms": "Daftar akaun pelajar percuma di platform WHO Academy (whoacademy.org)."}, {"step_en": "Complete any accredited health module and pass the end-of-course assessment to claim your official WHO digital certificate.", "step_ms": "Tamatkan mana-mana modul kesihatan dan lulus penilaian akhir kursus untuk mendapatkan sijil digital rasmi WHO."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced health courses and certificates are free year-round.", "notes_ms": "Kursus kesihatan kendiri dan sijil dibuka secara percuma sepanjang tahun."}]'::jsonb else deadlines end
where slug = 'who-academy-openwho-health-certs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'NIDA Good Clinical Practice (GCP) Research Certification' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pensijilan Amalan Klinikal Baik (GCP) NIDA untuk Penyelidikan' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free 12-module Good Clinical Practice (GCP) certificate from the US National Institute on Drug Abuse (NIH), widely accepted for clinical attachments, hospital ethics submissions and Medical, Pharmacy, Biomedical and Psychology FYPs.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Sijil Amalan Klinikal Baik (GCP) 12 modul percuma daripada Institut Kebangsaan NIH AS, diiktiraf secara meluas untuk latihan klinikal, kelulusan etika hospital, serta Projek Tahun Akhir (FYP) Perubatan, Farmasi, Bioperubatan dan Psikologi.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'GCP certificate is valid for 3 years. Note that some Malaysian clinical trials specifically require MOH Malaysia GCP; check with your supervisor if conducting an interventional hospital trial.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Sijil GCP ini sah selama 3 tahun. Sesetengah kajian klinikal tempatan memerlukan GCP KKM Malaysia; semak dengan penyelia jika melibatkan kajian intervensi hospital.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Register a free account at gcp.nidatraining.org.", "step_ms": "Daftar akaun percuma di gcp.nidatraining.org."}, {"step_en": "Complete all 12 Good Clinical Practice modules (~6 hours total) and score at least 80% on each quiz to download your 3-year GCP certificate.", "step_ms": "Tamatkan kesemua 12 modul Good Clinical Practice (~6 jam) dan capai sekurang-kurangnya 80% bagi setiap kuiz untuk muat turun sijil GCP sah 3 tahun."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced online training open 24/7 year-round; certificate valid for 3 years.", "notes_ms": "Latihan dalam talian kendiri dibuka sepanjang tahun; sijil sah selama 3 tahun."}]'::jsonb else deadlines end
where slug = 'nida-good-clinical-practice-gcp'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'UNICEF Agora Free UN Courses & Certificates (Education, Psych & Health)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Kursus & Sijil Percuma PBB UNICEF Agora (Pendidikan, Psikologi & Kesihatan)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free self-paced courses with official UNICEF certificates covering child psychology, inclusive education, nutrition, public health, M&E and humanitarian work, great for Education, Psychology, Social Science and Health majors.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Kursus kendiri 100% percuma berserta sijil rasmi UNICEF merangkumi psikologi kanak-kanak, pendidikan inklusif, pemakanan, kesihatan awam dan kerja kemanusiaan, sesuai untuk pelajar Pendidikan, Psikologi, Sains Sosial dan Kesihatan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Select ''Guest / Public'' during login. UNICEF staff SSO is only for internal UN employees.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Pilih pilihan ''Guest / Public'' semasa log masuk. Pautan SSO staf UNICEF khusus untuk kakitangan PBB sahaja.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit agora.unicef.org and register as a Guest / Public Learner for free.", "step_ms": "Layari agora.unicef.org dan daftar secara percuma sebagai Pelajar Awam / Tetamu."}, {"step_en": "Browse the open catalogue, complete the self-paced modules and assessment to download your UNICEF certificate.", "step_ms": "Pilih kursus daripada katalog terbuka, tamatkan modul dan penilaian, kemudian muat turun sijil UNICEF anda."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round with hundreds of free self-paced UN courses.", "notes_ms": "Dibuka sepanjang tahun dengan ratusan kursus kendiri PBB percuma."}]'::jsonb else deadlines end
where slug = 'unicef-agora-un-certificates'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Esri Training MOOCs (Free GIS Certificates + Temporary ArcGIS Access)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'MOOC Latihan Esri (Sijil GIS Percuma + Akses Sementara ArcGIS)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then 'Free 4-to-6-week guided MOOCs in Spatial Data Science, Cartography, Imagery and GIS, including free temporary ArcGIS Pro / Online software access during the course and an official Esri certificate upon completion.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Kursus MOOC berpandu 4 hingga 6 minggu percuma dalam Sains Data Ruangan, Kartografi, Imej Satelit dan GIS, termasuk akses perisian ArcGIS Pro / Online percuma sepanjang kursus serta sijil rasmi Esri.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Temporary ArcGIS software access is active only while your registered MOOC session is running. Complete all sections before the final week closes.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Akses perisian ArcGIS sementara hanya aktif sepanjang tempoh sesi MOOC berlangsung. Siapkan semua tugasan sebelum minggu terakhir ditutup.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit esri.com/training/mooc/ and create a free Esri account.", "step_ms": "Layari esri.com/training/mooc/ dan cipta akaun Esri percuma."}, {"step_en": "Register for an upcoming 4–6 week MOOC session, complete the weekly hands-on ArcGIS exercises and download your official Esri certificate.", "step_ms": "Daftar untuk sesi MOOC 4–6 minggu yang akan datang, siapkan latihan praktikal ArcGIS mingguan dan muat turun sijil rasmi Esri."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "INTAKE_BASED", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [1, 2, 4, 8, 9, 10], "notes_en": "Guided MOOC cohorts run several times per year. Check esri.com/training/mooc/ for the next start date.", "notes_ms": "Kohort MOOC berpandu berjalan beberapa kali setahun. Semak tarikh mula seterusnya di esri.com/training/mooc/."}]'::jsonb else deadlines end
where slug = 'esri-training-gis-moocs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Unity Learn Pathways Badges & Free Unity Student Plan' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Lencana Laluan Unity Learn & Pelan Pelajar Unity Percuma' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free portfolio-ready training pathways (Unity Essentials, Creative Core, Junior Programmer, VR/AR) with verifiable digital badges, paired with the free Unity Student software plan via SheerID for Multimedia, Game Dev and CS students.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Laluan latihan portfolio 100% percuma (Unity Essentials, Creative Core, Junior Programmer, VR/AR) berserta lencana digital yang disahkan, digabungkan dengan pelan perisian Unity Student percuma melalui SheerID untuk pelajar Multimedia, Pembangunan Permainan dan Sains Komputer.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Unity Learn Pathways and verifiable badges are 100% free; formal Pearson VUE Unity Certified User/Associate exams are paid separately.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Laluan Unity Learn dan lencana disahkan adalah 100% percuma; peperiksaan formal Pearson VUE Unity Certified User/Associate berbayar secara berasingan.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Create a free Unity ID at learn.unity.com and enroll in a guided Pathway (Essentials, Creative Core or Junior Programmer).", "step_ms": "Cipta Unity ID percuma di learn.unity.com dan sertai Laluan berpandu (Essentials, Creative Core atau Junior Programmer)."}, {"step_en": "Complete the hands-on 3D/C# projects to earn your verifiable badge; optionally verify student status via SheerID for the Unity Student Plan.", "step_ms": "Siapkan projek praktikal 3D/C# untuk memperoleh lencana disahkan; sahkan status pelajar melalui SheerID jika mahu Pelan Pelajar Unity."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced Unity Learn pathways are free year-round.", "notes_ms": "Laluan pembelajaran kendiri Unity Learn percuma sepanjang tahun."}]'::jsonb else deadlines end
where slug = 'unity-learn-pathways-student-plan'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Canva Design School Official Free Certifications' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pensijilan Rasmi Percuma Canva Design School' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '100% free short courses and official Canva certificates covering Graphic Design Essentials, Marketing with Canva, Presentations and AI-assisted visual communication, ideal for Creative, Mass Comm, Marketing and Education students.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Kursus ringkas dan sijil rasmi Canva 100% percuma merangkumi Asas Reka Bentuk Grafik, Pemasaran bersama Canva, Pembentangan dan komunikasi visual AI, sesuai untuk pelajar Kreatif, Komunikasi Massa, Pemasaran dan Pendidikan.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Design School courses and certificates are free on standard Canva accounts without needing Canva Pro.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Kursus dan sijil Design School percuma pada akaun Canva biasa tanpa memerlukan langganan Canva Pro.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Visit canva.com/designschool/ and sign in with any free Canva account.", "step_ms": "Layari canva.com/designschool/ dan log masuk menggunakan mana-mana akaun Canva percuma."}, {"step_en": "Complete a certification track (~1–2 hours) and pass the short quiz to unlock your shareable Canva certificate badge.", "step_ms": "Tamatkan trek pensijilan (~1–2 jam) dan lulus kuiz ringkas untuk mendapatkan lencana sijil Canva."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Self-paced design courses and certificates are free year-round.", "notes_ms": "Kursus reka bentuk kendiri dan sijil percuma sepanjang tahun."}]'::jsonb else deadlines end
where slug = 'canva-design-school-certs'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

update public.benefits
set
  title_en = case when strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0 then 'Autodesk Education Plan (Free AutoCAD, Revit, Fusion & Maya)' else title_en end,
  title_ms = case when strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0 then 'Pelan Pendidikan Autodesk (AutoCAD, Revit, Fusion & Maya Percuma)' else title_ms end,
  summary_en = case when strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0 then '1-year renewable 100% free professional license for AutoCAD, Revit, Fusion, Civil 3D, Inventor, 3ds Max and Maya for verified university and TVET students, essential for Engineering, Architecture, Quantity Surveying and Interior Design.' else summary_en end,
  summary_ms = case when strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0 then 'Lesen profesional 100% percuma (diperbaharui setiap tahun) untuk AutoCAD, Revit, Fusion, Civil 3D, Inventor, 3ds Max dan Maya bagi pelajar IPT dan TVET yang disahkan, wajib untuk pelajar Kejuruteraan, Seni Bina, Ukur Bahan dan Reka Bentuk Dalaman.' else summary_ms end,
  warnings_en = case when strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0 then 'Educational licenses are strictly for academic learning and portfolio work (not commercial client jobs) and renew yearly while enrolled.' else warnings_en end,
  warnings_ms = case when strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0 then 'Lesen pendidikan khusus untuk pembelajaran akademik dan portfolio sahaja (bukan kerja komersial) dan boleh diperbaharui setiap tahun semasa masih belajar.' else warnings_ms end,
  application_steps = case when strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0 then '[{"step_en": "Create an Autodesk account at autodesk.com/education/edu-software/overview using your university email.", "step_ms": "Cipta akaun Autodesk di autodesk.com/education/edu-software/overview menggunakan e-mel universiti anda."}, {"step_en": "Verify your active enrollment through SheerID (upload your dated student card or confirmation letter) to unlock 1-year free downloads across all Autodesk suites.", "step_ms": "Sahkan pendaftaran aktif anda melalui SheerID (muat naik kad pelajar bertarikh atau surat pengesahan) untuk muat turun percuma selama 1 tahun bagi semua perisian Autodesk."}]'::jsonb else application_steps end,
  deadlines = case when strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0 then '[{"type": "ALWAYS_OPEN", "open_date": null, "close_date": null, "relative_days_limit": null, "typical_months": [], "notes_en": "Open year-round; renew your SheerID eligibility every 12 months while still enrolled.", "notes_ms": "Dibuka sepanjang tahun; perbaharui pengesahan SheerID setiap 12 bulan selagi masih belajar."}]'::jsonb else deadlines end
where slug = 'autodesk-education-cad-bim-plan'
  and (
    strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
    or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
    or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
    or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
    or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
    or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
    or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
    or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0
  );

-- Fallback sweep for value highlights, checklist items, or rows not in seed_benefits.json
update public.benefits
set
  title_en = replace(replace(replace(replace(title_en, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  title_ms = replace(replace(replace(replace(title_ms, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  summary_en = replace(replace(replace(replace(summary_en, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  summary_ms = replace(replace(replace(replace(summary_ms, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  value_highlight = replace(replace(replace(replace(value_highlight, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  value_highlight_ms = case when value_highlight_ms is not null then replace(replace(replace(replace(value_highlight_ms, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ',') else null end,
  warnings_en = case when warnings_en is not null then replace(replace(replace(replace(warnings_en, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ',') else null end,
  warnings_ms = case when warnings_ms is not null then replace(replace(replace(replace(warnings_ms, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ',') else null end,
  application_steps = (replace(replace(replace(replace(application_steps::text, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','))::jsonb,
  deadlines = (replace(replace(replace(replace(deadlines::text, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','))::jsonb
where
  strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
  or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
  or strpos(coalesce(summary_en, ''), chr(8212)) > 0 or strpos(coalesce(summary_en, ''), chr(183)) > 0
  or strpos(coalesce(summary_ms, ''), chr(8212)) > 0 or strpos(coalesce(summary_ms, ''), chr(183)) > 0
  or strpos(coalesce(value_highlight, ''), chr(8212)) > 0 or strpos(coalesce(value_highlight, ''), chr(183)) > 0
  or strpos(coalesce(value_highlight_ms, ''), chr(8212)) > 0 or strpos(coalesce(value_highlight_ms, ''), chr(183)) > 0
  or strpos(coalesce(warnings_en, ''), chr(8212)) > 0 or strpos(coalesce(warnings_en, ''), chr(183)) > 0
  or strpos(coalesce(warnings_ms, ''), chr(8212)) > 0 or strpos(coalesce(warnings_ms, ''), chr(183)) > 0
  or strpos(coalesce(application_steps::text, ''), chr(8212)) > 0 or strpos(coalesce(application_steps::text, ''), chr(183)) > 0
  or strpos(coalesce(deadlines::text, ''), chr(8212)) > 0 or strpos(coalesce(deadlines::text, ''), chr(183)) > 0;

update public.checklist_items
set
  title_en = replace(replace(replace(replace(title_en, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  title_ms = replace(replace(replace(replace(title_ms, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  description_en = replace(replace(replace(replace(description_en, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ','),
  description_ms = replace(replace(replace(replace(description_ms, ' ' || chr(8212) || ' ', ', '), chr(8212), ', '), ' ' || chr(183) || ' ', ', '), chr(183), ',')
where
  strpos(coalesce(title_en, ''), chr(8212)) > 0 or strpos(coalesce(title_en, ''), chr(183)) > 0
  or strpos(coalesce(title_ms, ''), chr(8212)) > 0 or strpos(coalesce(title_ms, ''), chr(183)) > 0
  or strpos(coalesce(description_en, ''), chr(8212)) > 0 or strpos(coalesce(description_en, ''), chr(183)) > 0
  or strpos(coalesce(description_ms, ''), chr(8212)) > 0 or strpos(coalesce(description_ms, ''), chr(183)) > 0;

commit;
