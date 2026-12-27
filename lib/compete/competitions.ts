export type CompetitionTrack =
  | "TECH_AI"
  | "FINANCE_BIZ"
  | "ENGINEERING"
  | "MULTI_FACULTY";

export type CompetitionFormat = "ONLINE" | "HYBRID" | "PHYSICAL";
export type CompetitionStatus = "OPEN" | "UPCOMING" | "ANNUAL";

export interface CompetitionItem {
  id: string;
  slug: string;
  organizer: string;
  title_en: string;
  title_ms: string;
  highlight_en: string;
  highlight_ms: string;
  summary_en: string;
  summary_ms: string;
  track: CompetitionTrack;
  format: CompetitionFormat;
  status: CompetitionStatus;
  cycle_en: string;
  cycle_ms: string;
  team_en: string;
  team_ms: string;
  eligibility_en: string;
  eligibility_ms: string;
  steps_en: string[];
  steps_ms: string[];
  official_url: string;
  logo_src?: string;
  logo_dark_invert?: boolean;
  emblem_key?: "usm" | "um" | "nasa" | "dyson" | "mt3";
  featured?: boolean;
}

export const COMPETITIONS_DATA: CompetitionItem[] = [
  {
    id: "comp-huawei-ict",
    slug: "huawei-ict-competition-my",
    organizer: "Huawei Malaysia",
    title_en: "Huawei ICT Competition 2026–2027 (Cloud, Network, Computing)",
    title_ms: "Pertandingan ICT Huawei 2026–2027 (Awan, Rangkaian, Pengkomputeran)",
    highlight_en: "Global Finals in Shenzhen + Free HCIA Certs",
    highlight_ms: "Akhir Global di Shenzhen + Sijil HCIA Percuma",
    summary_en:
      "Flagship university ICT competition across Network, Cloud, and Computing tracks. Top Malaysian university teams win Huawei devices, free exam vouchers, and advance to the APAC Regional & Shenzhen Global Finals.",
    summary_ms:
      "Pertandingan ICT universiti utama merangkumi trek Rangkaian, Awan, dan Pengkomputeran. Pasukan terbaik Malaysia memenangi peranti Huawei, baucar peperiksaan percuma, dan mara ke Akhir APAC serta Shenzhen.",
    track: "TECH_AI",
    format: "HYBRID",
    status: "OPEN",
    cycle_en: "2026–2027 Cycle",
    cycle_ms: "Kitaran 2026–2027",
    team_en: "Team of 3",
    team_ms: "Pasukan 3 Orang",
    eligibility_en: "Full-time undergraduate & postgraduate students at Malaysian universities (Huawei ICT Academy partners & open tracks).",
    eligibility_ms: "Pelajar prasiswazah & pascasiswazah sepenuh masa di universiti Malaysia.",
    steps_en: [
      "Create an account on the Huawei Talent Portal and verify your university affiliation.",
      "Pick one Practice Track (Network, Cloud, or Computing) and complete the free online learning space.",
      "Sit the online Preliminary Exam to qualify for the National Final and APAC Regional round.",
    ],
    steps_ms: [
      "Daftar akaun di Portal Bakat Huawei dan sahkan universiti anda.",
      "Pilih satu Trek Latihan (Rangkaian, Awan, atau Pengkomputeran) dan lengkapkan modul dalam talian.",
      "Duduk Peperiksaan Saringan dalam talian untuk layak ke Peringkat Kebangsaan & Serantau APAC.",
    ],
    official_url: "https://e.huawei.com/en/talent/#/ict-academy/ict-competition/regional-competition",
    logo_src: "/logos/huawei-ict-academy-hcia.svg",
    featured: true,
  },
  {
    id: "comp-kitahack",
    slug: "kitahack-gdgoc-malaysia",
    organizer: "GDGoC Malaysia",
    title_en: "KitaHack Nationwide AI & Cloud Hackathon",
    title_ms: "Hackathon AI & Awan Kebangsaan KitaHack",
    highlight_en: "Cash Prizes + Google Mentorship & Workshops",
    highlight_ms: "Hadiah Tunai + Bimbingan Pakar Google",
    summary_en:
      "Nationwide collaboration across Malaysian Google Developer Groups on Campus chapters. Features hands-on Firebase, Flutter, Cloud, and Gemini API workshops leading into Demo Day & Google Solution Challenge prep.",
    summary_ms:
      "Kolaborasi kebangsaan seluruh kelab GDG on Campus di Malaysia dengan bengkel Firebase, Flutter, Cloud, dan Gemini API menuju Hari Demo serta persediaan Google Solution Challenge.",
    track: "TECH_AI",
    format: "HYBRID",
    status: "UPCOMING",
    cycle_en: "Q1 · Jan – Mar",
    cycle_ms: "S1 · Jan – Mac",
    team_en: "Team 2–4",
    team_ms: "Pasukan 2–4",
    eligibility_en: "All university & college students in Malaysia; beginners welcome via guided workshops.",
    eligibility_ms: "Terbuka kepada semua pelajar universiti & kolej di Malaysia; pemula dialu-alukan.",
    steps_en: [
      "Form a team of 2–4 students and register during the Q1 kickoff window.",
      "Attend free online/campus workshops covering Firebase, Cloud, and Gemini API.",
      "Submit your SDG-aligned prototype and pitch live if shortlisted for Demo Day.",
    ],
    steps_ms: [
      "Bentuk pasukan 2–4 pelajar dan daftar semasa fasa pelancaran S1.",
      "Sertai bengkel percuma merangkumi Firebase, Awan, dan Gemini API.",
      "Hantar prototaip berteraskan SDG dan bentang secara langsung jika terpilih ke Hari Demo.",
    ],
    official_url: "https://kitahack2026.my/",
    logo_src: "/logos/google-career-certificates-gemilang-my.png",
  },
  {
    id: "comp-vhack-usm",
    slug: "varsity-hackathon-vhack-usm",
    organizer: "USM Computer Science",
    title_en: "Varsity Hackathon (V HACK) Inter-University AI Track",
    title_ms: "Varsity Hackathon (V HACK) Trek AI Antara Universiti",
    highlight_en: "Up to RM17,000 Prize Pool",
    highlight_ms: "Dana Hadiah Sehingga RM17,000",
    summary_en:
      "Premier student-led international hackathon hosted by Universiti Sains Malaysia's Computer Science Society, drawing 50+ universities for preliminary online hacking and an in-person Grand Finale.",
    summary_ms:
      "Hackathon antarabangsa terkemuka anjuran Persatuan Sains Komputer USM yang menghimpunkan 50+ universiti melalui pusingan awal dalam talian dan Peringkat Akhir fizikal.",
    track: "TECH_AI",
    format: "HYBRID",
    status: "UPCOMING",
    cycle_en: "Mar – Apr",
    cycle_ms: "Mac – Apr",
    team_en: "Team 2–4",
    team_ms: "Pasukan 2–4",
    eligibility_en: "Undergraduate university and college students locally and internationally.",
    eligibility_ms: "Pelajar prasiswazah universiti dan kolej tempatan serta antarabangsa.",
    steps_en: [
      "Register your team when March intake opens on the official V HACK portal.",
      "Build and submit your case-study solution during the online Preliminary Round.",
      "Advance to the Final Round & Grand Finale D-Day in April to pitch to industry judges.",
    ],
    steps_ms: [
      "Daftar pasukan anda apabila pendaftaran Mac dibuka di portal rasmi V HACK.",
      "Bina dan hantar penyelesaian kajian kes pada Pusingan Saringan dalam talian.",
      "Mara ke Pusingan Akhir pada bulan April untuk pembentangan di hadapan juri industri.",
    ],
    official_url: "https://vhackusm.com/",
    emblem_key: "usm",
  },
  {
    id: "comp-umhackathon",
    slug: "umhackathon-universiti-malaya",
    organizer: "Universiti Malaya",
    title_en: "UMHackathon Software & AI Innovation Challenge",
    title_ms: "Cabaran Inovasi Perisian & AI UMHackathon",
    highlight_en: "Up to RM40,000 Pool (2 Domains)",
    highlight_ms: "Dana Sehingga RM40,000 (2 Domain)",
    summary_en:
      "One of Malaysia's largest student software hackathons hosted at FSKTM Universiti Malaya with 1,000+ participants, online preliminary screening, and a 2-day physical hacking finale.",
    summary_ms:
      "Antara hackathon perisian pelajar terbesar di Malaysia anjuran FSKTM Universiti Malaya dengan 1,000+ peserta, saringan dalam talian, dan pusingan akhir fizikal 2 hari.",
    track: "TECH_AI",
    format: "HYBRID",
    status: "UPCOMING",
    cycle_en: "Feb – May",
    cycle_ms: "Feb – Mei",
    team_en: "Team 2–4",
    team_ms: "Pasukan 2–4",
    eligibility_en: "Open to tertiary students from public and private universities across Malaysia.",
    eligibility_ms: "Terbuka kepada pelajar IPTA dan IPTS seluruh Malaysia.",
    steps_en: [
      "Register your team during the February registration period on umhackathon.org.",
      "Pick one of the announced challenge domains and submit your preliminary prototype in April.",
      "Compete onsite at FSKTM & KPS Auditorium, Universiti Malaya during the Final Round.",
    ],
    steps_ms: [
      "Daftar pasukan pada tempoh pendaftaran Februari di umhackathon.org.",
      "Pilih satu domain cabaran dan hantar prototaip awal pada bulan April.",
      "Bertanding secara fizikal di FSKTM & Auditorium KPS, Universiti Malaya pada Pusingan Akhir.",
    ],
    official_url: "https://umhackathon.org/",
    emblem_key: "um",
  },
  {
    id: "comp-cfa-research",
    slug: "cfa-research-challenge-malaysia",
    organizer: "CFA Society Malaysia",
    title_en: "CFA Institute Research Challenge Malaysia",
    title_ms: "Cabaran Penyelidikan Institut CFA Malaysia",
    highlight_en: "Bursa Equity Pitch + Industry Mentors",
    highlight_ms: "Analisis Ekuiti Bursa + Mentor Industri",
    summary_en:
      "Global equity research competition where university teams analyse an assigned Bursa Malaysia-listed company, write an institutional-grade investment report, and present to senior fund managers.",
    summary_ms:
      "Pertandingan penyelidikan ekuiti global di mana pasukan universiti menganalisis syarikat tersenarai di Bursa Malaysia, menulis laporan pelaburan, dan membentang kepada pengurus dana kanan.",
    track: "FINANCE_BIZ",
    format: "HYBRID",
    status: "ANNUAL",
    cycle_en: "Aug – Mar",
    cycle_ms: "Ogos – Mac",
    team_en: "Team 3–5",
    team_ms: "Pasukan 3–5",
    eligibility_en: "Full-time university students nominated through a faculty advisor (finance, accounting, economics, or business).",
    eligibility_ms: "Pelajar universiti sepenuh masa yang dicalonkan melalui penasihat fakulti.",
    steps_en: [
      "Approach your university finance/accounting faculty advisor before August registration closes.",
      "Attend the subject-company briefing and work with your assigned CFA industry mentor.",
      "Submit your written valuation report and defend your Buy/Hold/Sell call at the Local Final.",
    ],
    steps_ms: [
      "Hubungi penasihat fakulti kewangan/perakaunan sebelum pendaftaran Ogos ditutup.",
      "Hadiri taklimat syarikat sasaran bersama mentor industri CFA anda.",
      "Hantar laporan penilaian bertulis dan pertahankan saranan pelaburan anda di Peringkat Kebangsaan.",
    ],
    official_url: "https://www.cfasociety.org/malaysia/society-events/research-challenge",
    logo_src: "/logos/cfa-program-student-access-scholarships.png",
    logo_dark_invert: true,
  },
  {
    id: "comp-james-dyson",
    slug: "james-dyson-award-malaysia",
    organizer: "James Dyson Foundation",
    title_en: "James Dyson Award Malaysia (Product & Engineering Design)",
    title_ms: "Anugerah James Dyson Malaysia (Reka Bentuk & Kejuruteraan)",
    highlight_en: "RM27,360 National · RM162,999 Global",
    highlight_ms: "RM27,360 Kebangsaan · RM162,999 Global",
    summary_en:
      "International invention & engineering design competition challenging Malaysian design and engineering students to solve a real-world problem with a working prototype.",
    summary_ms:
      "Pertandingan reka cipta dan kejuruteraan antarabangsa yang mencabar pelajar Malaysia menyelesaikan masalah dunia sebenar menggunakan prototaip berfungsi.",
    track: "ENGINEERING",
    format: "ONLINE",
    status: "UPCOMING",
    cycle_en: "Mar – Jul",
    cycle_ms: "Mac – Jul",
    team_en: "Solo or Team",
    team_ms: "Individu / Pasukan",
    eligibility_en: "Current students or recent graduates (within 4 years) in engineering, industrial design, or product design.",
    eligibility_ms: "Pelajar semasa atau graduan baharu (dalam 4 tahun) bidang kejuruteraan atau reka bentuk produk.",
    steps_en: [
      "Document your design iteration process with photos, CAD renders, and a short working demo video.",
      "Submit your entry online via the James Dyson Award Malaysia portal between March and July.",
      "National winners earn RM27,360 and advance to the Dyson engineers' international shortlist.",
    ],
    steps_ms: [
      "Dokumentasikan proses prototaip bersama foto, lukisan CAD, dan video demo ringkas.",
      "Hantar penyertaan dalam talian melalui portal rasmi antara Mac hingga Julai.",
      "Pemenang kebangsaan menerima RM27,360 dan layak ke senarai pendek antarabangsa Dyson.",
    ],
    official_url: "https://www.jamesdysonaward.org/en-MY/",
    emblem_key: "dyson",
  },
  {
    id: "comp-aws-national-ai",
    slug: "aws-national-ai-competition-my",
    organizer: "AWS Malaysia",
    title_en: "AWS National AI Competition & CendekiAwan Challenge",
    title_ms: "Pertandingan AI Kebangsaan AWS & Cabaran CendekiAwan",
    highlight_en: "Bedrock Showcase + GenAI Certification",
    highlight_ms: "Pameran Bedrock + Sijil GenAI",
    summary_en:
      "National Malaysian university Generative AI challenge where teams complete self-paced AWS AI modules, prototype apps in AWS PartyRock, and advance to the live Amazon Bedrock stage.",
    summary_ms:
      "Cabaran AI Generatif universiti kebangsaan di mana pasukan melengkapkan modul AWS AI, membina aplikasi di AWS PartyRock, dan mara ke peringkat Amazon Bedrock.",
    track: "TECH_AI",
    format: "HYBRID",
    status: "ANNUAL",
    cycle_en: "Aug – Oct",
    cycle_ms: "Ogos – Okt",
    team_en: "Team of 5",
    team_ms: "Pasukan 5 Orang",
    eligibility_en: "Malaysian IPTA & IPTS undergraduate students across IT, engineering, and business faculties.",
    eligibility_ms: "Pelajar prasiswazah IPTA & IPTS merentasi fakulti IT, kejuruteraan, dan perniagaan.",
    steps_en: [
      "Assemble a team of 5 students and register during the August university call.",
      "Complete the async AWS CendekiAwan GenAI learning modules to unlock your completion badge.",
      "Submit your AWS PartyRock prototype to compete for the Top 5 Amazon Bedrock physical final.",
    ],
    steps_ms: [
      "Bentuk pasukan 5 pelajar dan daftar semasa panggilan universiti pada bulan Ogos.",
      "Lengkapkan modul pembelajaran GenAI AWS CendekiAwan untuk sijil penyertaan.",
      "Hantar prototaip AWS PartyRock untuk merebut tempat ke Peringkat Akhir Amazon Bedrock.",
    ],
    official_url: "https://aws.amazon.com/education/awseducate/",
    logo_src: "/logos/aws-student-rewards-builder-center.svg",
    logo_dark_invert: true,
  },
  {
    id: "comp-nasa-space-apps",
    slug: "nasa-space-apps-malaysia",
    organizer: "NASA Malaysia Hubs",
    title_en: "NASA Space Apps Challenge (KL, Penang, Kuching & Online)",
    title_ms: "Cabaran NASA Space Apps (KL, Pulau Pinang, Kuching & Dalam Talian)",
    highlight_en: "Global Open-Data Hackathon + NASA Awards",
    highlight_ms: "Hackathon Data Terbuka Global + Anugerah NASA",
    summary_en:
      "World's largest annual 48-hour hackathon using NASA open Earth & space datasets. Welcomes coders, scientists, designers, and storytellers across Malaysian local hubs.",
    summary_ms:
      "Hackathon tahunan 48 jam terbesar di dunia menggunakan data terbuka NASA. Terbuka kepada pengaturcara, saintis, pereka, dan pencerita di hab tempatan Malaysia.",
    track: "MULTI_FACULTY",
    format: "HYBRID",
    status: "ANNUAL",
    cycle_en: "Oct · 48 Hours",
    cycle_ms: "Okt · 48 Jam",
    team_en: "Team 1–6",
    team_ms: "Pasukan 1–6",
    eligibility_en: "Open to all university students from any faculty (no coding required for storytelling/science tracks).",
    eligibility_ms: "Terbuka kepada semua pelajar universiti daripada mana-mana fakulti.",
    steps_en: [
      "Sign up at spaceappschallenge.org and pick your nearest Malaysian Local Event hub.",
      "Browse the released NASA challenge statements and form a multidisciplinary team of 1–6.",
      "Submit your project demo within the 48-hour October sprint for Local & Global Nominee judging.",
    ],
    steps_ms: [
      "Daftar di spaceappschallenge.org dan pilih hab Acara Tempatan Malaysia berhampiran anda.",
      "Pilih pernyataan cabaran NASA dan bentuk pasukan pelbagai bidang (1–6 orang).",
      "Hantar demo projek dalam tempoh 48 jam pada Oktober untuk penilaian Tempatan & Global.",
    ],
    official_url: "https://www.spaceappschallenge.org/",
    emblem_key: "nasa",
  },
  {
    id: "comp-imagine-cup",
    slug: "microsoft-imagine-cup-my",
    organizer: "Microsoft",
    title_en: "Microsoft Imagine Cup Global Student AI Competition",
    title_ms: "Pertandingan AI Pelajar Global Microsoft Imagine Cup",
    highlight_en: "Up to USD $100,000 + Azure Credits",
    highlight_ms: "Sehingga USD $100,000 + Kredit Azure",
    summary_en:
      "Microsoft's premier global student startup & AI competition with free Azure for Students credits, mentorship from Microsoft engineers, and direct funding for winning student founders.",
    summary_ms:
      "Pertandingan startup & AI pelajar global anjuran Microsoft dengan kredit Azure for Students percuma, bimbingan jurutera Microsoft, dan dana pemenang.",
    track: "FINANCE_BIZ",
    format: "ONLINE",
    status: "ANNUAL",
    cycle_en: "Oct – May",
    cycle_ms: "Okt – Mei",
    team_en: "Team 1–4",
    team_ms: "Pasukan 1–4",
    eligibility_en: "Enrolled university students aged 18+ worldwide, including all Malaysian IPTA/IPTS students.",
    eligibility_ms: "Pelajar universiti berdaftar berumur 18+ termasuk semua pelajar IPTA/IPTS Malaysia.",
    steps_en: [
      "Register on imaginecup.microsoft.com with your student email to unlock Azure credits.",
      "Build an AI-powered MVP plus a 3-minute pitch deck solving a clear market problem.",
      "Advance through MVP, Semifinals, and World Championship stages for cash & mentorship.",
    ],
    steps_ms: [
      "Daftar di imaginecup.microsoft.com dengan emel pelajar untuk kredit Azure percuma.",
      "Bina MVP berkuasa AI beserta pembentangan 3 minit yang menyelesaikan masalah pasaran.",
      "Mara melalui peringkat MVP, Separuh Akhir, dan Akhir Dunia untuk hadiah tunai & mentor.",
    ],
    official_url: "https://imaginecup.microsoft.com/",
    logo_src: "/logos/microsoft-applied-skills-academic-certs.png",
  },
  {
    id: "comp-3mt-malaysia",
    slug: "national-three-minute-thesis-malaysia",
    organizer: "Malaysia 3MT",
    title_en: "National Three Minute Thesis (3MT) Postgraduate Championship",
    title_ms: "Kejohanan Tesis Tiga Minit (3MT) Kebangsaan Pascasiswazah",
    highlight_en: "National Research Pitch + Cash Prizes",
    highlight_ms: "Pembentangan Penyelidikan Kebangsaan + Tunai",
    summary_en:
      "Annual inter-university competition challenging Master's (research) and PhD candidates across Malaysia to explain their thesis impact in 3 minutes using one static slide.",
    summary_ms:
      "Pertandingan tahunan antara universiti yang mencabar calon Sarjana penyelidikan dan PhD membentangkan impak tesis mereka dalam 3 minit menggunakan satu slaid statik.",
    track: "MULTI_FACULTY",
    format: "PHYSICAL",
    status: "ANNUAL",
    cycle_en: "May – Oct",
    cycle_ms: "Mei – Okt",
    team_en: "Individual",
    team_ms: "Individu",
    eligibility_en: "Active PhD and research Master's students nominated through their university's internal 3MT heat.",
    eligibility_ms: "Pelajar PhD dan Sarjana penyelidikan aktif yang layak melalui saringan 3MT universiti masing-masing.",
    steps_en: [
      "Register for your university's internal 3MT heat (typically May–June via your IPS/IGS).",
      "Prepare a clear 3-minute jargon-free talk supported by a single static presentation slide.",
      "Top institutional winners represent their university at the National Malaysia 3MT Finals.",
    ],
    steps_ms: [
      "Daftar saringan 3MT dalaman universiti anda (kebiasaannya Mei–Jun melalui IPS/IGS).",
      "Sediakan ucapan 3 minit yang jelas tanpa jargon berat menggunakan satu slaid statik.",
      "Pemenang universiti akan mewakili institusi ke Peringkat Akhir 3MT Kebangsaan Malaysia.",
    ],
    official_url: "https://threeminutethesis.uq.edu.au/",
    emblem_key: "mt3",
  },
];
