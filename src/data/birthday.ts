export interface PhotoItem {
  id: string;
  src: string;
  caption: string;
  rotation?: number;
}

export interface StorySlide {
  id: string;
  title: string;
  caption: string;
  /** Opsional: indeks foto memory (1..6) atau path gambar */
  imageIndex?: number;
}

export interface ReasonItem {
  icon: string;
  title: string;
  text: string;
  /** Catatan kecil tambahan yang muncul saat baris ini diketuk */
  note?: string;
}

export type OutroLocation =
  | 'samudra'
  | 'gunung'
  | 'bintang'
  | 'hutan'
  | 'awan'
  | 'horizon';

export interface OutroSceneItem {
  id: string;
  /** Latar tempat sinematik yang akan dimainkan */
  location: OutroLocation;
  /** URL foto latar eksternal opsional (jika gagal dimuat otomatis fallback ke animasi) */
  imageUrl?: string;
  /** Kata kunci abstrak tipis di latar langit (mis. "samudra", "himalaya") */
  echoWord: string;
  /** Nama singkat lokasi/adegan di penanda bab */
  label: string;
  /** Baris lirik yang tampil di layar */
  lines: string[];
  /** Detik kemunculan relatif dari awal lagu untuk sinkronisasi otomatis */
  at?: number;
}

export interface BirthdayConfig {
  /** Nama panggilan atau nama lengkap penerima (tampil di judul pembuka & penutup) */
  name: string;
  /** Nama pengirim (tampil di bagian akhir surat & penutup) */
  fromName: string;
  /** Nomor WhatsApp pengirim untuk menerima reaksi (format 628xxx tanpa + atau spasi) */
  whatsappNumber?: string;
  /** Tanggal ulang tahun penerima (contoh: "1 Desember") */
  birthDate: string;
  /** Sandi 4 digit sebelum membuka website (kosongkan "" untuk menonaktifkan) */
  passcode?: string;
  /** Petunjuk singkat di bawah judul layar sandi */
  passcodeHint?: string;
  /** Tahun awal untuk efek angka speeding text (mis. tahun lahir) */
  startYear: number;
  /** Tahun tujuan untuk efek angka speeding text (mis. tahun sekarang) */
  endYear: number;
  /** Kalimat pembuka singkat di bawah nama pada bagian judul */
  heroCaption: string;
  /** Catatan rahasia di pita buket mawar 3D */
  roseNote?: string;
  /** Lokasi foto potret utama (opsional, letakkan di public/images/hero.jpg) */
  heroImage: string;
  heroImageFallback: string;
  /** Lokasi musik latar (letakkan di public/music/birthday.mp3) */
  music: string;
  /** Lokasi lagu penutup (letakkan di public/music/penjaga-hati.mp3) */
  outroMusic: string;
  /** Video khusus pada scene "Ada satu lagi" (letakkan di public/images/penjaga-hati.mp4) */
  outroVideo?: string;
  /** Judul lagu yang tampil pada indikator Now Playing di scene penutup */
  outroTitle: string;
  /** Detik mulai lagu penutup (0 = dari awal; mis. 48 untuk langsung ke bagian reff) */
  outroStartTime: number;
  /** Adegan film penutup tanpa foto: tiap adegan punya latar tempat & lirik abstrak */
  outroScenes: OutroSceneItem[];
  /** Kalimat penutup yang muncul bertahap di scene akhir sambil lagu diputar */
  outroLines: string[];
  /** Video utama dengan suara & kontrol pemutar */
  surpriseVideo: string;
  /** Video latar terkompresi (720p, tanpa suara) */
  surpriseVideoBackground?: string;
  /** Poster frame awal video */
  surpriseVideoPoster?: string;
  /** Daftar foto untuk bagian galeri (letakkan di public/images/memory-01.jpg dst.) */
  photos: PhotoItem[];
  /** Slide tap-through untuk bagian Story Player */
  stories?: StorySlide[];
  /** Alasan / hal-hal kecil yang berkesan tentang penerima */
  reasons: ReasonItem[];
  /** Harapan singkat di bagian penutup */
  wishes: string[];
  /** Baris penutup sebelum tanda tangan */
  finalLines: string[];
  /** Isi surat: setiap elemen array adalah satu paragraf */
  letter: string[];
}

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/**
 * PANDUAN MENGISI DATA PERSONAL:
 * 1. `name`        : Isi dengan nama panggilan penerima (contoh: "Alya").
 * 2. `fromName`    : Isi dengan namamu sendiri (contoh: "Raka").
 * 3. `photos`      : Taruh foto di `public/images/memory-01.jpg` sampai `memory-06.jpg`,
 *                    lalu ganti `caption` dengan cerita singkat di balik foto itu
 *                    (mis. tempat, tanggal, atau momen lucunya). Foto yang belum ada
 *                    file-nya akan disembunyikan otomatis.
 * 4. `letter`      : Ganti atau tambahkan paragraf surat di bawah.
 *                    CATATAN PENTING: Kalimat yang spesifik—kejadian nyata yang pernah
 *                    dialami bersama, kebiasaan kecilnya yang kamu perhatikan, atau hal
 *                    yang hanya kalian berdua yang tahu—membuat surat terasa jauh lebih
 *                    personal dan membekas daripada kalimat pujian yang terlalu umum.
 */
export const CONFIG: BirthdayConfig = {
  // [SLOT PERSONAL] Ganti dengan nama penerima
  name: "Tataaaa",

  // [SLOT PERSONAL] Ganti dengan namamu sebagai pengirim
  fromName: "Aku",

  // [SLOT WHATSAPP] Nomor WA kamu untuk menerima reaksi (format 628xxxxxxxxxx, tanpa + atau spasi)
  // Jika dikosongkan, tombol WA tetap jalan (tinggal pilih kontakmu di WhatsApp)
  whatsappNumber: "6285762332871",

  // [SLOT PERSONAL] Ganti dengan tanggal ulang tahun penerima (mis. "1 Desember")
  birthDate: "21 Desember 2008",

  // [SLOT SANDI] 4 angka sebelum membuka website (kosongkan "" untuk menonaktifkan)
  passcode: "2112",
  passcodeHint: "Tanggal ulang tahunmu (4 angka)",

  // [SLOT TAHUN] Rentang tahun untuk efek Speeding Text (mis. tahun lahir ke tahun ini)
  startYear: 2008,
  endYear: 2026,

  // [SLOT PERSONAL] Kalimat pembuka singkat di bawah judul utama
  heroCaption: "Sebuah catatan kecil untuk hari ulang tahunmu.",

  // [SLOT PERSONAL] Catatan singkat yang terselip di pita buket mawar 3D
  roseNote: "Untuk setiap hari yang sudah kamu lewati dengan kuat, terima kasih sudah tetap menjadi dirimu.",

  // [SLOT FOTO] Taruh file di public/images/hero.jpg (jika belum ada, frame foto disembunyikan)
  heroImage: `${base}/images/hero.jpg`,
  heroImageFallback: "",

  // [SLOT MUSIK] Lagu utama dari awal web dibuka
  music: `${base}/music/penjaga-hati.mp3`,

  // [SLOT VIDEO & LAGU PENUTUP] Scene "Ada satu lagi" langsung memutar video ini
  outroMusic: `${base}/music/penjaga-hati.mp3`,
  outroVideo: `${base}/images/penjaga-hati.mp4`,
  outroTitle: "Penjaga Hati",
  outroStartTime: 0,

  // [SLOT ADEGAN FILM PENUTUP] Otomatis berjalan mengikuti lagu penjaga-hati.mp3 (~4:20 / 260 detik).
  // Setiap adegan bergantian lokasi (bintang -> awan -> hutan -> horizon -> samudra -> gunung)
  // sehingga latar tempat selalu berubah secara sinematik tanpa ada 2 adegan berurutan yang sama.
  // Ubah angka `at` (dalam detik) jika ingin menyesuaikan tepat dengan ketukan vokal MP3.
  outroScenes: [
    {
      id: "sc-01-temukan",
      location: "bintang",
      imageUrl: "https://images.unsplash.com/photo-1564910032497-ed79d0163cf6?auto=format&fit=crop&w=1600&q=80",
      label: "Malam",
      echoWord: "temukan",
      at: 0,
      lines: [
        "Tak sadar ku temukan",
        "Temukan wanita rupawan yang sadarkan",
      ],
    },
    {
      id: "sc-02-hanya-dia",
      location: "awan",
      imageUrl: "https://images.unsplash.com/photo-1514315153150-cd7d8d716178?auto=format&fit=crop&w=1600&q=80",
      label: "Fajar",
      echoWord: "dia",
      at: 12,
      lines: [
        "Dia seorang tiada lain tiada bukan",
        "Hanya dia",
      ],
    },
    {
      id: "sc-03-nyaman",
      location: "hutan",
      imageUrl: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?auto=format&fit=crop&w=1600&q=80",
      label: "Teduh",
      echoWord: "nyaman",
      at: 24,
      lines: [
        "Dia buatku nyaman",
        "Dalam hangat pelukan",
      ],
    },
    {
      id: "sc-04-perasa",
      location: "horizon",
      imageUrl: "https://images.unsplash.com/photo-1514519707332-535ac431ced3?auto=format&fit=crop&w=1600&q=80",
      label: "Senja",
      echoWord: "mengerti",
      at: 36,
      lines: [
        "Dia perasa yang mengerti yang kurasa",
        "Hanya dia",
      ],
    },
    {
      id: "sc-05-samudra-1",
      location: "samudra",
      imageUrl: "https://images.unsplash.com/photo-1566342088293-38debd381c63?auto=format&fit=crop&w=1600&q=80",
      label: "Samudra",
      echoWord: "samudra",
      at: 48,
      lines: ["Kan ku arungi tujuh laut samudra"],
    },
    {
      id: "sc-06-himalaya-1",
      location: "gunung",
      imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80",
      label: "Himalaya",
      echoWord: "himalaya",
      at: 57,
      lines: ["Kan ku daki pegunungan himalaya"],
    },
    {
      id: "sc-07-sayang-1",
      location: "awan",
      imageUrl: "https://images.unsplash.com/photo-1517094857443-80776ddd155c?auto=format&fit=crop&w=1600&q=80",
      label: "Awan",
      echoWord: "sayang",
      at: 66,
      lines: ["Apapun kan ku lakukan tuk dirimu sayang"],
    },
    {
      id: "sc-08-penjaga-1",
      location: "bintang",
      imageUrl: "https://images.unsplash.com/photo-1564910032497-ed79d0163cf6?auto=format&fit=crop&w=1600&q=80",
      label: "Langit",
      echoWord: "hati",
      at: 75,
      lines: ["Oh penjaga hati"],
    },
    {
      id: "sc-09-sempurna",
      location: "horizon",
      imageUrl: "https://images.unsplash.com/photo-1514519707332-535ac431ced3?auto=format&fit=crop&w=1600&q=80",
      label: "Bersama",
      echoWord: "sempurna",
      at: 87,
      lines: [
        "Kau dan aku sempurna",
        "Semoga ada cara tuk terus bersama",
      ],
    },
    {
      id: "sc-10-tunggu",
      location: "hutan",
      imageUrl: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?auto=format&fit=crop&w=1600&q=80",
      label: "Rimba",
      echoWord: "tunggu",
      at: 102,
      lines: [
        "Selalu ku tunggu",
        "Tak mau berlalu",
        "Kau dan aku",
      ],
    },
    {
      id: "sc-11-samudra-2",
      location: "samudra",
      imageUrl: "https://images.unsplash.com/photo-1566342088293-38debd381c63?auto=format&fit=crop&w=1600&q=80",
      label: "Samudra",
      echoWord: "samudra",
      at: 116,
      lines: ["Kan ku arungi tujuh laut samudra"],
    },
    {
      id: "sc-12-himalaya-2",
      location: "gunung",
      imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80",
      label: "Himalaya",
      echoWord: "himalaya",
      at: 125,
      lines: ["Kan ku daki pegunungan himalaya"],
    },
    {
      id: "sc-13-sayang-2",
      location: "awan",
      imageUrl: "https://images.unsplash.com/photo-1514315153150-cd7d8d716178?auto=format&fit=crop&w=1600&q=80",
      label: "Langit",
      echoWord: "penjaga",
      at: 134,
      lines: [
        "Apapun kan ku lakukan tuk dirimu sayang",
        "Oh penjaga hatiku",
      ],
    },
    {
      id: "sc-14-interlude",
      location: "bintang",
      imageUrl: "https://images.unsplash.com/photo-1564910032497-ed79d0163cf6?auto=format&fit=crop&w=1600&q=80",
      label: "Gema",
      echoWord: "oh",
      at: 150,
      lines: ["Oh oh"],
    },
    {
      id: "sc-15-samudra-3",
      location: "samudra",
      imageUrl: "https://images.unsplash.com/photo-1566342088293-38debd381c63?auto=format&fit=crop&w=1600&q=80",
      label: "Samudra",
      echoWord: "samudra",
      at: 160,
      lines: ["Kan ku arungi tujuh laut samudra"],
    },
    {
      id: "sc-16-himalaya-3",
      location: "gunung",
      imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80",
      label: "Himalaya",
      echoWord: "himalaya",
      at: 169,
      lines: ["Kan ku daki pegunungan himalaya"],
    },
    {
      id: "sc-17-sayang-3",
      location: "hutan",
      imageUrl: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5?auto=format&fit=crop&w=1600&q=80",
      label: "Hati",
      echoWord: "dirimu",
      at: 178,
      lines: ["Apapun kan ku lakukan tuk dirimu sayang"],
    },
    {
      id: "sc-18-penjaga-3",
      location: "horizon",
      imageUrl: "https://images.unsplash.com/photo-1514519707332-535ac431ced3?auto=format&fit=crop&w=1600&q=80",
      label: "Pulang",
      echoWord: "hatiku",
      at: 187,
      lines: ["Oh penjaga hatiku oh"],
    },
    {
      id: "sc-19-indah",
      location: "awan",
      imageUrl: "https://images.unsplash.com/photo-1517094857443-80776ddd155c?auto=format&fit=crop&w=1600&q=80",
      label: "Indah",
      echoWord: "indah",
      at: 200,
      lines: [
        "Karna bersamamu semua terasa indah",
        "Gundah gulana hatiku pun hancur sirna",
      ],
    },
    {
      id: "sc-20-surga",
      location: "bintang",
      imageUrl: "https://images.unsplash.com/photo-1564910032497-ed79d0163cf6?auto=format&fit=crop&w=1600&q=80",
      label: "Surga",
      echoWord: "surga",
      at: 216,
      lines: [
        "Janji ku tak kan ku lepas",
        "wahai kau bidadariku dari surga",
      ],
    },
    {
      id: "sc-21-selamanya-1",
      location: "samudra",
      imageUrl: "https://images.unsplash.com/photo-1566342088293-38debd381c63?auto=format&fit=crop&w=1600&q=80",
      label: "Selamanya",
      echoWord: "selamanya",
      at: 230,
      lines: ["Tuk selamanya"],
    },
    {
      id: "sc-22-selamanya-2",
      location: "gunung",
      imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80",
      label: "Selamanya",
      echoWord: "selamanya",
      at: 240,
      lines: ["Tuk selamanya"],
    },
    {
      id: "sc-23-selamanya-3",
      location: "horizon",
      imageUrl: "https://images.unsplash.com/photo-1514519707332-535ac431ced3?auto=format&fit=crop&w=1600&q=80",
      label: "Selamanya",
      echoWord: "selamanya",
      at: 250,
      lines: ["Tuk selamanya"],
    },
  ],

  // [SLOT TEKS SCENE PENUTUP] Muncul satu per satu saat lagu "Penjaga Hati" diputar
  outroLines: [
    "Di antara banyaknya hari yang datang dan pergi,",
    "kehadiranmu selalu jadi salah satu hal paling menenangkan.",
    "Tetap jaga senyum dan hatimu yang hangat itu.",
    "Selamat ulang tahun sekali lagi — semoga semesta selalu lembut padamu.",
  ],

  // Video utama yang diputar di bagian "Dalam gerak"
  surpriseVideo: `${base}/images/madeinjapan.mp4`,
  surpriseVideoBackground: `${base}/images/madeinjapan.mp4`,
  surpriseVideoPoster: `${base}/videos/video-dia-poster.jpg`,

  // [SLOT FOTO & CAPTION] Taruh file di public/images/memory-01.jpg .. memory-06.jpg
  // Isi caption dengan konteks spesifik (tempat, tanggal, atau cerita di balik fotonya)
  photos: [
    {
      id: "p1",
      src: `${base}/images/love.jpg`,
      caption: "[Isi caption momen pertama di sini]",
    },
    {
      id: "p2",
      src: `${base}/images/kacamata.jpg`,
      caption: "[Isi caption momen kedua di sini]",
    },
    {
      id: "p3",
      src: `${base}/images/gambar.jpg`,
      caption: "[Isi caption momen ketiga di sini]",
    },
    {
      id: "p4",
      src: `${base}/images/sekolah.jpg`,
      caption: "[Isi caption momen keempat di sini]",
    },
    {
      id: "p5",
      src: `${base}/images/pink.jpg`,
      caption: "[Isi caption momen kelima di sini]",
    },
    {
      id: "p6",
      src: `${base}/images/kolase3.jpg`,
      caption: "[Isi caption momen keenam di sini]",
    },
  ],

  // [SLOT STORY PLAYER] Slide tap-through berprogress segmen (bisa diisi cerita singkat berdua)
  stories: [
    {
      id: "s1",
      title: "Babak pertama",
      caption: "[Isi potongan cerita atau momen pertama di sini]",
      imageIndex: 1,
    },
    {
      id: "s2",
      title: "Hal kecil yang diingat",
      caption: "[Isi detail kecil yang paling kamu ingat dari momen ini]",
      imageIndex: 2,
    },
    {
      id: "s3",
      title: "Di tengah perjalanan",
      caption: "[Isi cerita singkat tentang foto atau hari ini]",
      imageIndex: 3,
    },
    {
      id: "s4",
      title: "Momen lainnya",
      caption: "[Isi cerita singkat tentang foto keempat di sini]",
      imageIndex: 4,
    },
    {
      id: "s5",
      title: "Tawa yang tersimpan",
      caption: "[Isi cerita singkat tentang foto kelima di sini]",
      imageIndex: 5,
    },
    {
      id: "s6",
      title: "Hari ini",
      caption: "Semoga langkahmu di tahun yang baru selalu terasa lebih ringan.",
      imageIndex: 6,
    },
  ],

  // [SLOT PERSONAL] Bisa disesuaikan dengan hal nyata yang paling kamu ingat dari dia
  reasons: [
    {
      icon: "",
      title: "Cara kamu tersenyum",
      text: "Senyuman kamu itu sering kali cukup untuk bikin hari yang panjang terasa jauh lebih ringan.",
    },
    {
      icon: "",
      title: "Cara kamu peduli",
      text: "Dari cara kamu bercerita, mendengarkan, sampai memperhatikan hal-hal kecil di sekitar.",
    },
    {
      icon: "",
      title: "Suasana saat bersamamu",
      text: "Hal-hal biasa yang seharusnya lewat begitu saja sering berubah jadi ingatan yang susah dilupakan.",
    },
    {
      icon: "",
      title: "Tawamu yang lepas",
      text: "Satu hal yang paling mudah menular dan paling sering dirindukan ketika suasana sedang sepi.",
    },
    {
      icon: "",
      title: "Menjadi dirimu sendiri",
      text: "Kamu berharga bukan karena harus selalu sempurna, melainkan karena caramu tetap bertahan menjadi kamu.",
    },
  ],

  // [SLOT PERSONAL] Harapan-harapan untuk tahun barunya
  wishes: [
    "Hari-hari yang lebih tenang dan langkah yang lebih lapang.",
    "Lebih banyak alasan tulus untuk tersenyum tanpa perlu berpura-pura.",
    "Kabar baik yang datang di waktu yang paling kamu butuhkan.",
    "Dikelilingi orang-orang yang menjaga hatimu tetap hangat.",
  ],

  // [SLOT PERSONAL] Kalimat penutup sebelum tanda tangan
  finalLines: [
    "Terima kasih sudah hadir sejauh ini.",
    "Selamat merayakan usiamu yang baru.",
  ],

  // [SLOT SURAT] Ganti atau tambahkan paragraf surat yang paling menggambarkan cerita kalian
  letter: [
    "Happy birthday yaaa! 🎂💗",
    "Semoga di umur yang baru ini kamu selalu dikelilingi hal-hal baik, orang-orang baik, dan tentunya punya segudang alasan untuk tersenyum.",
    "Semoga semua mimpi dan hal-hal yang lagi kamu perjuangkan pelan-pelan menemukan jalannya.",
    "Jangan terlalu banyak overthinking, kalau capek istirahat dulu yaa. Nggak harus selalu kuat terus.",
    "Dan jangan lupa kalau kamu itu sebenarnya... pretty cute, precious, and loved. 🎀",
    "Pokoknya hari ini kamu harus paling happy karena ini HARI SPESIAL KAMU! 🌸✨",
  ],
};
