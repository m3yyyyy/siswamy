export type CareerTrack =
  | "TECH_CLOUD"
  | "FINANCE_AUDIT"
  | "ENGINEERING"
  | "GOV_GLC";

export type EmployerWatermarkKey =
  | "petronas"
  | "maybank"
  | "grab"
  | "shell"
  | "shopee"
  | "big4"
  | "intel"
  | "khazanah"
  | "tnb"
  | "celcomdigi"
  | "cimb"
  | "mystep";

export interface InternshipOpportunity {
  slug: string;
  company: string;
  logoSrc?: string;
  logoSrcDark?: string;
  logoDarkInvert?: boolean;
  watermarkKey: EmployerWatermarkKey;
  programEn: string;
  programMs: string;
  track: CareerTrack;
  trackLabelEn: string;
  trackLabelMs: string;
  allowanceEn: string;
  allowanceMs: string;
  intakeEn: string;
  intakeMs: string;
  workModeEn: string;
  workModeMs: string;
  location: string;
  status: "OPEN" | "ROLLING" | "SEASONAL";
  summaryEn: string;
  summaryMs: string;
  highlightsEn: string[];
  highlightsMs: string[];
  officialUrl: string;
}

export const INTERNSHIPS_DATA: InternshipOpportunity[] = [
  {
    slug: "petronas-industrial-training",
    company: "PETRONAS",
    logoSrc: "/logos/petronas-pesp-scholarship.png",
    watermarkKey: "petronas",
    programEn: "Industrial Training (LI) Programme",
    programMs: "Program Latihan Industri (LI)",
    track: "ENGINEERING",
    trackLabelEn: "Engineering / Tech",
    trackLabelMs: "Kejuruteraan / Tech",
    allowanceEn: "RM1,200 to RM1,500/mo allowance",
    allowanceMs: "Elaun RM1,200 hingga RM1,500/bln",
    intakeEn: "Jan - Dec / Multi-Intake",
    intakeMs: "Jan - Dis / Pelbagai Sesi",
    workModeEn: "On-site / Hybrid",
    workModeMs: "Pejabat / Hibrid",
    location: "KLCC, Kerteh, Bintulu, Melaka",
    status: "OPEN",
    summaryEn:
      "Structured 3 to 8 month industrial training across engineering, geoscience, cloud/IT and corporate functions.",
    summaryMs:
      "Latihan industri berstruktur 3 hingga 8 bulan merangkumi kejuruteraan, geosains, IT/awan dan korporat.",
    highlightsEn: [
      "Open to Malaysian Diploma and Degree students (CGPA 3.00+ preferred)",
      "Assigned dedicated supervisor and structured technical project",
      "Strong pipeline into PETRONAS Graduate Employability (GEES)",
    ],
    highlightsMs: [
      "Terbuka kepada pelajar Diploma dan Ijazah Malaysia (PNGK 3.00+ diutamakan)",
      "Penyelia khusus dan projek teknikal berstruktur",
      "Laluan kukuh ke program siswazah PETRONAS (GEES)",
    ],
    officialUrl: "https://www.petronas.com/careers/students-graduates",
  },
  {
    slug: "maybank-global-banking-tech",
    company: "Maybank",
    logoSrc: "/logos/career-maybank.png",
    logoSrcDark: "/logos/career-maybank-dark.png",
    watermarkKey: "maybank",
    programEn: "Global Banking & Tech Internship",
    programMs: "Latihan Industri Perbankan & Teknologi",
    track: "FINANCE_AUDIT",
    trackLabelEn: "Finance / IT",
    trackLabelMs: "Kewangan / IT",
    allowanceEn: "RM1,500+/mo + Fast-Track Graduate Role",
    allowanceMs: "RM1,500+/bln + Laluan Pantas Siswazah",
    intakeEn: "Year-round / Multi-Intake",
    intakeMs: "Sepanjang Tahun",
    workModeEn: "Hybrid",
    workModeMs: "Hibrid",
    location: "Menara Maybank, Kuala Lumpur",
    status: "ROLLING",
    summaryEn:
      "Hands-on placements across Global Banking, Risk, Data Analytics, Cybersecurity and Digital Channels.",
    summaryMs:
      "Penempatan praktikal dalam Perbankan Global, Risiko, Analitik Data, Keselamatan Siber dan Saluran Digital.",
    highlightsEn: [
      "Direct feeder into Global Maybank Apprentice Programme (GMAP)",
      "Hybrid work arrangement for most headquarters tech and analytics teams",
      "Minimum 12 weeks duration for university LI credit",
    ],
    highlightsMs: [
      "Laluan terus ke Global Maybank Apprentice Programme (GMAP)",
      "Mod kerja hibrid bagi kebanyakan pasukan teknologi dan analitik HQ",
      "Tempoh minimum 12 minggu untuk kredit LI universiti",
    ],
    officialUrl: "https://maybankjobs.com/",
  },
  {
    slug: "grab-malaysia-tech-data",
    company: "Grab Malaysia",
    watermarkKey: "grab",
    programEn: "Software, Data & Ops Internships",
    programMs: "Latihan Industri Perisian, Data & Operasi",
    track: "TECH_CLOUD",
    trackLabelEn: "Tech & AI",
    trackLabelMs: "Tech & AI",
    allowanceEn: "RM2,000+/mo + Laptop Provided",
    allowanceMs: "RM2,000+/bln + Komputer Riba Disediakan",
    intakeEn: "Jan, May & Sep Intakes",
    intakeMs: "Sesi Jan, Mei & Sep",
    workModeEn: "Hybrid",
    workModeMs: "Hibrid",
    location: "Petaling Jaya, Selangor",
    status: "OPEN",
    summaryEn:
      "Product engineering, data analytics, business operations and marketing internships at Grab Malaysia HQ.",
    summaryMs:
      "Latihan industri kejuruteraan produk, analitik data, operasi perniagaan dan pemasaran di HQ Grab Malaysia.",
    highlightsEn: [
      "Work laptop provided for the duration of the internship",
      "Real production ownership with regional Southeast Asia teams",
      "Competitive allowance with Grab credits and team perks",
    ],
    highlightsMs: [
      "Komputer riba kerja disediakan sepanjang tempoh latihan",
      "Penglibatan projek sebenar bersama pasukan serantau Asia Tenggara",
      "Elaun kompetitif beserta kredit Grab dan faedah pasukan",
    ],
    officialUrl: "https://www.grab.careers/en/my-internships/",
  },
  {
    slug: "shell-malaysia-assessed-internship",
    company: "Shell Malaysia",
    logoSrc: "/logos/career-shell.png",
    watermarkKey: "shell",
    programEn: "Shell Assessed Internship Programme",
    programMs: "Program Latihan Industri Dinilai Shell",
    track: "ENGINEERING",
    trackLabelEn: "Engineering / Business",
    trackLabelMs: "Kejuruteraan / Perniagaan",
    allowanceEn: "RM1,800 to RM2,200/mo allowance",
    allowanceMs: "Elaun RM1,800 hingga RM2,200/bln",
    intakeEn: "Seasonal (4-6 mo early)",
    intakeMs: "Bermusim (4-6 bln awal)",
    workModeEn: "Hybrid / Site",
    workModeMs: "Hibrid / Tapak",
    location: "Cyberjaya, KL, Miri, Kota Kinabalu",
    status: "SEASONAL",
    summaryEn:
      "Assessed 10 to 12 week internship designed to convert top performers directly into the Shell Graduate Programme.",
    summaryMs:
      "Latihan industri dinilai selama 10 hingga 12 minggu dengan peluang serapan terus ke Shell Graduate Programme.",
    highlightsEn: [
      "Formal mid-point and final assessment for full-time graduate offer",
      "Roles across IT, Finance Operations, Commercial and Engineering",
      "Strong mentorship from senior technical and business leads",
    ],
    highlightsMs: [
      "Penilaian pertengahan dan akhir untuk tawaran kerja tetap siswazah",
      "Peranan merangkumi IT, Operasi Kewangan, Komersial dan Kejuruteraan",
      "Bimbingan rapat daripada ketua teknikal dan perniagaan kanan",
    ],
    officialUrl: "https://www.shell.com.my/about-us/careers/early-careers/assessed-internships.html",
  },
  {
    slug: "shopee-malaysia-apprentice",
    company: "Shopee Malaysia",
    watermarkKey: "shopee",
    programEn: "Tech, Product & E-Commerce Internship",
    programMs: "Latihan Industri Tech, Produk & E-Dagang",
    track: "TECH_CLOUD",
    trackLabelEn: "Tech & E-Commerce",
    trackLabelMs: "Tech & E-Dagang",
    allowanceEn: "RM1,500 to RM2,000/mo allowance",
    allowanceMs: "Elaun RM1,500 hingga RM2,000/bln",
    intakeEn: "Year-round / Multi-Intake",
    intakeMs: "Sepanjang Tahun",
    workModeEn: "On-site / Hybrid",
    workModeMs: "Pejabat / Hibrid",
    location: "Mid Valley Southpoint, Kuala Lumpur",
    status: "ROLLING",
    summaryEn:
      "Fast-paced placements in Business Intelligence, Operations, Campaign Marketing and Software Engineering.",
    summaryMs:
      "Penempatan pantas dalam Kepintaran Perniagaan, Operasi, Pemasaran Kempen dan Kejuruteraan Perisian.",
    highlightsEn: [
      "Direct exposure to high-volume e-commerce data and SQL/Python workflows",
      "Accessible by KTM / LRT Abdullah Hukum",
      "Fast interview turnaround for 3 to 6 month LI students",
    ],
    highlightsMs: [
      "Pendedahan terus kepada data e-dagang berskala besar dan SQL/Python",
      "Mudah diakses melalui KTM / LRT Abdullah Hukum",
      "Proses temuduga pantas untuk pelajar LI 3 hingga 6 bulan",
    ],
    officialUrl: "https://careers.shopee.com.my/early-careers",
  },
  {
    slug: "big4-audit-advisory-tech",
    company: "Big 4 (PwC, EY, Deloitte, KPMG)",
    watermarkKey: "big4",
    programEn: "Audit, Tax & Technology Consulting LI",
    programMs: "LI Audit, Cukai & Perundingan Teknologi",
    track: "FINANCE_AUDIT",
    trackLabelEn: "Audit / Consulting",
    trackLabelMs: "Audit / Perundingan",
    allowanceEn: "RM1,200 to RM1,600/mo + OT / Claims",
    allowanceMs: "RM1,200 hingga RM1,600/bln + Tuntutan",
    intakeEn: "Jan - Mar & Jul - Sep",
    intakeMs: "Jan - Mac & Jul - Sep",
    workModeEn: "Hybrid / Client Site",
    workModeMs: "Hibrid / Lokasi Klien",
    location: "KL Sentral, Bandar Utama, Damansara",
    status: "OPEN",
    summaryEn:
      "Structured accounting, tax, risk assurance and cloud/cyber advisory internships across Malaysia's Big 4 firms.",
    summaryMs:
      "Latihan industri berstruktur dalam perakaunan, cukai, risiko dan khidmat nasihat awan/siber di firma Big 4 Malaysia.",
    highlightsEn: [
      "High conversion rate to full-time Associate roles upon graduation",
      "Counts toward professional body experience (ACCA, MICPA, ICAEW)",
      "Transport and meal claims during client fieldwork",
    ],
    highlightsMs: [
      "Kadar serapan tinggi ke jawatan Associate sepenuh masa selepas graduasi",
      "Diiktiraf untuk pengalaman badan profesional (ACCA, MICPA, ICAEW)",
      "Tuntutan pengangkutan dan makan semasa tugasan klien",
    ],
    officialUrl: "https://www.pwc.com/my/en/careers/internships.html",
  },
  {
    slug: "intel-malaysia-engineering-it",
    company: "Intel Malaysia",
    watermarkKey: "intel",
    programEn: "Semiconductor, Hardware & Software Intern",
    programMs: "Latihan Industri Semikonduktor, Perkakasan & Perisian",
    track: "TECH_CLOUD",
    trackLabelEn: "Semiconductor / IT",
    trackLabelMs: "Semikonduktor / IT",
    allowanceEn: "RM1,800 to RM2,400/mo allowance",
    allowanceMs: "Elaun RM1,800 hingga RM2,400/bln",
    intakeEn: "Year-round (6-8 mo)",
    intakeMs: "Sepanjang Tahun (6-8 bln)",
    workModeEn: "On-site / Hybrid",
    workModeMs: "Pejabat / Hibrid",
    location: "Bayan Lepas, Penang & Kulim, Kedah",
    status: "ROLLING",
    summaryEn:
      "Deep technical internships in IC design, validation, embedded systems, automation and enterprise IT.",
    summaryMs:
      "Latihan industri teknikal mendalam dalam reka bentuk IC, pengesahan, sistem terbenam, automasi dan IT perusahaan.",
    highlightsEn: [
      "One of the highest technical intern allowances in northern Malaysia",
      "Ideal for Electrical, Electronic, Computer Science and Mechatronics students",
      "Hands-on lab and silicon validation exposure",
    ],
    highlightsMs: [
      "Antara elaun pelatih teknikal tertinggi di utara Malaysia",
      "Sesuai untuk pelajar Kejuruteraan Elektrik, Elektronik, Sains Komputer dan Mekatronik",
      "Pendedahan makmal dan pengesahan silikon secara langsung",
    ],
    officialUrl: "https://jobs.intel.com/en/internships",
  },
  {
    slug: "khazanah-nasional-internship",
    company: "Khazanah Nasional",
    logoSrc: "/logos/career-khazanah.png",
    logoSrcDark: "/logos/career-khazanah-dark.png",
    watermarkKey: "khazanah",
    programEn: "Investments & Corporate Internship",
    programMs: "Latihan Industri Pelaburan & Korporat",
    track: "FINANCE_AUDIT",
    trackLabelEn: "Investments / Strategy",
    trackLabelMs: "Pelaburan / Strategi",
    allowanceEn: "RM1,500 to RM2,000/mo allowance",
    allowanceMs: "Elaun RM1,500 hingga RM2,000/bln",
    intakeEn: "Mid & Year-End",
    intakeMs: "Pertengahan & Akhir Tahun",
    workModeEn: "Hybrid",
    workModeMs: "Hibrid",
    location: "KLCC, Kuala Lumpur",
    status: "SEASONAL",
    summaryEn:
      "Sovereign wealth fund internship covering financial modeling, sector research, sustainability and legal.",
    summaryMs:
      "Latihan industri dana kekayaan negara merangkumi pemodelan kewangan, penyelidikan sektor, kelestarian dan perundangan.",
    highlightsEn: [
      "Exposure to national strategic investments and GLC portfolio analysis",
      "Open to penultimate and final-year undergraduates",
      "Strong mentorship and networking with senior analysts",
    ],
    highlightsMs: [
      "Pendedahan kepada pelaburan strategik negara dan analisis portfolio GLC",
      "Terbuka kepada pelajar tahun kedua akhir dan tahun akhir",
      "Bimbingan dan rangkaian kukuh bersama penganalisis kanan",
    ],
    officialUrl: "https://career.khazanah.com.my/go/Internship/575744/",
  },
  {
    slug: "tnb-industrial-training",
    company: "Tenaga Nasional (TNB)",
    logoSrc: "/logos/career-tnb.png",
    logoDarkInvert: true,
    watermarkKey: "tnb",
    programEn: "Electrical, Grid & Digital IT LI",
    programMs: "LI Kejuruteraan Elektrik, Grid & IT Digital",
    track: "ENGINEERING",
    trackLabelEn: "Power / Engineering",
    trackLabelMs: "Tenaga / Kejuruteraan",
    allowanceEn: "RM800 to RM1,200/mo allowance",
    allowanceMs: "Elaun RM800 hingga RM1,200/bln",
    intakeEn: "Year-round / TNB Portal",
    intakeMs: "Sepanjang Tahun / Portal",
    workModeEn: "On-site",
    workModeMs: "Di Tapak / Pejabat",
    location: "Nationwide (Bangsar HQ & State Branches)",
    status: "ROLLING",
    summaryEn:
      "Nationwide industrial training placements across power generation, grid distribution, renewable energy and ICT.",
    summaryMs:
      "Penempatan latihan industri seluruh negara merangkumi penjanaan kuasa, pengagihan grid, tenaga boleh baharu dan ICT.",
    highlightsEn: [
      "Available in almost every Malaysian state including Kelantan, Sabah and Sarawak",
      "Accepts both Diploma and Degree LI applications",
      "Apply at least 2 to 3 months before your semester LI start date",
    ],
    highlightsMs: [
      "Tersedia di hampir semua negeri termasuk Kelantan, Sabah dan Sarawak",
      "Menerima permohonan LI peringkat Diploma dan Ijazah",
      "Mohon sekurang-kurangnya 2 hingga 3 bulan sebelum tarikh mula LI",
    ],
    officialUrl: "https://jobs.tnb.com.my/go/Internship-Application/2803901/",
  },
  {
    slug: "celcomdigi-axiata-digital",
    company: "CelcomDigi / Axiata",
    logoSrc: "/logos/career-celcomdigi.png",
    logoSrcDark: "/logos/career-celcomdigi-dark.png",
    watermarkKey: "celcomdigi",
    programEn: "Network, Cloud & Data Internship",
    programMs: "Latihan Industri Rangkaian, Awan & Data",
    track: "TECH_CLOUD",
    trackLabelEn: "Telco / Cloud",
    trackLabelMs: "Telko / Awan",
    allowanceEn: "RM1,200 to RM1,500/mo allowance",
    allowanceMs: "Elaun RM1,200 hingga RM1,500/bln",
    intakeEn: "Year-round / Multi-Intake",
    intakeMs: "Sepanjang Tahun",
    workModeEn: "Hybrid",
    workModeMs: "Hibrid",
    location: "Subang Jaya & KL Sentral",
    status: "ROLLING",
    summaryEn:
      "5G network operations, cloud infrastructure, cybersecurity and commercial analytics placements.",
    summaryMs:
      "Penempatan operasi rangkaian 5G, infrastruktur awan, keselamatan siber dan analitik komersial.",
    highlightsEn: [
      "Great fit for Network, IT, Cloud and Telco Engineering students",
      "Modern hybrid workspace with direct exposure to 5G and enterprise cloud",
      "Pathway to Axiata Young Talent Programme",
    ],
    highlightsMs: [
      "Sangat sesuai untuk pelajar Rangkaian, IT, Awan dan Kejuruteraan Telko",
      "Ruang kerja hibrid moden dengan pendedahan terus kepada 5G dan awan",
      "Laluan ke Program Bakat Muda Axiata",
    ],
    officialUrl: "https://corporate.celcomdigi.com/people/all-programmes",
  },
  {
    slug: "cimb-internship-programme",
    company: "CIMB",
    watermarkKey: "cimb",
    programEn: "CIMB Student Internship & Digital Track",
    programMs: "Latihan Industri Pelajar & Trek Digital CIMB",
    track: "FINANCE_AUDIT",
    trackLabelEn: "Banking / Digital",
    trackLabelMs: "Perbankan / Digital",
    allowanceEn: "RM1,200 to RM1,500/mo allowance",
    allowanceMs: "Elaun RM1,200 hingga RM1,500/bln",
    intakeEn: "Year-round / Multi-Intake",
    intakeMs: "Sepanjang Tahun",
    workModeEn: "Hybrid",
    workModeMs: "Hibrid",
    location: "KL Sentral, Kuala Lumpur",
    status: "ROLLING",
    summaryEn:
      "Placements in Group Technology, Islamic Banking, Treasury and Consumer Analytics across ASEAN's leading bank.",
    summaryMs:
      "Penempatan dalam Teknologi Kumpulan, Perbankan Islam, Perbendaharaan dan Analitik Pengguna.",
    highlightsEn: [
      "Feeder into The Complete Banker (TCB) graduate management programme",
      "Located right at KL Sentral transport hub",
      "Minimum 10 to 12 weeks for university credit",
    ],
    highlightsMs: [
      "Laluan ke program pengurusan siswazah The Complete Banker (TCB)",
      "Terletak terus di hab pengangkutan KL Sentral",
      "Minimum 10 hingga 12 minggu untuk kredit universiti",
    ],
    officialUrl: "https://www.cimb.com/en/careers/i-am/undergraduate.html",
  },
  {
    slug: "mystep-gov-glc-track",
    company: "MySTEP (Ministry of Finance)",
    logoSrc: "/logos/career-mystep.png",
    logoDarkInvert: true,
    watermarkKey: "mystep",
    programEn: "Short-Term Employment & Gov/GLC Track",
    programMs: "Program Pekerjaan Jangka Pendek Kerajaan & GLC",
    track: "GOV_GLC",
    trackLabelEn: "Government / GLC",
    trackLabelMs: "Kerajaan / GLC",
    allowanceEn: "RM1,700 (Diploma) to RM2,100/mo (Degree)",
    allowanceMs: "RM1,700 (Diploma) hingga RM2,100/bln (Ijazah)",
    intakeEn: "Year-round / MyFutureJobs",
    intakeMs: "Sepanjang Tahun / MyFutureJobs",
    workModeEn: "On-site",
    workModeMs: "Pejabat",
    location: "Putrajaya, KL & All States",
    status: "OPEN",
    summaryEn:
      "Government-backed contract placements for fresh graduates and final-semester completers across ministries and GLCs.",
    summaryMs:
      "Penempatan kontrak sokongan kerajaan untuk graduan baharu di kementerian, agensi kerajaan dan GLC.",
    highlightsEn: [
      "Includes EPF (KWSP) and SOCSO (PERKESO) statutory contributions",
      "Paid annual leave and medical leave entitlement",
      "Ideal bridge right after finishing final semester or LI",
    ],
    highlightsMs: [
      "Termasuk caruman berkanun KWSP dan PERKESO",
      "Kelayakan cuti tahunan berbayar dan cuti sakit",
      "Jambatan kerjaya terbaik sejurus tamat semester akhir atau LI",
    ],
    officialUrl: "https://myfuturejobs.gov.my/kerjaya-madani-2/",
  },
];
