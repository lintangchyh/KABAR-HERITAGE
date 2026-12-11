/**
 * PORTAL ADMIN PEMERINTAH KOTA SURABAYA — DISBUDPORAPAR
 * Database Moderasi Foto Cagar Budaya Zona Eropa Kota Lama Surabaya
 * Tersinkronisasi langsung via localStorage dengan Aplikasi Netizen (index.html)
 */

let CURATOR_NAME = "Drs. Hendra Wijaya, M.Si. (TACB Disbudporapar)";

// Profil biodata netizen default (dari Sign Up — tanpa kartu identitas/NIK)
const REPORTER_PROFILES = {
  "Bung Aris Suroboyo": {
    handle: "@arisheritage_sby",
    email: "aris.suroboyo@gmail.com",
    ttl: "Surabaya, 17 Agustus 1998",
    alamat: "Jl. Tunjungan No. 18, Kec. Genteng, Surabaya",
    district: "Kec. Genteng, Surabaya",
    level: "Level 3 • Netizen Madya",
    avatar: "assets/images/avatar_aris.png",
    initials: "BA"
  },
  "Sinta Maharani": {
    handle: "@sinta_heritage",
    email: "sinta.maharani@gmail.com",
    ttl: "Surabaya, 04 Maret 1999",
    alamat: "Jl. Dharmawangsa No. 42, Kec. Gubeng, Surabaya",
    district: "Kec. Gubeng, Surabaya",
    level: "Level 4 • Pelestari Utama",
    avatar: null,
    initials: "SM"
  },
  "Doni Prasetyo": {
    handle: "@doni_areksuroboyo",
    email: "doni.prasetyo@yahoo.com",
    ttl: "Sidoarjo, 21 November 1996",
    alamat: "Jl. Rajawali No. 55, Kec. Krembangan, Surabaya",
    district: "Kec. Krembangan, Surabaya",
    level: "Level 2 • Penjelajah Kota Lama",
    avatar: null,
    initials: "DP"
  },
  "Nadia Kusuma (Arsitektur ITS)": {
    handle: "@nadia_arch_its",
    email: "nadia.kusuma@its.ac.id",
    ttl: "Surabaya, 12 Juni 2002",
    alamat: "Jl. Arif Rahman Hakim No. 12, Kec. Sukolilo, Surabaya",
    district: "Kec. Sukolilo, Surabaya",
    level: "Level 4 • Kurator Muda Warga",
    avatar: null,
    initials: "NK"
  },
  "Bagus Santoso": {
    handle: "@bagus_kotalama",
    email: "bagus.santoso@gmail.com",
    ttl: "Gresik, 09 Februari 1995",
    alamat: "Jl. Pahlawan No. 28, Kec. Bubutan, Surabaya",
    district: "Kec. Bubutan, Surabaya",
    level: "Level 2 • Relawan Heritage",
    avatar: null,
    initials: "BS"
  },
  "Rizky Pratama": {
    handle: "@rizky_soerabaia",
    email: "rizky.pratama@gmail.com",
    ttl: "Surabaya, 28 Oktober 2000",
    alamat: "Jl. Kembang Jepun No. 14, Kec. Pabean Cantian, Surabaya",
    district: "Kec. Pabean Cantian, Surabaya",
    level: "Level 3 • Netizen Madya",
    avatar: null,
    initials: "RP"
  }
};

// Kiriman masuk tambahan dari berbagai netizen Surabaya agar database Pemkot kaya & realistis
const INITIAL_COMMUNITY_SUBMISSIONS = [
  {
    id: "SUB-SBY-815",
    buildingId: "gedung_singa",
    buildingName: "Gedung Singa",
    reporterName: "Nadia Kusuma (Arsitektur ITS)",
    timestamp: "10 Des 2026, 13:40 WIB",
    stage: "terupload",
    stageStep: 1,
    condition: "rusak_ringan",
    conditionLabel: "Rusak Ringan (Lumut & Patung)",
    conditionClass: "cond-light",
    userPhoto: "assets/images/buildings/photos/gedung_singa.jpg",
    vintagePhoto: "assets/images/buildings/vintage/gedung_singa.jpg",
    angleMatched: true,
    angleScore: "97% Presisi",
    caption: "Ornamen bata merah rancangan H.P. Berlage masih utuh, namun pada sepasang patung singa bersayap di depan pintu utama tampak lumut hitam dan debu polusi menebal. Mohon penjadwalan konservasi kering.",
    pointsAwarded: 50,
    tacbNotes: "Menunggu verifikasi kurator Disbudporapar Kota Surabaya.",
    verifiedDate: null,
    _source: "community"
  },
  {
    id: "SUB-SBY-812",
    buildingId: "telkom_garuda",
    buildingName: "Gedung Telkom Garuda",
    reporterName: "Doni Prasetyo",
    timestamp: "10 Des 2026, 11:22 WIB",
    stage: "terupload",
    stageStep: 1,
    condition: "rusak_sedang",
    conditionLabel: "Butuh Restorasi Segera",
    conditionClass: "cond-warning",
    userPhoto: "assets/images/buildings/photos/telkom_garuda.jpg",
    vintagePhoto: "assets/images/buildings/vintage/telkom_garuda.jpg",
    angleMatched: true,
    angleScore: "93% Presisi",
    caption: "Kanopi beton geometris sisi selatan Jl. Garuda menunjukkan rembesan air hujan dan cat mengelupas cukup lebar di bagian plafon teras. Struktur utama masih aman.",
    pointsAwarded: 50,
    tacbNotes: "Baru masuk ke sistem antrean. Belum diperiksa kurator.",
    verifiedDate: null,
    _source: "community"
  },
  {
    id: "SUB-SBY-809",
    buildingId: "gereja_kepanjen",
    buildingName: "Gereja Kelahiran Santa Perawan Maria",
    reporterName: "Sinta Maharani",
    timestamp: "9 Des 2026, 16:05 WIB",
    stage: "terverifikasi",
    stageStep: 3,
    condition: "bagus",
    conditionLabel: "Tetap Bagus & Sangat Terawat",
    conditionClass: "cond-good",
    userPhoto: "assets/images/buildings/photos/gereja_kepanjen.jpg",
    vintagePhoto: "assets/images/buildings/vintage/gereja_kepanjen.jpg",
    angleMatched: true,
    angleScore: "99% Presisi",
    caption: "Menara kembar Neo-Gotik bata ekspos dan kaca patri mawar dalam kondisi prima. Pencahayaan fasad malam dan kebersihan halaman Jl. Kepanjen sangat baik.",
    pointsAwarded: 100,
    tacbNotes: "Sudah diverifikasi sahih oleh TACB. Resolusi dan sudut sangat ideal untuk ditayangkan ke Galeri Utama Publik.",
    verifiedDate: "10 Des 2026, 08:40 WIB",
    _source: "community"
  },
  {
    id: "SUB-SBY-806",
    buildingId: "jembatan_merah",
    buildingName: "Jembatan Merah",
    reporterName: "Rizky Pratama",
    timestamp: "9 Des 2026, 10:15 WIB",
    stage: "sedang_review",
    stageStep: 2,
    condition: "bagus",
    conditionLabel: "Tetap Bagus & Terawat",
    conditionClass: "cond-good",
    userPhoto: "assets/images/buildings/photos/jembatan_merah.jpg",
    vintagePhoto: "assets/images/buildings/vintage/jembatan_merah.jpg",
    angleMatched: true,
    angleScore: "94% Presisi",
    caption: "Cat merah pada teralis besi Jembatan Merah masih cerah, jalur pedestrian rapi dan bebas coretan vandalisme. Aliran Kalimas di bawah jembatan terpantau bersih.",
    pointsAwarded: 50,
    tacbNotes: "Sedang dalam pemeriksaan kesesuaian koordinat GPS & angle arsip 1910 oleh staf kurasi.",
    verifiedDate: null,
    _source: "community"
  },
  {
    id: "SUB-SBY-804",
    buildingId: "ptpn_xi",
    buildingName: "Gedung PTPN XI",
    reporterName: "Bagus Santoso",
    timestamp: "8 Des 2026, 15:30 WIB",
    stage: "terverifikasi",
    stageStep: 3,
    condition: "bagus",
    conditionLabel: "Tetap Bagus & Megah",
    conditionClass: "cond-good",
    userPhoto: "assets/images/buildings/photos/ptpn_xi.jpg",
    vintagePhoto: "assets/images/buildings/vintage/ptpn_xi.jpg",
    angleMatched: true,
    angleScore: "96% Presisi",
    caption: "Sayap simetris gedung eks-HVA di Jl. Merak terawat sangat baik. Jalusi kayu jati dan menara jam tampak utuh tanpa modifikasi liar.",
    pointsAwarded: 100,
    tacbNotes: "Terverifikasi sahih. Siap dipublikasikan ke Galeri Utama Kota Lama Surabaya.",
    verifiedDate: "9 Des 2026, 09:15 WIB",
    _source: "community"
  },
  {
    id: "SUB-SBY-798",
    buildingId: "hotel_arcadia",
    buildingName: "Hotel Arcadia Surabaya",
    reporterName: "Sinta Maharani",
    timestamp: "7 Des 2026, 17:10 WIB",
    stage: "galeri_utama",
    stageStep: 4,
    condition: "bagus",
    conditionLabel: "Tetap Bagus & Terawat",
    conditionClass: "cond-good",
    userPhoto: "assets/images/buildings/photos/hotel_arcadia.jpg",
    vintagePhoto: "assets/images/buildings/vintage/hotel_arcadia.jpg",
    angleMatched: true,
    angleScore: "95% Presisi",
    caption: "Fasad kolonial eks NV Geo Wehry & Co di Jl. Rajawali terjaga keasliannya dan menyatu dengan fungsi hotel heritage modern.",
    pointsAwarded: 150,
    tacbNotes: "Terverifikasi & resmi masuk Galeri Utama sebagai dokumentasi pelestarian bangunan komersial bersejarah.",
    verifiedDate: "8 Des 2026, 11:00 WIB",
    _source: "community"
  },
  {
    id: "SUB-SBY-790",
    buildingId: "pabrik_limoen",
    buildingName: "Pabrik Limoen Siropen",
    reporterName: "Nadia Kusuma (Arsitektur ITS)",
    timestamp: "6 Des 2026, 13:50 WIB",
    stage: "galeri_utama",
    stageStep: 4,
    condition: "bagus",
    conditionLabel: "Tetap Bagus & Beroperasi",
    conditionClass: "cond-good",
    userPhoto: "assets/images/buildings/photos/pabrik_limoen.jpg",
    vintagePhoto: "assets/images/buildings/vintage/pabrik_limoen.jpg",
    angleMatched: true,
    angleScore: "96% Presisi",
    caption: "Pintu kayu hijau antik dan papan nama pabrik sirup tertua di Indonesia (1923) di Jl. Mliwis masih terjaga dengan baik dan ramai dikunjungi wisatawan.",
    pointsAwarded: 150,
    tacbNotes: "Terverifikasi & ditayangkan di Galeri Utama Kategori Warisan Industri Surabaya.",
    verifiedDate: "7 Des 2026, 10:20 WIB",
    _source: "community"
  }
];

// Admin Application State
const adminState = {
  activeView: "database",       // database | gallery | daily-digest | critical | contributors
  dbDisplayMode: "table",       // table | grid
  filterSearch: "",
  filterStatus: "all",
  filterCondition: "all",
  digestDate: "2026-12-10",
  digestFilter: "all",
  activeAdminMapId: "penjara_kalisosok",
  userAppSubmissions: [],       // synced with khs_submissions
  communitySubmissions: [],     // stored in khs_admin_community
  scheduledInspections: [],     // buildingIds scheduled for field inspection
  tacbSchedules: {},            // { buildingId: { members: [...], date, time, notes, assignedBy } }
  tacbModalTargetIds: [],
  activeInspectId: null
};

// Live Cross-Tab Sync Channel (POV Pemkot <-> POV Netizen)
let adminSyncChannel = null;
try {
  if (typeof BroadcastChannel !== "undefined") {
    adminSyncChannel = new BroadcastChannel("kabar_heritage_sync");
  }
} catch (e) {
  adminSyncChannel = null;
}

// Initialize Portal
document.addEventListener("DOMContentLoaded", () => {
  loadAllData();
  initSidebarNav();
  initFiltersAndToolbar();
  initModalComparisonSlider();
  initTacbScheduleForm();
  renderAll();
  initLiveUserAppSync();
  initAdminAuth();
});

// Auto-sync whenever Netizen uploads a new photo in index.html
function initLiveUserAppSync() {
  const checkIncoming = () => {
    try {
      const rawUserSubs = localStorage.getItem("khs_submissions");
      if (!rawUserSubs) return;
      const currentClean = JSON.stringify(adminState.userAppSubmissions.map(({ _source, ...r }) => r));
      if (rawUserSubs !== currentClean) {
        const incoming = JSON.parse(rawUserSubs);
        const prevIds = new Set(adminState.userAppSubmissions.map(s => s.id));
        const brandNew = incoming.filter(s => !prevIds.has(s.id));
        adminState.userAppSubmissions = incoming.map(s => ({ ...s, _source: "user_app" }));
        renderAll();
        if (brandNew.length > 0) {
          showAdminToast(`📥 Foto baru masuk dari Aplikasi Netizen: ${brandNew[0].buildingName} (${brandNew[0].id})!`);
        }
      }
    } catch (e) {
      console.warn("Auto-sync admin check error:", e);
    }
  };

  window.addEventListener("storage", (e) => {
    if (e.key === "khs_submissions") checkIncoming();
  });
  if (adminSyncChannel) {
    adminSyncChannel.onmessage = (e) => {
      if (e.data && e.data.source === "user_app") checkIncoming();
    };
  }
  window.addEventListener("focus", checkIncoming);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkIncoming();
  });
  setInterval(checkIncoming, 2000);
}

// ==========================================================================
// DATA LOADING & LIVE SYNC WITH USER APP (index.html)
// ==========================================================================
function loadAllData() {
  try {
    const savedUserSubs = localStorage.getItem("khs_submissions");
    if (savedUserSubs) {
      adminState.userAppSubmissions = JSON.parse(savedUserSubs).map(s => ({ ...s, _source: "user_app" }));
    } else if (typeof INITIAL_SUBMISSIONS !== "undefined") {
      adminState.userAppSubmissions = JSON.parse(JSON.stringify(INITIAL_SUBMISSIONS)).map(s => ({ ...s, _source: "user_app" }));
    }

    const savedCommSubs = localStorage.getItem("khs_admin_community");
    if (savedCommSubs) {
      adminState.communitySubmissions = JSON.parse(savedCommSubs);
    } else {
      adminState.communitySubmissions = JSON.parse(JSON.stringify(INITIAL_COMMUNITY_SUBMISSIONS));
      localStorage.setItem("khs_admin_community", JSON.stringify(adminState.communitySubmissions));
    }

    const savedInsp = localStorage.getItem("khs_admin_inspections");
    if (savedInsp) {
      adminState.scheduledInspections = JSON.parse(savedInsp);
    }

    const savedTacb = localStorage.getItem("khs_admin_tacb_schedules");
    if (savedTacb) {
      adminState.tacbSchedules = JSON.parse(savedTacb);
    }
  } catch (e) {
    console.warn("Gagal memuat data localStorage:", e);
  }
}

function saveAllData() {
  try {
    // Strip internal _source before saving back to user app's khs_submissions
    const cleanUserSubs = adminState.userAppSubmissions.map(({ _source, ...rest }) => rest);
    localStorage.setItem("khs_submissions", JSON.stringify(cleanUserSubs));
    localStorage.setItem("khs_admin_community", JSON.stringify(adminState.communitySubmissions));
    localStorage.setItem("khs_admin_inspections", JSON.stringify(adminState.scheduledInspections));
    localStorage.setItem("khs_admin_tacb_schedules", JSON.stringify(adminState.tacbSchedules));
    if (adminSyncChannel) {
      adminSyncChannel.postMessage({ type: "khs_updated", source: "admin_pemkot", ts: Date.now() });
    }
  } catch (e) {
    console.warn("Gagal menyimpan data:", e);
  }
}

function getAllSubmissions() {
  // Combine user app + community submissions, pending items prioritized at top if newly added
  return [...adminState.userAppSubmissions, ...adminState.communitySubmissions];
}

function findSubmissionById(id) {
  let item = adminState.userAppSubmissions.find(s => s.id === id);
  if (item) return item;
  return adminState.communitySubmissions.find(s => s.id === id);
}

function getReporterProfile(name, sub = null) {
  const initials = (name || "NW").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  if (sub && (sub.reporterEmail || sub.reporterAlamat || sub.reporterTTL)) {
    return {
      handle: sub.reporterHandle || ("@" + (name || "netizen").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14)),
      email: sub.reporterEmail || "netizen@surabaya.id",
      ttl: sub.reporterTTL || "Surabaya",
      alamat: sub.reporterAlamat || "Kota Surabaya",
      district: sub.reporterAlamat || "Kota Surabaya",
      level: "Netizen Terdaftar (Sign Up)",
      avatar: REPORTER_PROFILES[name]?.avatar || null,
      initials: initials
    };
  }
  if (REPORTER_PROFILES[name]) return REPORTER_PROFILES[name];
  // Also check accounts registered via Sign Up in khs_user_accounts
  try {
    const rawAccs = localStorage.getItem("khs_user_accounts");
    if (rawAccs) {
      const found = JSON.parse(rawAccs).find(a => a.name === name);
      if (found) {
        return {
          handle: found.handle || "@" + found.username,
          email: found.email,
          ttl: found.ttl,
          alamat: found.alamat,
          district: found.alamat,
          level: "Netizen Terdaftar (Sign Up)",
          avatar: null,
          initials: initials
        };
      }
    }
  } catch (e) {}
  return {
    handle: "@" + (name || "netizen").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 14),
    email: "netizen@surabaya.id",
    ttl: "Surabaya",
    alamat: "Kota Surabaya",
    district: "Kota Surabaya",
    level: "Netizen Terdaftar",
    avatar: null,
    initials: initials
  };
}

function getBuildingInfo(buildingId) {
  if (typeof HERITAGE_BUILDINGS === "undefined") return null;
  return HERITAGE_BUILDINGS.find(b => b.id === buildingId) || null;
}

// ==========================================================================
// NAVIGATION & TOOLBAR
// ==========================================================================
function initSidebarNav() {
  document.querySelectorAll(".sidebar-btn[data-view]").forEach(btn => {
    btn.addEventListener("click", () => {
      switchAdminView(btn.getAttribute("data-view"));
    });
  });
}

function switchAdminView(viewName) {
  adminState.activeView = viewName;
  document.querySelectorAll(".sidebar-btn[data-view]").forEach(btn => {
    btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
  });
  document.querySelectorAll(".admin-view").forEach(v => {
    v.classList.toggle("active", v.id === `view-${viewName}`);
  });

  const titles = {
    database: {
      h: "Database Foto Laporan Netizen",
      s: "Verifikasi keabsahan foto cagar budaya Zona Eropa Kota Lama & kurasi ke Galeri Utama"
    },
    gallery: {
      h: "Galeri Utama Publik Kota Lama Surabaya",
      s: "Etalase resmi foto cagar budaya yang telah diverifikasi TACB & dipublikasikan ke masyarakat"
    },
    critical: {
      h: "Pemantauan Kondisi Bangunan & Tindak Lanjut",
      s: "Prioritas konservasi 15 cagar budaya Zona Eropa berdasarkan laporan kerusakan warga"
    },
    "daily-digest": {
      h: "Rangkuman Laporan Harian (Agregasi 1.000+ Input/Hari)",
      s: "Sintesis harian otomatis kondisi 15 bangunan Zona Eropa & penandaan wajib kunjungan lapangan Tim TACB"
    },
    contributors: {
      h: "Direktori Identitas Kontributor Netizen",
      s: "Rekapitulasi warga pengirim foto, tingkat akurasi sudut, dan kontribusi dokumentasi"
    }
  };
  const info = titles[viewName] || titles.database;
  document.getElementById("topbarTitle").innerText = info.h;
  document.getElementById("topbarSubtitle").innerText = info.s;
}

function initFiltersAndToolbar() {
  document.getElementById("dbSearchInput")?.addEventListener("input", (e) => {
    adminState.filterSearch = e.target.value;
    renderDatabaseList();
  });
  document.getElementById("dbStatusFilter")?.addEventListener("change", (e) => {
    adminState.filterStatus = e.target.value;
    renderDatabaseList();
  });
  document.getElementById("dbConditionFilter")?.addEventListener("change", (e) => {
    adminState.filterCondition = e.target.value;
    renderDatabaseList();
  });

  document.getElementById("btnViewTable")?.addEventListener("click", () => {
    adminState.dbDisplayMode = "table";
    document.getElementById("btnViewTable").classList.add("active");
    document.getElementById("btnViewGrid").classList.remove("active");
    renderDatabaseList();
  });
  document.getElementById("btnViewGrid")?.addEventListener("click", () => {
    adminState.dbDisplayMode = "grid";
    document.getElementById("btnViewGrid").classList.add("active");
    document.getElementById("btnViewTable").classList.remove("active");
    renderDatabaseList();
  });

  document.getElementById("digestDateSelect")?.addEventListener("change", (e) => {
    adminState.digestDate = e.target.value;
    renderDailyDigest();
  });

  document.getElementById("digestFilterChips")?.addEventListener("click", (e) => {
    const chip = e.target.closest(".digest-chip");
    if (!chip) return;
    document.querySelectorAll(".digest-chip").forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    adminState.digestFilter = chip.getAttribute("data-digest-filter") || "all";
    renderDailyDigest();
  });
}

// ==========================================================================
// RENDER ALL VIEWS
// ==========================================================================
function renderAll() {
  renderKPIAndBadges();
  renderDatabaseList();
  renderMainGallery();
  renderDailyDigest();
  renderCriticalMonitoring();
  renderContributors();
}

function renderKPIAndBadges() {
  const all = getAllSubmissions();
  const total = all.length;
  const pending = all.filter(s => s.stage === "terupload" || s.stage === "sedang_review").length;
  const verifiedOnly = all.filter(s => s.stage === "terverifikasi").length;
  const gallery = all.filter(s => s.stage === "galeri_utama").length;
  const critical = all.filter(s => s.condition === "kritis" || s.condition === "rusak_sedang").length;

  setText("kpiTotal", total);
  setText("kpiPending", pending);
  setText("kpiVerified", verifiedOnly + gallery);
  setText("kpiGallery", gallery);
  setText("kpiCritical", critical);

  setText("navCountPending", pending);
  setText("navCountGallery", gallery);
  setText("navCountCritical", critical);
  setText("navCountContributors", new Set(all.map(s => s.reporterName)).size);
}

// Quick KPI card filter click
window.quickFilterKPI = function(statusKey, conditionKey) {
  switchAdminView("database");
  adminState.filterStatus = statusKey || "all";
  adminState.filterCondition = conditionKey || "all";
  const stSel = document.getElementById("dbStatusFilter");
  const cdSel = document.getElementById("dbConditionFilter");
  if (stSel) stSel.value = adminState.filterStatus;
  if (cdSel) cdSel.value = adminState.filterCondition;
  renderDatabaseList();
};

// ==========================================================================
// VIEW 1: DATABASE FOTO MASUK (TABLE & CARD GRID)
// ==========================================================================
function getFilteredSubmissions() {
  let list = getAllSubmissions();

  if (adminState.filterStatus !== "all") {
    if (adminState.filterStatus === "pending_all") {
      list = list.filter(s => s.stage === "terupload" || s.stage === "sedang_review");
    } else {
      list = list.filter(s => s.stage === adminState.filterStatus);
    }
  }

  if (adminState.filterCondition !== "all") {
    if (adminState.filterCondition === "damage_priority") {
      list = list.filter(s => s.condition === "kritis" || s.condition === "rusak_sedang");
    } else {
      list = list.filter(s => s.condition === adminState.filterCondition);
    }
  }

  if (adminState.filterSearch.trim() !== "") {
    const q = adminState.filterSearch.toLowerCase();
    list = list.filter(s => {
      const prof = getReporterProfile(s.reporterName);
      return (
        s.id.toLowerCase().includes(q) ||
        s.buildingName.toLowerCase().includes(q) ||
        s.reporterName.toLowerCase().includes(q) ||
        prof.handle.toLowerCase().includes(q) ||
        s.caption.toLowerCase().includes(q)
      );
    });
  }

  return list;
}

function getStageBadgeHTML(stage) {
  const map = {
    terupload: { cls: "st-terupload", txt: "📤 Baru Terupload" },
    sedang_review: { cls: "st-sedang_review", txt: "🔍 Sedang Direview" },
    terverifikasi: { cls: "st-terverifikasi", txt: "✅ Sudah Diverifikasi" },
    galeri_utama: { cls: "st-galeri_utama", txt: "🌟 Tayang di Galeri Utama" },
    ditolak: { cls: "st-ditolak", txt: "✕ Ditolak / Perlu Ulang" }
  };
  const m = map[stage] || map.terupload;
  return `<span class="status-pill ${m.cls}">${m.txt}</span>`;
}

function getActionButtonsHTML(sub, layout = "table") {
  const isNew = sub.stage === "terupload";
  const isReview = sub.stage === "sedang_review";
  const isVerified = sub.stage === "terverifikasi";
  const isGallery = sub.stage === "galeri_utama";
  const isRejected = sub.stage === "ditolak";

  if (layout === "grid") {
    let html = `<button class="btn-mod inspect" onclick="openInspectModal('${sub.id}')">🔍 Inspeksi & Angle</button>`;
    if (isNew) {
      html += `<button class="btn-mod inspect" style="background:#fef3c7;color:#92400e;border-color:#fde68a;" onclick="startReviewSubmission('${sub.id}')">🔍 Mulai Review</button>`;
      html += `<button class="btn-mod verify full" onclick="verifySubmission('${sub.id}')">✅ Sudah Diverifikasi</button>`;
    } else if (isReview || isRejected) {
      html += `<button class="btn-mod verify" onclick="verifySubmission('${sub.id}')">✅ Verifikasi</button>`;
      html += `<button class="btn-mod publish full" onclick="publishToGallery('${sub.id}')">🌟 Verifikasi & Unggah ke Galeri Utama</button>`;
    } else if (isVerified) {
      html += `<button class="btn-mod done-badge" disabled>✓ Terverifikasi</button>`;
      html += `<button class="btn-mod publish full" onclick="publishToGallery('${sub.id}')">🌟 Unggah ke Galeri Utama</button>`;
    } else if (isGallery) {
      html += `<button class="btn-mod done-badge" disabled>🌟 Di Galeri Utama</button>`;
    }
    return html;
  }

  // Table stacked actions
  let html = `<div class="action-stack">`;
  if (isNew) {
    html += `<button class="btn-mod inspect" style="background:#fef3c7;color:#92400e;border-color:#fde68a;" onclick="startReviewSubmission('${sub.id}')">🔍 Tandai Sedang Direview</button>`;
    html += `<button class="btn-mod verify" onclick="verifySubmission('${sub.id}')">✅ Sudah Diverifikasi</button>`;
    html += `<button class="btn-mod publish" onclick="publishToGallery('${sub.id}')">🌟 Unggah ke Galeri Utama</button>`;
  } else if (isReview || isRejected) {
    html += `<button class="btn-mod verify" onclick="verifySubmission('${sub.id}')">✅ Sudah Diverifikasi</button>`;
    html += `<button class="btn-mod publish" onclick="publishToGallery('${sub.id}')">🌟 Unggah ke Galeri Utama</button>`;
  } else if (isVerified) {
    html += `<button class="btn-mod publish" onclick="publishToGallery('${sub.id}')">🌟 Unggah ke Galeri Utama</button>`;
    html += `<button class="btn-mod done-badge" disabled>✓ Terverifikasi TACB</button>`;
  } else if (isGallery) {
    html += `<button class="btn-mod done-badge" disabled>🌟 Tayang di Galeri Utama</button>`;
  }
  html += `<button class="btn-mod inspect" onclick="openInspectModal('${sub.id}')">🔍 Inspeksi Detail / Catatan</button>`;
  html += `</div>`;
  return html;
}

function renderDatabaseList() {
  const container = document.getElementById("databaseContentContainer");
  if (!container) return;

  const list = getFilteredSubmissions();
  setText("dbShowingCount", `Menampilkan ${list.length} dari ${getAllSubmissions().length} berkas foto`);

  if (list.length === 0) {
    container.innerHTML = `
      <div style="background:#fff;border:1px solid var(--border-color);border-radius:16px;padding:48px 20px;text-align:center;color:var(--text-muted);">
        <div style="font-size:36px;margin-bottom:8px;">🗂️</div>
        <strong>Tidak ada foto laporan yang sesuai filter.</strong>
        <p style="font-size:12.5px;margin-top:4px;">Coba ubah filter status atau kata kunci pencarian.</p>
      </div>
    `;
    return;
  }

  if (adminState.dbDisplayMode === "grid") {
    container.innerHTML = `<div class="db-cards-grid">${list.map(sub => {
      const prof = getReporterProfile(sub.reporterName, sub);
      const bInfo = getBuildingInfo(sub.buildingId);
      return `
        <div class="photo-db-card">
          <div class="pdb-media" onclick="openInspectModal('${sub.id}')">
            <img src="${sub.userPhoto}" alt="${sub.buildingName}" />
            <span class="pdb-id-float">${sub.id}</span>
            <div class="pdb-status-float">${getStageBadgeHTML(sub.stage)}</div>
            <span class="pdb-angle-float">📐 ${sub.angleScore || '95% Presisi'}</span>
          </div>
          <div class="pdb-body">
            <div>
              <div class="bldg-title-row">
                <span class="bldg-num-tag">#${bInfo ? bInfo.number : '00'}</span>
                <span class="bldg-name">${sub.buildingName}</span>
              </div>
              <span class="cond-pill ${sub.conditionClass || 'cond-good'}">${sub.conditionLabel}</span>
            </div>

            <div class="pdb-reporter-strip">
              <div class="reporter-cell">
                <div class="reporter-avatar">
                  ${prof.avatar ? `<img src="${prof.avatar}" alt="${sub.reporterName}" />` : prof.initials}
                </div>
                <div>
                  <div class="reporter-name">${sub.reporterName}</div>
                  <div class="reporter-handle">${prof.handle} • ${prof.email}</div>
                  <div class="reporter-extra">📍 ${prof.alamat} • ${sub.timestamp}</div>
                </div>
              </div>
            </div>

            <p class="bldg-caption" style="max-width:none;">${sub.caption}</p>

            <div class="pdb-actions">
              ${getActionButtonsHTML(sub, "grid")}
            </div>
          </div>
        </div>
      `;
    }).join("")}</div>`;
    return;
  }

  // Default: Authoritative Government Database Table
  container.innerHTML = `
    <div class="db-table-wrapper">
      <table class="db-table">
        <thead>
          <tr>
            <th style="width:170px;">Foto Kiriman & Arsip</th>
            <th style="width:230px;">Identitas Pengirim (User App)</th>
            <th>Bangunan, Kondisi & Caption</th>
            <th style="width:175px;">Status Kurasi</th>
            <th style="width:205px;">Aksi Moderasi Dinas</th>
          </tr>
        </thead>
        <tbody>
          ${list.map(sub => {
            const prof = getReporterProfile(sub.reporterName, sub);
            const bInfo = getBuildingInfo(sub.buildingId);
            const syncTag = sub._source === "user_app"
              ? `<span style="background:#dcfce7;color:#166534;font-size:9.5px;font-weight:800;padding:1px 6px;border-radius:4px;">📱 Sinkron App User</span>`
              : "";
            return `
              <tr>
                <td>
                  <div class="photo-pair-cell">
                    <div class="thumb-box" onclick="openInspectModal('${sub.id}')" title="Klik untuk inspeksi perbandingan sudut">
                      <img src="${sub.userPhoto}" alt="${sub.buildingName}" />
                      <span class="thumb-tag">Terkini</span>
                    </div>
                    <div class="thumb-box vintage" onclick="openInspectModal('${sub.id}')" title="Arsip Pembanding 1928">
                      <img src="${sub.vintagePhoto}" alt="Arsip Kuno" />
                      <span class="thumb-tag">1928</span>
                    </div>
                  </div>
                  <div class="meta-sub-row" style="margin-top:6px;">
                    <span style="font-family:monospace;font-weight:700;color:var(--gov-primary);">${sub.id}</span>
                    <span>📐 ${sub.angleScore || '95%'}</span>
                  </div>
                </td>

                <td>
                  <div class="reporter-cell">
                    <div class="reporter-avatar">
                      ${prof.avatar ? `<img src="${prof.avatar}" alt="${sub.reporterName}" />` : prof.initials}
                    </div>
                    <div>
                      <div class="reporter-name">${sub.reporterName}</div>
                      <div class="reporter-handle">${prof.handle}</div>
                      <div class="reporter-extra">📧 ${prof.email}</div>
                      <div class="reporter-extra">🎂 ${prof.ttl}</div>
                      <div class="reporter-extra">📍 ${prof.alamat}</div>
                    </div>
                  </div>
                </td>

                <td>
                  <div class="bldg-title-row">
                    <span class="bldg-num-tag">Pin ${bInfo ? bInfo.number : '00'}</span>
                    <span class="bldg-name">${sub.buildingName}</span>
                    ${syncTag}
                  </div>
                  <span class="cond-pill ${sub.conditionClass || 'cond-good'}">${sub.conditionLabel}</span>
                  <p class="bldg-caption">"${sub.caption}"</p>
                  <div class="meta-sub-row">
                    <span>🕒 ${sub.timestamp}</span>
                    <span>📍 Zona Eropa Kota Lama</span>
                  </div>
                </td>

                <td>
                  ${getStageBadgeHTML(sub.stage)}
                  <div class="reporter-extra" style="margin-top:6px;">
                    ${sub.verifiedDate ? `Diverifikasi:<br><strong>${sub.verifiedDate}</strong>` : `Menunggu tindakan petugas TACB`}
                  </div>
                </td>

                <td>
                  ${getActionButtonsHTML(sub, "table")}
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

// ==========================================================================
// MODERATION ACTIONS (VERIFY, PUBLISH TO MAIN GALLERY, REJECT)
// ==========================================================================
function getCurrentWIBTimestamp() {
  const d = new Date();
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} WIB`;
}

window.startReviewSubmission = function(id) {
  const sub = findSubmissionById(id);
  if (!sub) return;

  sub.stage = "sedang_review";
  sub.stageStep = 2;
  sub.tacbNotes = `Sedang ditinjau oleh ${CURATOR_NAME} untuk pencocokan sudut foto kuno dan kondisi struktur fisik.`;

  saveAllData();
  renderAll();
  if (adminState.activeInspectId === id) openInspectModal(id);
  showAdminToast(`🔍 ${sub.id} (${sub.buildingName}) masuk tahap SEDANG DIREVIEW TACB.`);
};

window.verifySubmission = function(id, customNote = null) {
  const sub = findSubmissionById(id);
  if (!sub) return;

  sub.stage = "terverifikasi";
  sub.stageStep = 3;
  sub.verifiedDate = getCurrentWIBTimestamp();
  sub.tacbNotes = customNote && customNote.trim()
    ? customNote.trim()
    : `Sudah diverifikasi sahih oleh ${CURATOR_NAME}. Foto memenuhi akurasi sudut dan tercatat pada database pemantauan cagar budaya Kota Surabaya.`;

  saveAllData();
  renderAll();
  if (adminState.activeInspectId === id) openInspectModal(id);
  showAdminToast(`✅ ${sub.id} (${sub.buildingName}) ditandai SUDAH DIVERIFIKASI oleh Disbudporapar!`);
};

window.publishToGallery = function(id, customNote = null) {
  const sub = findSubmissionById(id);
  if (!sub) return;

  sub.stage = "galeri_utama";
  sub.stageStep = 4;
  sub.verifiedDate = sub.verifiedDate || getCurrentWIBTimestamp();
  sub.tacbNotes = customNote && customNote.trim()
    ? customNote.trim()
    : `DIVERIFIKASI & RESMI DIUNGGAH KE GALERI UTAMA PUBLIK oleh ${CURATOR_NAME}. Kredit dokumentasi: ${sub.reporterName}.`;

  saveAllData();
  renderAll();
  if (adminState.activeInspectId === id) openInspectModal(id);
  showAdminToast(`🌟 ${sub.id} (${sub.buildingName}) resmi DIUNGGAH KE GALERI UTAMA!`);
};

window.rejectSubmission = function(id, customNote = null) {
  const sub = findSubmissionById(id);
  if (!sub) return;

  const reason = customNote && customNote.trim()
    ? customNote.trim()
    : prompt("Masukkan alasan penolakan / permintaan foto ulang:", "Foto kurang tajam atau sudut pengambilan belum sesuai panduan arsip kuno. Mohon unggah ulang.");
  if (reason === null) return;

  sub.stage = "ditolak";
  sub.stageStep = 1;
  sub.tacbNotes = `Ditolak oleh ${CURATOR_NAME}: ${reason}`;
  sub.verifiedDate = getCurrentWIBTimestamp();

  saveAllData();
  renderAll();
  closeInspectModal();
  showAdminToast(`✕ ${sub.id} ditandai Ditolak / Minta Foto Ulang.`);
};

window.unpublishFromGallery = function(id) {
  const sub = findSubmissionById(id);
  if (!sub) return;
  sub.stage = "terverifikasi";
  sub.stageStep = 3;
  sub.tacbNotes = `Ditarik sementara dari etalase Galeri Utama oleh ${CURATOR_NAME} (status tetap Terverifikasi).`;
  saveAllData();
  renderAll();
  showAdminToast(`↩ ${sub.id} ditarik dari Galeri Utama ke status Terverifikasi.`);
};

// ==========================================================================
// VIEW 2: GALERI UTAMA PUBLIK
// ==========================================================================
function renderMainGallery() {
  const grid = document.getElementById("mainGalleryGrid");
  if (!grid) return;

  const published = getAllSubmissions().filter(s => s.stage === "galeri_utama");
  setText("galleryTotalBadge", `${published.length} Foto Tayang Publik`);

  if (published.length === 0) {
    grid.innerHTML = `<p style="color:var(--text-muted);">Belum ada foto yang dipublikasikan ke Galeri Utama.</p>`;
    return;
  }

  grid.innerHTML = published.map(sub => {
    const prof = getReporterProfile(sub.reporterName);
    return `
      <div class="gallery-card">
        <div class="gallery-card-img" onclick="openInspectModal('${sub.id}')">
          <img src="${sub.userPhoto}" alt="${sub.buildingName}" />
          <span class="gallery-official-seal">🌟 GALERI UTAMA • DISBUDPORAPAR</span>
        </div>
        <div class="gallery-card-body">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px;">
            <h4 style="font-family:var(--font-display);font-size:15px;color:var(--gov-primary);">${sub.buildingName}</h4>
            <span class="cond-pill ${sub.conditionClass || 'cond-good'}">${sub.conditionLabel}</span>
          </div>
          <p style="font-size:12px;color:var(--text-secondary);margin-bottom:10px;line-height:1.45;">"${sub.caption}"</p>
          <div style="background:var(--bg-subtle);border-radius:8px;padding:8px 10px;font-size:11.5px;margin-bottom:10px;">
            <div><strong>Kontributor:</strong> ${sub.reporterName} (${prof.handle})</div>
            <div style="color:var(--text-muted);font-size:10.5px;">Terverifikasi: ${sub.verifiedDate || sub.timestamp} • ${sub.angleScore || '96% Presisi'}</div>
          </div>
          <div style="display:flex;gap:8px;">
            <button class="btn-mod inspect" style="flex:1;" onclick="openInspectModal('${sub.id}')">🔍 Bandingkan 1928</button>
            <button class="btn-mod reject" onclick="unpublishFromGallery('${sub.id}')">↩ Tarik</button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// ==========================================================================
// VIEW 3: PEMANTAUAN KONDISI 15 BANGUNAN, GOOGLE MAPS & PENUGASAN TIM TACB
// ==========================================================================
function formatDateIndo(isoDate) {
  if (!isoDate) return "Segera";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return `${parseInt(parts[2], 10)} ${months[parseInt(parts[1], 10) - 1] || parts[1]} ${parts[0]}`;
}

function renderAssignedTacbBox(buildingId, buildingName) {
  const sched = adminState.tacbSchedules[buildingId];
  const memberIds = sched?.members || [];
  const memberObjs = typeof TACB_MEMBERS !== "undefined"
    ? memberIds.map(id => TACB_MEMBERS.find(m => m.id === id)).filter(Boolean)
    : [];

  const dateLine = sched
    ? `📅 ${formatDateIndo(sched.date)}, ${sched.time || "09:00"} WIB`
    : "📅 Terjadwal Inspeksi TACB";

  const pillsHtml = memberObjs.length > 0
    ? memberObjs.map(m => `<span class="tacb-member-pill">👤 ${m.name} (${m.position})</span>`).join("")
    : `<span class="tacb-member-pill">Tim TACB Kota Surabaya</span>`;

  const notesHtml = sched?.notes
    ? `<div style="margin-top:5px;font-size:11px;color:#166534;"><strong>Fokus:</strong> ${sched.notes}</div>`
    : "";

  return `
    <div class="tacb-assigned-card">
      <div class="tacb-date-line">
        <span>✓ ${dateLine}</span>
        <button type="button" onclick="openTacbScheduleModal(['${buildingId}'])" style="background:#ffffff;border:1px solid #86efac;color:#166534;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:700;cursor:pointer;">
          ✏️ Ubah Tim
        </button>
      </div>
      <div style="font-size:10.5px;font-weight:700;color:#15803d;">Tim TACB Ditugaskan:</div>
      <div class="tacb-assigned-pills">${pillsHtml}</div>
      ${notesHtml}
    </div>
  `;
}

function renderAdminGoogleMapsPanel() {
  const listEl = document.getElementById("adminGmapsList");
  if (!listEl || typeof HERITAGE_BUILDINGS === "undefined") return;

  const sorted = [...HERITAGE_BUILDINGS].sort((a, b) => parseInt(a.number, 10) - parseInt(b.number, 10));
  listEl.innerHTML = sorted.map(b => {
    const isAct = b.id === adminState.activeAdminMapId;
    const gUrl = typeof getGoogleMapsDirUrl === "function"
      ? getGoogleMapsDirUrl(b)
      : `https://www.google.com/maps/dir/?api=1&destination=${b.geoCoords[0]},${b.geoCoords[1]}`;
    const dot = b.statusKondisiDefault === "kritis" ? "🔴" : (b.statusKondisiDefault === "rusak_ringan" ? "🟡" : "🟢");
    return `
      <div class="admin-gmap-row ${isAct ? "active" : ""}" onclick="focusAdminGoogleMap('${b.id}')">
        <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
          <span class="admin-gmap-pin">${b.number}</span>
          <div style="min-width:0;">
            <div style="font-size:12.5px;font-weight:800;color:var(--gov-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${dot} ${b.name}</div>
            <div style="font-size:10.5px;color:var(--text-muted);font-family:monospace;">${b.geoCoords[0]}, ${b.geoCoords[1]} • ${b.street}</div>
          </div>
        </div>
        <a class="btn-gmaps-sm" href="${gUrl}" target="_blank" rel="noopener" onclick="event.stopPropagation();">
          📍 Rute ↗
        </a>
      </div>
    `;
  }).join("");

  focusAdminGoogleMap(adminState.activeAdminMapId, false);
}

window.focusAdminGoogleMap = function(buildingId, reRenderList = true) {
  if (typeof HERITAGE_BUILDINGS === "undefined") return;
  const b = HERITAGE_BUILDINGS.find(x => x.id === buildingId) || HERITAGE_BUILDINGS[0];
  if (!b) return;
  adminState.activeAdminMapId = b.id;

  const iframe = document.getElementById("adminGoogleMapIframe");
  const embedUrl = typeof getGoogleMapsEmbedUrl === "function"
    ? getGoogleMapsEmbedUrl(b)
    : `https://maps.google.com/maps?q=${b.geoCoords[0]},${b.geoCoords[1]}&z=17&output=embed`;
  if (iframe && iframe.getAttribute("data-bldg") !== b.id) {
    iframe.src = embedUrl;
    iframe.setAttribute("data-bldg", b.id);
  }

  setText("adminGmapsActiveLabel", `Pin ${b.number}: ${b.name} (${b.geoCoords[0]}, ${b.geoCoords[1]}) — ${b.street}`);
  const fullBtn = document.getElementById("adminGmapsOpenFullBtn");
  if (fullBtn) {
    fullBtn.href = typeof getGoogleMapsDirUrl === "function"
      ? getGoogleMapsDirUrl(b)
      : `https://www.google.com/maps/dir/?api=1&destination=${b.geoCoords[0]},${b.geoCoords[1]}`;
  }

  if (reRenderList) {
    renderAdminGoogleMapsPanel();
  }
};

function renderCriticalMonitoring() {
  renderAdminGoogleMapsPanel();

  const grid = document.getElementById("criticalBuildingsGrid");
  if (!grid || typeof HERITAGE_BUILDINGS === "undefined") return;

  const allSubs = getAllSubmissions();
  // Sort so critical & light damage buildings appear first
  const priorityWeight = { kritis: 0, rusak_sedang: 1, rusak_ringan: 2, bagus: 3 };
  const sorted = [...HERITAGE_BUILDINGS].sort((a, b) =>
    (priorityWeight[a.statusKondisiDefault] ?? 3) - (priorityWeight[b.statusKondisiDefault] ?? 3)
  );

  grid.innerHTML = sorted.map(b => {
    const bSubs = allSubs.filter(s => s.buildingId === b.id);
    const isCrit = b.statusKondisiDefault === "kritis";
    const isWarn = b.statusKondisiDefault === "rusak_ringan";
    const isScheduled = adminState.scheduledInspections.includes(b.id);
    const condCls = isCrit ? "cond-critical" : (isWarn ? "cond-light" : "cond-good");
    const gUrl = typeof getGoogleMapsDirUrl === "function"
      ? getGoogleMapsDirUrl(b)
      : `https://www.google.com/maps/dir/?api=1&destination=${b.geoCoords[0]},${b.geoCoords[1]}`;

    return `
      <div class="bstatus-card ${isCrit ? 'is-critical' : (isWarn ? 'is-warning' : '')}">
        <img class="bstatus-img" src="${b.photo}" alt="${b.name}" />
        <div style="flex:1;min-width:0;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:13.5px;color:var(--gov-primary);">${b.number}. ${b.name}</strong>
            <a class="btn-gmaps-sm" href="${gUrl}" target="_blank" rel="noopener">📍 G-Maps ↗</a>
          </div>
          <div style="font-size:11px;color:var(--text-muted);margin-bottom:6px;">${b.street} • <span style="font-family:monospace;">${b.geoCoords[0]}, ${b.geoCoords[1]}</span></div>
          <span class="cond-pill ${condCls}">${b.statusLabel}</span>
          <div style="font-size:11px;color:var(--text-secondary);margin-top:6px;">
            📥 <strong>${bSubs.length}</strong> foto masuk di database • Total riwayat: ${b.reportsCount}
          </div>
          <div style="margin-top:8px;">
            ${isScheduled
              ? renderAssignedTacbBox(b.id, b.name)
              : `<button class="btn-mod ${isCrit ? 'reject' : 'inspect'}" onclick="openTacbScheduleModal(['${b.id}'])">📅 Jadwalkan &amp; Pilih Tim TACB</button>`
            }
          </div>
        </div>
      </div>
    `;
  }).join("");
}

window.scheduleFieldInspection = function(buildingId, buildingName) {
  openTacbScheduleModal([buildingId]);
};

// ==========================================================================
// MODAL PENUGASAN ANGGOTA TIM TACB KOTA SURABAYA
// ==========================================================================
function initTacbScheduleForm() {
  const form = document.getElementById("tacbScheduleForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const checked = Array.from(document.querySelectorAll('input[name="tacbMemberCheck"]:checked')).map(el => el.value);
    if (checked.length === 0) {
      alert("Mohon pilih minimal 1 anggota Tim TACB yang akan bertugas!");
      return;
    }

    const visitDate = document.getElementById("tacbVisitDate")?.value || "2026-12-12";
    const visitTime = document.getElementById("tacbVisitTime")?.value || "09:00";
    const visitNotes = (document.getElementById("tacbVisitNotes")?.value || "").trim();

    adminState.tacbModalTargetIds.forEach(bId => {
      if (!adminState.scheduledInspections.includes(bId)) {
        adminState.scheduledInspections.push(bId);
      }
      adminState.tacbSchedules[bId] = {
        members: checked,
        date: visitDate,
        time: visitTime,
        notes: visitNotes || "Inspeksi struktur fisik dan penyusunan rekomendasi konservasi bangunan cagar budaya.",
        assignedBy: CURATOR_NAME
      };
    });

    const assignedNames = (typeof TACB_MEMBERS !== "undefined" ? TACB_MEMBERS : [])
      .filter(m => checked.includes(m.id))
      .map(m => m.name)
      .join(", ");

    saveAllData();
    closeTacbScheduleModal();
    renderCriticalMonitoring();
    renderDailyDigest();
    showAdminToast(`📅 Jadwal inspeksi tersimpan (${formatDateIndo(visitDate)}, ${visitTime} WIB)! Tim TACB: ${assignedNames}.`);
  });
}

window.openTacbScheduleModal = function(buildingIds) {
  const backdrop = document.getElementById("tacbScheduleModalBackdrop");
  const infoSlot = document.getElementById("tacbTargetBuildingInfo");
  const listSlot = document.getElementById("tacbMembersChecklist");
  if (!backdrop || !infoSlot || !listSlot || typeof HERITAGE_BUILDINGS === "undefined") return;

  const ids = Array.isArray(buildingIds) ? buildingIds : [buildingIds];
  adminState.tacbModalTargetIds = ids;

  const targetBuildings = ids.map(id => HERITAGE_BUILDINGS.find(b => b.id === id)).filter(Boolean);
  if (targetBuildings.length === 0) return;

  const existingSched = ids.length === 1 ? adminState.tacbSchedules[ids[0]] : null;

  if (targetBuildings.length === 1) {
    const b = targetBuildings[0];
    const gUrl = typeof getGoogleMapsDirUrl === "function" ? getGoogleMapsDirUrl(b) : "#";
    setText("tacbModalTitle", `📅 Penugasan Tim TACB — ${b.name}`);
    infoSlot.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <div>
          <strong style="font-size:14px;color:var(--gov-primary);">Pin ${b.number}. ${b.name}</strong>
          <div style="font-size:11.5px;color:var(--text-muted);">${b.street} (${b.geoCoords[0]}, ${b.geoCoords[1]})</div>
        </div>
        <a class="btn-gmaps-sm" href="${gUrl}" target="_blank" rel="noopener">📍 Buka Google Maps ↗</a>
      </div>
    `;
  } else {
    setText("tacbModalTitle", `📅 Penugasan Massal Tim TACB (${targetBuildings.length} Bangunan)`);
    infoSlot.innerHTML = `
      <strong style="font-size:13px;color:var(--gov-primary);">Bangunan Rusak Sedang &amp; Kritis yang Dijadwalkan:</strong>
      <div style="font-size:12px;color:var(--text-secondary);margin-top:4px;">
        ${targetBuildings.map(b => `• <strong>${b.name}</strong> (${b.street})`).join("<br>")}
      </div>
    `;
  }

  // Render 5 Official TACB Members Checkboxes
  const defaultChecked = existingSched ? existingSched.members : ["retno", "handinoto"];
  const members = typeof TACB_MEMBERS !== "undefined" ? TACB_MEMBERS : [];
  listSlot.innerHTML = members.map(m => `
    <label class="tacb-member-option">
      <input type="checkbox" name="tacbMemberCheck" value="${m.id}" ${defaultChecked.includes(m.id) ? "checked" : ""} />
      <div>
        <div class="tacb-member-name">${m.name}</div>
        <div class="tacb-member-role"><strong>${m.position}</strong> — ${m.expertise}</div>
      </div>
    </label>
  `).join("");

  // Default date (tomorrow) or existing schedule
  const dateInput = document.getElementById("tacbVisitDate");
  const timeInput = document.getElementById("tacbVisitTime");
  const notesInput = document.getElementById("tacbVisitNotes");
  if (dateInput) dateInput.value = existingSched?.date || "2026-12-12";
  if (timeInput) timeInput.value = existingSched?.time || "09:00";
  if (notesInput) notesInput.value = existingSched?.notes || "";

  backdrop.classList.add("active");
};

window.closeTacbScheduleModal = function() {
  document.getElementById("tacbScheduleModalBackdrop")?.classList.remove("active");
};

// ==========================================================================
// VIEW 4: DIREKTORI IDENTITAS KONTRIBUTOR NETIZEN
// ==========================================================================
function renderContributors() {
  const grid = document.getElementById("contributorsGrid");
  if (!grid) return;

  const allSubs = getAllSubmissions();
  const grouped = {};
  allSubs.forEach(s => {
    if (!grouped[s.reporterName]) {
      grouped[s.reporterName] = { name: s.reporterName, total: 0, verified: 0, gallery: 0, buildings: new Set() };
    }
    const g = grouped[s.reporterName];
    g.total++;
    if (s.stage === "terverifikasi" || s.stage === "galeri_utama") g.verified++;
    if (s.stage === "galeri_utama") g.gallery++;
    g.buildings.add(s.buildingName);
  });

  const contributors = Object.values(grouped).sort((a, b) => b.total - a.total || b.verified - a.verified);

  grid.innerHTML = contributors.map(c => {
    const prof = getReporterProfile(c.name);
    return `
      <div class="contributor-card">
        <div class="reporter-cell" style="margin-bottom:12px;">
          <div class="reporter-avatar" style="width:46px;height:46px;font-size:15px;">
            ${prof.avatar ? `<img src="${prof.avatar}" alt="${c.name}" />` : prof.initials}
          </div>
          <div>
            <div class="reporter-name" style="font-size:14.5px;">${c.name}</div>
            <div class="reporter-handle">${prof.handle}</div>
            <div class="reporter-extra">${prof.level}</div>
          </div>
        </div>
        <div style="font-size:11.5px;color:var(--text-secondary);background:var(--bg-subtle);padding:9px 11px;border-radius:8px;margin-bottom:12px;">
          <div>📧 Email: <strong>${prof.email}</strong></div>
          <div>🎂 TTL: ${prof.ttl}</div>
          <div>📍 Alamat: ${prof.alamat}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
          <div style="background:#f8fafc;border:1px solid var(--border-color);border-radius:8px;padding:7px 4px;">
            <strong style="font-size:16px;color:var(--gov-primary);display:block;">${c.total}</strong>
            <span style="font-size:10px;color:var(--text-muted);">Unggahan</span>
          </div>
          <div style="background:#dcfce7;border:1px solid #86efac;border-radius:8px;padding:7px 4px;">
            <strong style="font-size:16px;color:#166534;display:block;">${c.verified}</strong>
            <span style="font-size:10px;color:#166534;">Terverifikasi</span>
          </div>
          <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:7px 4px;">
            <strong style="font-size:16px;color:#92400e;display:block;">${c.gallery}</strong>
            <span style="font-size:10px;color:#92400e;">Galeri Utama</span>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// ==========================================================================
// INSPECTION & CURATION MODAL (SPLIT BEFORE/AFTER SLIDER)
// ==========================================================================
window.openInspectModal = function(id) {
  const sub = findSubmissionById(id);
  if (!sub) return;
  adminState.activeInspectId = id;

  const prof = getReporterProfile(sub.reporterName, sub);
  const bInfo = getBuildingInfo(sub.buildingId);

  setText("modalInspectTitle", `Inspeksi Kurasi — ${sub.buildingName} (${sub.id})`);
  document.getElementById("modalVintageImg").src = sub.vintagePhoto;
  document.getElementById("modalCurrentImg").src = sub.userPhoto;

  // Reset slider to 50%
  const cmpBox = document.getElementById("modalCompareBox");
  const handle = document.getElementById("modalCompareHandle");
  if (cmpBox) cmpBox.style.setProperty("--clip-pos", "50%");
  if (handle) handle.style.left = "50%";

  // Populate metadata (tanpa KTP/NIK — data Sign Up + Google Maps link)
  const gLink = bInfo && typeof getGoogleMapsDirUrl === "function" ? getGoogleMapsDirUrl(bInfo) : "https://www.google.com/maps/search/?api=1&query=Kota+Lama+Surabaya";
  document.getElementById("modalMetaGrid").innerHTML = `
    <div><span class="m-lbl">Nama &amp; Email Pengirim</span><span class="m-val">${sub.reporterName} (${prof.email})</span></div>
    <div><span class="m-lbl">TTL &amp; Alamat</span><span class="m-val">${prof.ttl} • ${prof.alamat}</span></div>
    <div><span class="m-lbl">Waktu Unggah</span><span class="m-val">${sub.timestamp}</span></div>
    <div><span class="m-lbl">Titik Google Maps</span><span class="m-val"><a href="${gLink}" target="_blank" rel="noopener" style="color:#1d4ed8;text-decoration:none;">📍 ${bInfo ? bInfo.geoCoords.join(", ") : "-7.237, 112.738"} ↗</a></span></div>
  `;

  // Right side curation details
  document.getElementById("modalStatusSlot").innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
      ${getStageBadgeHTML(sub.stage)}
      <span class="cond-pill ${sub.conditionClass || 'cond-good'}">${sub.conditionLabel}</span>
    </div>
  `;
  setText("modalCaptionText", `"${sub.caption}"`);
  document.getElementById("modalCuratorNoteInput").value = sub.tacbNotes || "";

  // Wire decision buttons
  document.getElementById("modalBtnVerify").onclick = () => {
    const note = document.getElementById("modalCuratorNoteInput").value;
    verifySubmission(sub.id, note);
  };
  document.getElementById("modalBtnPublish").onclick = () => {
    const note = document.getElementById("modalCuratorNoteInput").value;
    publishToGallery(sub.id, note);
  };
  document.getElementById("modalBtnReject").onclick = () => {
    const note = document.getElementById("modalCuratorNoteInput").value;
    rejectSubmission(sub.id, note);
  };

  document.getElementById("inspectModalBackdrop").classList.add("active");
};

window.closeInspectModal = function() {
  adminState.activeInspectId = null;
  document.getElementById("inspectModalBackdrop")?.classList.remove("active");
};

function initModalComparisonSlider() {
  const box = document.getElementById("modalCompareBox");
  const handle = document.getElementById("modalCompareHandle");
  if (!box || !handle) return;

  let dragging = false;
  const move = (clientX) => {
    const rect = box.getBoundingClientRect();
    let pct = ((clientX - rect.left) / rect.width) * 100;
    pct = Math.max(0, Math.min(100, pct));
    box.style.setProperty("--clip-pos", `${pct}%`);
    handle.style.left = `${pct}%`;
  };

  box.addEventListener("mousedown", (e) => { dragging = true; move(e.clientX); });
  window.addEventListener("mousemove", (e) => { if (dragging) move(e.clientX); });
  window.addEventListener("mouseup", () => { dragging = false; });
  box.addEventListener("touchstart", (e) => { if (e.touches[0]) { dragging = true; move(e.touches[0].clientX); } }, { passive: true });
  window.addEventListener("touchmove", (e) => { if (dragging && e.touches[0]) move(e.touches[0].clientX); }, { passive: true });
  window.addEventListener("touchend", () => { dragging = false; });
}

// ==========================================================================
// UTILITIES: SYNC, SIMULATE INCOMING PHOTO, EXPORT CSV, RESET
// ==========================================================================
window.syncFromUserApp = function() {
  loadAllData();
  renderAll();
  showAdminToast("🔄 Database berhasil disinkronkan dengan unggahan terbaru dari Aplikasi Netizen!");
};

window.simulateIncomingPhoto = function() {
  const samples = [
    {
      buildingId: "gedung_maybank",
      buildingName: "Gedung Maybank",
      reporterName: "Bagus Santoso",
      condition: "bagus",
      conditionLabel: "Tetap Bagus & Terawat",
      conditionClass: "cond-good",
      photo: "assets/images/buildings/photos/gedung_maybank.jpg",
      vintage: "assets/images/buildings/vintage/gedung_maybank.jpg",
      caption: "Pilar fasad eks Nutsspaarbank 1914 di tikungan Jl. Rajawali terpantau sangat bersih, tidak ada kerusakan pada jendela kayu ganda."
    },
    {
      buildingId: "taman_sejarah",
      buildingName: "Center Point Taman Sejarah",
      reporterName: "Rizky Pratama",
      condition: "bagus",
      conditionLabel: "Tetap Bagus & Ramai Wisata",
      conditionClass: "cond-good",
      photo: "assets/images/buildings/photos/taman_sejarah.jpg",
      vintage: "assets/images/buildings/vintage/taman_sejarah.jpg",
      caption: "Kondisi monumen Taman Sejarah, plakat informasi 10 November, dan paving area pejalan kaki terawat rapi tanpa sampah."
    },
    {
      buildingId: "hoofdbureau",
      buildingName: "Museum Polrestabes Surabaya",
      reporterName: "Nadia Kusuma (Arsitektur ITS)",
      condition: "rusak_ringan",
      conditionLabel: "Rusak Ringan (Cat Pagar)",
      conditionClass: "cond-light",
      photo: "assets/images/buildings/photos/museum_hoofdbureau.jpg",
      vintage: "assets/images/buildings/vintage/museum_hoofdbureau.jpg",
      caption: "Bangunan utama Hoofdbureau Jl. Sikatan sangat kokoh, hanya bagian cat pagar besi sisi barat mulai pudar terkena panas."
    }
  ];

  const pick = samples[Math.floor(Math.random() * samples.length)];
  const newId = `SUB-SBY-${Math.floor(820 + Math.random() * 170)}`;
  const newRecord = {
    id: newId,
    buildingId: pick.buildingId,
    buildingName: pick.buildingName,
    reporterName: pick.reporterName,
    timestamp: getCurrentWIBTimestamp(),
    stage: "terupload",
    stageStep: 1,
    condition: pick.condition,
    conditionLabel: pick.conditionLabel,
    conditionClass: pick.conditionClass,
    userPhoto: pick.photo,
    vintagePhoto: pick.vintage,
    angleMatched: true,
    angleScore: `${Math.floor(92 + Math.random() * 7)}% Presisi`,
    caption: pick.caption,
    pointsAwarded: 50,
    tacbNotes: "Kiriman baru diterima dari Aplikasi Netizen. Menunggu verifikasi petugas Disbudporapar.",
    verifiedDate: null,
    _source: "community"
  };

  adminState.communitySubmissions.unshift(newRecord);
  saveAllData();
  switchAdminView("database");
  renderAll();
  showAdminToast(`📥 Foto baru masuk: ${newRecord.buildingName} oleh ${newRecord.reporterName} (${newId})!`);
};

window.exportDatabaseCSV = function() {
  const rows = [
    ["ID Laporan", "Bangunan Cagar Budaya", "Nama Pengirim", "Username", "Domisili", "Waktu Unggah", "Kondisi Fisik", "Status Kurasi", "Presisi Sudut", "Caption", "Catatan TACB"]
  ];
  getAllSubmissions().forEach(s => {
    const prof = getReporterProfile(s.reporterName);
    rows.push([
      s.id, s.buildingName, s.reporterName, prof.handle, prof.district,
      s.timestamp, s.conditionLabel, s.stage, s.angleScore || "",
      (s.caption || "").replace(/"/g, '""'),
      (s.tacbNotes || "").replace(/"/g, '""')
    ]);
  });

  const csvContent = "\uFEFF" + rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Database_Foto_Cagar_Budaya_Disbudporapar_Surabaya.csv";
  a.click();
  URL.revokeObjectURL(url);
  showAdminToast("📄 Database CSV berhasil diunduh!");
};

window.resetAdminDemo = function() {
  if (!confirm("Reset seluruh database moderasi ke kondisi awal simulasi?")) return;
  localStorage.removeItem("khs_admin_community");
  localStorage.removeItem("khs_admin_inspections");
  localStorage.removeItem("khs_admin_tacb_schedules");
  adminState.communitySubmissions = JSON.parse(JSON.stringify(INITIAL_COMMUNITY_SUBMISSIONS));
  adminState.scheduledInspections = [];
  adminState.tacbSchedules = {};
  saveAllData();
  renderAll();
  showAdminToast("🔄 Database moderasi telah direset ke pengaturan awal.");
};

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.innerText = val;
}

function showAdminToast(msg) {
  const box = document.getElementById("adminToastContainer");
  if (!box) return;
  const t = document.createElement("div");
  t.className = "admin-toast";
  t.innerHTML = `<span>🏛️</span> <span>${msg}</span>`;
  box.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0";
    t.style.transition = "opacity 0.3s ease";
    setTimeout(() => t.remove(), 300);
  }, 4200);
}

// ==========================================================================
// VIEW 5: RANGKUMAN HARIAN OTOMATIS (AGREGASI 1.000+ LAPORAN/HARI)
// ==========================================================================
const DAILY_DIGEST_TEMPLATES = {
  "2026-12-10": {
    label: "10 Desember 2026",
    filteredOutDupes: 218,
    buildings: {
      penjara_kalisosok: { total: 48, good: 4, light: 10, medium: 12, crit: 22, status: "kritis", summary: "Konsensus 71% laporan warga hari ini mencatat retakan vertikal sepanjang ±2 meter pada dinding bata benteng sisi timur Jl. Kasuari dan pertumbuhan akar beringin liar yang menggerus struktur." },
      telkom_garuda:     { total: 64, good: 8, light: 14, medium: 38, crit: 4,  status: "rusak_sedang", summary: "38 foto terverifikasi GPS melaporkan rembesan air hujan pada kanopi beton selatan serta pengelupasan plester plafon teras seluas ±4 m². Perlu kunjungan pemeriksaan struktur Tim TACB." },
      gedung_cerutu:     { total: 96, good: 18, light: 26, medium: 49, crit: 3, status: "rusak_sedang", summary: "Lonjakan laporan kerusakan sedang (51%): lumut hitam menebal pada kubah silindris cerutu, cat dinding lantai 2 mengelupas lebar, dan indikasi talang air bocor di sudut barat." },
      gedung_singa:      { total: 74, good: 16, light: 21, medium: 35, crit: 2, status: "rusak_sedang", summary: "47% foto fokus pada sepasang patung singa bersayap Mendes da Costa dan lis bata H.P. Berlage yang mulai ditumbuhi lumut serta pengapuran. Direkomendasikan konservasi kering oleh TACB." },
      hotel_arcadia:     { total: 68, good: 32, light: 29, medium: 7, crit: 0,  status: "rusak_ringan", summary: "Mayoritas fasad terawat baik, namun 43% laporan mencatat noda air hujan pada lis jendela lantai 2 sisi Jl. Rajawali. Cukup pemeliharaan berkala oleh pengelola hotel." },
      hoofdbureau:       { total: 42, good: 20, light: 19, medium: 3, crit: 0,  status: "rusak_ringan", summary: "Bangunan utama eks Hoofdbureau kokoh dan bersih; 19 warga melaporkan cat pagar besi sisi barat mulai pudar akibat cuaca." },
      internatio:        { total: 158, good: 142, light: 14, medium: 2, crit: 0, status: "bagus", summary: "90% dari 158 laporan netizen hari ini menyatakan fasad utama dan pilar Art Deco dalam kondisi bersih, simetris, dan terawat prima." },
      jembatan_merah:    { total: 134, good: 118, light: 14, medium: 2, crit: 0, status: "bagus", summary: "88% laporan mengonfirmasi pagar besi merah cerah, bebas vandalisme, dan jalur pejalan kaki menuju Kembang Jepun rapi." },
      taman_sejarah:     { total: 126, good: 120, light: 6, medium: 0, crit: 0,  status: "bagus", summary: "95% konsensus sangat bagus: tugu monumen, plakat sejarah 10 November, dan area pedestrian bersih dan ramai wisatawan." },
      pos_kebonrojo:     { total: 94, good: 86, light: 8, medium: 0, crit: 0,    status: "bagus", summary: "91% laporan menyatakan revitalisasi Pos Bloc (eks HBS Soekarno) berjalan sangat baik tanpa merusak struktur fasad asli Bolsius." },
      de_javasche_bank:  { total: 78, good: 74, light: 4, medium: 0, crit: 0,    status: "bagus", summary: "95% laporan mengonfirmasi kubah tembaga, pilar Neo-Renaissance, dan taman depan Museum BI dalam kondisi sangat terawat." },
      gereja_kepanjen:   { total: 62, good: 59, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "95% laporan menilai bata ekspos Neo-Gotik, menara kembar, dan kaca patri mawar dalam kondisi prima." },
      ptpn_xi:           { total: 44, good: 39, light: 5, medium: 0, crit: 0,    status: "bagus", summary: "89% laporan menyatakan sayap simetris eks-HVA dan jalusi kayu jati di Jl. Merak utuh dan terawat." },
      pabrik_limoen:     { total: 28, good: 25, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "89% warga melaporkan pintu kayu hijau antik dan papan nama vintage Pabrik Siropen 1923 masih utuh." },
      gedung_maybank:    { total: 26, good: 23, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "88% laporan menyatakan pilar fasad eks Nutsspaarbank 1914 di tikungan Jl. Rajawali bersih dan kokoh." }
    }
  },
  "2026-12-09": {
    label: "09 Desember 2026",
    filteredOutDupes: 194,
    buildings: {
      penjara_kalisosok: { total: 44, good: 5, light: 10, medium: 11, crit: 18, status: "kritis", summary: "Laporan harian menunjukkan keretakan dinding bata sisi Jl. Kasuari belum tertangani dan lembap pasca hujan sore." },
      telkom_garuda:     { total: 58, good: 11, light: 16, medium: 29, crit: 2, status: "rusak_sedang", summary: "50% warga melaporkan kebocoran kanopi beton teras selatan saat hujan dan cat plafon mulai terkelupas." },
      gedung_cerutu:     { total: 88, good: 20, light: 26, medium: 40, crit: 2, status: "rusak_sedang", summary: "45% laporan menyoroti lumut kubah dan plesteran dinding atas yang mengelupas. Masuk antrean kunjungan TACB." },
      gedung_singa:      { total: 65, good: 22, light: 29, medium: 14, crit: 0, status: "rusak_ringan", summary: "Sebagian besar laporan mencatat lumut ringan di sekitar patung singa; mulai meningkat menjelang hari berikutnya." },
      hotel_arcadia:     { total: 60, good: 34, light: 22, medium: 4, crit: 0,  status: "rusak_ringan", summary: "Kondisi fasad cukup baik dengan beberapa bercak lembap pada bingkai jendela." },
      hoofdbureau:       { total: 38, good: 21, light: 15, medium: 2, crit: 0,  status: "rusak_ringan", summary: "Gedung utama terawat; cat pagar luar mulai memudar." },
      internatio:        { total: 146, good: 132, light: 12, medium: 2, crit: 0, status: "bagus", summary: "90% konsensus warga: fasad bersih dan pencahayaan malam berfungsi optimal." },
      jembatan_merah:    { total: 128, good: 114, light: 12, medium: 2, crit: 0, status: "bagus", summary: "Struktur pagar dan trotoar jembatan bersih dan terawat." },
      taman_sejarah:     { total: 118, good: 112, light: 6, medium: 0, crit: 0,  status: "bagus", summary: "Area publik titik nol Kota Lama bersih dan tertib." },
      pos_kebonrojo:     { total: 89, good: 82, light: 7, medium: 0, crit: 0,    status: "bagus", summary: "Fasad art deco dan area kreatif publik terawat sangat baik." },
      de_javasche_bank:  { total: 74, good: 70, light: 4, medium: 0, crit: 0,    status: "bagus", summary: "Kondisi eksterior dan ornamen Neo-Renaissance sangat prima." },
      gereja_kepanjen:   { total: 60, good: 57, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "Bangunan Neo-Gotik sangat terawat tanpa kendala fisik." },
      ptpn_xi:           { total: 42, good: 38, light: 4, medium: 0, crit: 0,    status: "bagus", summary: "Fasad simetris Jl. Merak dalam keadaan bersih dan kokoh." },
      pabrik_limoen:     { total: 30, good: 27, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "Operasional pabrik warisan kolonial berjalan lancar dan rapi." },
      gedung_maybank:    { total: 28, good: 25, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "Fasad kolonial terawat dengan baik." }
    }
  },
  "2026-12-08": {
    label: "08 Desember 2026",
    filteredOutDupes: 176,
    buildings: {
      penjara_kalisosok: { total: 41, good: 5, light: 11, medium: 10, crit: 15, status: "kritis", summary: "Kondisi dinding benteng timur terpantau rawan lembap dan ditumbuhi vegetasi liar." },
      telkom_garuda:     { total: 54, good: 12, light: 17, medium: 24, crit: 1, status: "rusak_sedang", summary: "44% laporan mencatat rembesan kanopi selatan dan cat plafon teras yang mulai terlepas." },
      gedung_cerutu:     { total: 82, good: 25, light: 38, medium: 19, crit: 0, status: "rusak_ringan", summary: "Cat menara mulai berlumut ringan; direkomendasikan pemantauan intensif." },
      gedung_singa:      { total: 60, good: 26, light: 26, medium: 8, crit: 0,  status: "rusak_ringan", summary: "Fasad bata merah kokoh, debu & lumut tipis pada area patung singa." },
      hotel_arcadia:     { total: 58, good: 44, light: 12, medium: 2, crit: 0,  status: "bagus", summary: "Fasad hotel heritage terawat baik dan bersih." },
      hoofdbureau:       { total: 36, good: 26, light: 10, medium: 0, crit: 0,  status: "bagus", summary: "Gedung utama dan gerbang Jl. Sikatan terawat rapi." },
      internatio:        { total: 140, good: 128, light: 10, medium: 2, crit: 0, status: "bagus", summary: "91% warga melaporkan bangunan dalam kondisi sangat terawat." },
      jembatan_merah:    { total: 122, good: 110, light: 10, medium: 2, crit: 0, status: "bagus", summary: "Kondisi jembatan dan tepi sungai bersih." },
      taman_sejarah:     { total: 114, good: 108, light: 6, medium: 0, crit: 0,  status: "bagus", summary: "Ruang terbuka publik sangat terawat." },
      pos_kebonrojo:     { total: 84, good: 78, light: 6, medium: 0, crit: 0,    status: "bagus", summary: "Bangunan eks HBS Soekarno bersih dan hidup." },
      de_javasche_bank:  { total: 70, good: 67, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "Museum BI terawat sangat baik." },
      gereja_kepanjen:   { total: 56, good: 53, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "Struktur Neo-Gotik prima dan bersih." },
      ptpn_xi:           { total: 40, good: 36, light: 4, medium: 0, crit: 0,    status: "bagus", summary: "Gedung HVA kokoh dan terawat." },
      pabrik_limoen:     { total: 30, good: 27, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "Pabrik Siropen 1923 terawat baik." },
      gedung_maybank:    { total: 28, good: 25, light: 3, medium: 0, crit: 0,    status: "bagus", summary: "Eksterior bangunan kolonial bersih." }
    }
  }
};

function getDailyDigestRecords() {
  if (typeof HERITAGE_BUILDINGS === "undefined") return { meta: null, records: [] };
  const tpl = DAILY_DIGEST_TEMPLATES[adminState.digestDate] || DAILY_DIGEST_TEMPLATES["2026-12-10"];
  const liveSubs = getAllSubmissions();

  let grandTotal = 0;
  let totalGoodConsensus = 0;
  let totalAnomaly = 0;

  const records = HERITAGE_BUILDINGS.map(b => {
    const base = tpl.buildings[b.id] || { total: 40, good: 35, light: 5, medium: 0, crit: 0, status: "bagus", summary: "Kondisi bangunan terpantau terawat." };
    // Add any live submissions in today's database for realism
    const liveCount = adminState.digestDate === "2026-12-10"
      ? liveSubs.filter(s => s.buildingId === b.id).length
      : 0;
    const total = base.total + liveCount;
    const good = base.good + (base.status === "bagus" ? liveCount : 0);
    const light = base.light + (base.status === "rusak_ringan" ? liveCount : 0);
    const medium = base.medium + (base.status === "rusak_sedang" ? liveCount : 0);
    const crit = base.crit + (base.status === "kritis" ? liveCount : 0);

    grandTotal += total;
    if (base.status === "bagus") totalGoodConsensus += total;
    else totalAnomaly += (medium + crit);

    const needsTacbVisit = base.status === "rusak_sedang" || base.status === "kritis";

    return {
      building: b,
      total, good, light, medium, crit,
      status: base.status,
      summary: base.summary,
      needsTacbVisit
    };
  });

  // Sort by severity: Kritis -> Rusak Sedang -> Rusak Ringan -> Bagus
  const order = { kritis: 0, rusak_sedang: 1, rusak_ringan: 2, bagus: 3 };
  records.sort((a, b) => (order[a.status] ?? 4) - (order[b.status] ?? 4) || b.total - a.total);

  return {
    meta: {
      dateLabel: tpl.label,
      grandTotal,
      filteredOutDupes: tpl.filteredOutDupes,
      totalGoodConsensus,
      totalAnomaly,
      flaggedCount: records.filter(r => r.needsTacbVisit).length
    },
    records
  };
}

function renderDailyDigest() {
  const funnelGrid = document.getElementById("triageFunnelGrid");
  const alertBanner = document.getElementById("tacbAlertBanner");
  const cardsGrid = document.getElementById("digestBuildingsGrid");
  if (!funnelGrid || !alertBanner || !cardsGrid) return;

  const { meta, records } = getDailyDigestRecords();
  if (!meta) return;

  setText("navCountTacbVisit", meta.flaggedCount);

  // 1. Render Automated Triage Funnel (1.000+ -> 15 summaries)
  funnelGrid.innerHTML = `
    <div class="funnel-step-card">
      <div class="funnel-step-lbl">1. Total Input Masuk</div>
      <div class="funnel-step-val">${meta.grandTotal.toLocaleString("id-ID")}</div>
      <div class="funnel-step-sub">Foto &amp; laporan netizen (${meta.dateLabel})</div>
    </div>
    <div class="funnel-step-card">
      <div class="funnel-step-lbl">2. Auto-Filter Duplikat &amp; Buram</div>
      <div class="funnel-step-val">-${meta.filteredOutDupes}</div>
      <div class="funnel-step-sub">Disaring otomatis (GPS, EXIF &amp; pHash AI)</div>
    </div>
    <div class="funnel-step-card">
      <div class="funnel-step-lbl">3. Auto-Agregasi "Tetap Bagus"</div>
      <div class="funnel-step-val">${meta.totalGoodConsensus.toLocaleString("id-ID")}</div>
      <div class="funnel-step-sub">Konsensus aman → langsung dirangkum sistem</div>
    </div>
    <div class="funnel-step-card highlight-alert">
      <div class="funnel-step-lbl">4. Ditandai Wajib Kunjungan TACB</div>
      <div class="funnel-step-val">${meta.flaggedCount} Gedung</div>
      <div class="funnel-step-sub">Status Rusak Sedang &amp; Kritis (${meta.totalAnomaly} bukti foto)</div>
    </div>
  `;

  // 2. Render Mandatory TACB Visit Alert Banner
  const flaggedList = records.filter(r => r.needsTacbVisit);
  const unscheduledFlagged = flaggedList.filter(r => !adminState.scheduledInspections.includes(r.building.id));
  const flaggedNames = flaggedList.map(r => `${r.building.name} (${r.status === "kritis" ? "Kritis" : "Rusak Sedang"})`).join(", ");

  alertBanner.innerHTML = `
    <div>
      <strong>🚨 Penandaan Otomatis Tim TACB — ${flaggedList.length} Bangunan Berstatus Rusak Sedang / Kritis (${meta.dateLabel})</strong>
      <p>Bangunan ditandai untuk kunjungan lapangan: <strong>${flaggedNames}</strong>.</p>
    </div>
    ${unscheduledFlagged.length > 0
      ? `<button class="btn-gov accent" onclick="scheduleAllFlaggedTACB()">📅 Jadwalkan Semua (${unscheduledFlagged.length}) ke Tim TACB</button>`
      : `<span class="status-pill st-terverifikasi" style="padding:7px 14px;font-size:12px;">✓ Seluruh Bangunan Rusak Sedang &amp; Kritis Sudah Terjadwal TACB</span>`
    }
  `;

  // 3. Apply filter chip
  let filtered = records;
  if (adminState.digestFilter === "tacb_required") {
    filtered = records.filter(r => r.needsTacbVisit);
  } else if (adminState.digestFilter !== "all") {
    filtered = records.filter(r => r.status === adminState.digestFilter);
  }
  setText("digestShowingCount", `Menampilkan ${filtered.length} dari 15 Rangkuman Bangunan (${meta.dateLabel})`);

  // 4. Render Daily Building Summary Cards
  cardsGrid.innerHTML = filtered.map(r => {
    const b = r.building;
    const pctGood = Math.round((r.good / r.total) * 100);
    const pctLight = Math.round((r.light / r.total) * 100);
    const pctMed = Math.round((r.medium / r.total) * 100);
    const pctCrit = Math.max(0, 100 - pctGood - pctLight - pctMed);
    const isScheduled = adminState.scheduledInspections.includes(b.id);

    let cardClass = "";
    let ribbonClass = "ribbon-bagus";
    let ribbonText = "🟢 TETAP BAGUS • TERPANTAU AMAN (AUTO-AGREGASI)";
    if (r.status === "kritis") {
      cardClass = "flag-kritis";
      ribbonClass = "ribbon-kritis";
      ribbonText = "🔴 KONDISI KRITIS • WAJIB KUNJUNGAN DARURAT TACB (1×24 JAM)";
    } else if (r.status === "rusak_sedang") {
      cardClass = "flag-rusak-sedang";
      ribbonClass = "ribbon-sedang";
      ribbonText = "🟠 RUSAK SEDANG • DITANDAI UNTUK KUNJUNGAN LAPANGAN TACB";
    } else if (r.status === "rusak_ringan") {
      ribbonClass = "ribbon-ringan";
      ribbonText = "🟡 RUSAK RINGAN • PEMELIHARAAN BERKALA";
    }

    return `
      <div class="digest-card ${cardClass}">
        <div class="digest-flag-ribbon ${ribbonClass}">
          <span>${ribbonText}</span>
        </div>

        <div class="digest-card-head">
          <img class="digest-thumb" src="${b.photo}" alt="${b.name}" />
          <div style="flex:1;min-width:0;">
            <div class="bldg-title-row">
              <span class="bldg-num-tag">Pin ${b.number}</span>
              <span class="bldg-name">${b.name}</span>
            </div>
            <div style="font-size:11px;color:var(--text-muted);">${b.street}</div>
            <div style="font-size:11.5px;font-weight:700;color:var(--gov-primary);margin-top:3px;">
              📥 ${r.total} Laporan Warga Hari Ini (${meta.dateLabel})
            </div>
          </div>
        </div>

        <div class="digest-card-body">
          <div>
            <div class="dist-bar-wrap" title="Distribusi Kondisi Laporan Warga">
              <div class="dist-seg-good" style="width:${pctGood}%;"></div>
              <div class="dist-seg-light" style="width:${pctLight}%;"></div>
              <div class="dist-seg-medium" style="width:${pctMed}%;"></div>
              <div class="dist-seg-crit" style="width:${pctCrit}%;"></div>
            </div>
            <div class="dist-legend">
              <span>🟢 Bagus: <strong>${r.good}</strong> (${pctGood}%)</span>
              <span>🟡 Ringan: <strong>${r.light}</strong></span>
              <span>🟠 Sedang: <strong>${r.medium}</strong></span>
              <span>🔴 Kritis: <strong>${r.crit}</strong></span>
            </div>
          </div>

          <div class="digest-summary-note">
            <strong>Ringkasan Harian:</strong> ${r.summary}
          </div>

          <div class="digest-footer-action" style="flex-direction:column;align-items:stretch;">
            ${isScheduled
              ? renderAssignedTacbBox(b.id, b.name)
              : (r.needsTacbVisit
                  ? `<button class="btn-mod ${r.status === "kritis" ? "reject" : "publish"}" style="width:100%;padding:9px 12px;" onclick="openTacbScheduleModal(['${b.id}'])">📅 Jadwalkan &amp; Pilih Tim TACB</button>`
                  : `<button class="btn-mod inspect" style="width:100%;" onclick="openTacbScheduleModal(['${b.id}'])">📋 Jadwalkan Monitoring Rutin TACB</button>`
                )
            }
            <a class="btn-gmaps-sm" style="justify-content:center;padding:7px 10px;" href="${typeof getGoogleMapsDirUrl === 'function' ? getGoogleMapsDirUrl(b) : '#'}" target="_blank" rel="noopener">
              📍 Buka Titik Lokasi Bangunan di Google Maps ↗
            </a>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

window.scheduleAllFlaggedTACB = function() {
  const { records } = getDailyDigestRecords();
  const flaggedIds = records.filter(r => r.needsTacbVisit).map(r => r.building.id);
  if (flaggedIds.length > 0) {
    openTacbScheduleModal(flaggedIds);
  }
};

window.exportDailyDigestCSV = function() {
  const { meta, records } = getDailyDigestRecords();
  const rows = [
    ["Tanggal", "No Pin", "Nama Bangunan", "Alamat", "Koordinat GPS", "Link Google Maps", "Total Laporan Harian", "Bagus", "Rusak Ringan", "Rusak Sedang", "Kritis", "Status Konsensus Harian", "Tanda Kunjungan TACB", "Status Penjadwalan", "Jadwal Kunjungan", "Anggota Tim TACB Ditugaskan", "Ringkasan Harian"]
  ];
  records.forEach(r => {
    const isScheduled = adminState.scheduledInspections.includes(r.building.id);
    const sched = adminState.tacbSchedules[r.building.id];
    const memberNames = sched && typeof TACB_MEMBERS !== "undefined"
      ? sched.members.map(id => TACB_MEMBERS.find(m => m.id === id)?.fullLabel).filter(Boolean).join("; ")
      : "-";
    const schedTime = sched ? `${sched.date} ${sched.time} WIB` : "-";
    const gLink = typeof getGoogleMapsPlaceUrl === "function" ? getGoogleMapsPlaceUrl(r.building) : "";

    rows.push([
      meta.dateLabel,
      r.building.number,
      r.building.name,
      r.building.street,
      r.building.geoCoords.join(", "),
      gLink,
      r.total,
      r.good,
      r.light,
      r.medium,
      r.crit,
      r.status.toUpperCase(),
      r.needsTacbVisit ? "WAJIB KUNJUNGAN TACB" : "PEMANTAUAN RUTIN",
      isScheduled ? "TERJADWAL" : "BELUM DIJADWALKAN",
      schedTime,
      memberNames,
      r.summary.replace(/"/g, '""')
    ]);
  });

  const csvContent = "\uFEFF" + rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Rangkuman_Harian_Cagar_Budaya_${adminState.digestDate}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showAdminToast(`📄 Ringkasan Harian (${meta.dateLabel}) berhasil diunduh ke CSV!`);
};

// ==========================================================================
// AUTHENTICATION PORTAL PEMKOT (LOGIN + CAPTCHA & SIGN UP TANPA KTP/NIK)
// ==========================================================================
function initAdminAuth() {
  if (typeof KHS_AUTH === "undefined") return;
  const overlay = document.getElementById("adminAuthOverlay");
  if (!overlay) return;

  KHS_AUTH.generateCaptcha("adminCaptchaCanvas");

  const session = KHS_AUTH.getSession("admin");
  if (session) {
    applyAdminSession(session);
    overlay.classList.remove("active");
  } else {
    overlay.classList.add("active");
  }

  // Login Form
  const loginForm = document.getElementById("adminLoginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideAdminAuthError();
      const username = document.getElementById("adminLoginUsername")?.value || "";
      const password = document.getElementById("adminLoginPassword")?.value || "";
      const captcha = document.getElementById("adminCaptchaInput")?.value || "";

      const res = KHS_AUTH.login("admin", username, password, captcha);
      if (!res.ok) {
        showAdminAuthError(res.error);
        if (res.captchaFailed) {
          refreshAdminCaptcha();
          const cIn = document.getElementById("adminCaptchaInput");
          if (cIn) cIn.value = "";
        }
        return;
      }

      applyAdminSession(res.session);
      overlay.classList.remove("active");
      showAdminToast(`🏛️ Selamat bertugas, ${res.session.name}!`);
      loginForm.reset();
    });
  }

  // Sign Up Form (Nama, Email, Password, TTL, Alamat — tanpa kartu identitas)
  const signupForm = document.getElementById("adminSignupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", (e) => {
      e.preventDefault();
      hideAdminAuthError();
      const res = KHS_AUTH.signup("admin", {
        name: document.getElementById("adminSignupName")?.value || "",
        email: document.getElementById("adminSignupEmail")?.value || "",
        password: document.getElementById("adminSignupPassword")?.value || "",
        tempatLahir: document.getElementById("adminSignupTempat")?.value || "",
        tanggalLahir: document.getElementById("adminSignupTanggal")?.value || "",
        alamat: document.getElementById("adminSignupAlamat")?.value || ""
      });

      if (!res.ok) {
        showAdminAuthError(res.error);
        return;
      }

      applyAdminSession(res.session);
      overlay.classList.remove("active");
      showAdminToast(`🎉 Akun petugas terdaftar! Selamat datang, ${res.session.name} (username: ${res.username}).`);
      signupForm.reset();
    });
  }
}

function applyAdminSession(session) {
  if (!session) return;
  CURATOR_NAME = `${session.name} (TACB Disbudporapar)`;
  const initials = (session.name || "PG")
    .replace(/^(Drs\.|Dr\.|Ir\.|H\.|Hj\.)\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .map(w => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  setText("sidebarOfficerAvatar", initials || "PG");
  setText("sidebarOfficerName", session.name);
  setText("sidebarOfficerRole", `${session.email} • DISBUDPORAPAR`);
}

function showAdminAuthError(msg) {
  const el = document.getElementById("adminAuthError");
  if (el) {
    el.innerText = msg;
    el.classList.add("show");
  }
}

function hideAdminAuthError() {
  const el = document.getElementById("adminAuthError");
  if (el) el.classList.remove("show");
}

window.switchAdminAuthTab = function(tab) {
  hideAdminAuthError();
  const isLogin = tab === "login";
  document.getElementById("adminAuthTabLogin")?.classList.toggle("active", isLogin);
  document.getElementById("adminAuthTabSignup")?.classList.toggle("active", !isLogin);
  document.getElementById("adminLoginForm")?.classList.toggle("active", isLogin);
  document.getElementById("adminSignupForm")?.classList.toggle("active", !isLogin);
  if (isLogin) refreshAdminCaptcha();
};

window.refreshAdminCaptcha = function() {
  if (typeof KHS_AUTH !== "undefined") {
    KHS_AUTH.generateCaptcha("adminCaptchaCanvas");
  }
};

window.fillAdminDemoLogin = function() {
  if (typeof KHS_AUTH === "undefined") return;
  const demo = KHS_AUTH.getDemoCredentials("admin");
  const uEl = document.getElementById("adminLoginUsername");
  const pEl = document.getElementById("adminLoginPassword");
  if (uEl) uEl.value = demo.username;
  if (pEl) pEl.value = demo.password;
  document.getElementById("adminCaptchaInput")?.focus();
};

window.toggleAdminPass = function(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = input.type === "password";
  input.type = isPass ? "text" : "password";
  if (btn) btn.innerText = isPass ? "🙈" : "👁️";
};

window.logoutAdminPortal = function() {
  if (!confirm("Keluar dari Portal DISBUDPORAPAR sekarang?")) return;
  if (typeof KHS_AUTH !== "undefined") KHS_AUTH.clearSession("admin");
  const overlay = document.getElementById("adminAuthOverlay");
  if (overlay) {
    overlay.classList.add("active");
    switchAdminAuthTab("login");
  }
  showAdminToast("Anda telah keluar dari Portal DISBUDPORAPAR.");
};
