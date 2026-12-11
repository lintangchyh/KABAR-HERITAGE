/**
 * KABAR HERITAGE SURABAYA — Shared Authentication & Visual CAPTCHA Engine
 * Mendukung Portal POV Netizen (index.html) & Portal POV Pemkot (admin-disbudporapar.html)
 * Tanpa syarat KTP/NIK — cukup Sign Up dengan Nama, Email, Password, TTL, dan Alamat.
 */

const KHS_AUTH = (function () {
  const MONTHS_ID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  const DEFAULT_ACCOUNTS = {
    user: [
      {
        username: "arisheritage",
        handle: "@arisheritage_sby",
        name: "Bung Aris Suroboyo",
        email: "aris.suroboyo@gmail.com",
        password: "surabaya123",
        ttl: "Surabaya, 17 Agustus 1998",
        alamat: "Jl. Tunjungan No. 18, Kec. Genteng, Surabaya",
        createdAt: "September 2026"
      }
    ],
    admin: [
      {
        username: "admin_disbudporapar",
        handle: "@disbudporapar_sby",
        name: "Drs. Hendra Wijaya, M.Si.",
        email: "hendra.wijaya@surabaya.go.id",
        password: "pemkot123",
        ttl: "Surabaya, 12 Mei 1978",
        alamat: "Jl. Jimerto No. 25-27, Kec. Genteng, Surabaya",
        role: "Kurator TACB • Bidang Kebudayaan",
        createdAt: "Januari 2026"
      }
    ]
  };

  let currentCaptcha = "";

  function getAccountsKey(portalType) {
    return portalType === "admin" ? "khs_admin_accounts" : "khs_user_accounts";
  }

  function getSessionKey(portalType) {
    return portalType === "admin" ? "khs_admin_session" : "khs_user_session";
  }

  function getAccounts(portalType) {
    const key = getAccountsKey(portalType);
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0) return list;
      }
    } catch (e) {
      console.warn("Auth accounts read error:", e);
    }
    const defaults = JSON.parse(JSON.stringify(DEFAULT_ACCOUNTS[portalType] || DEFAULT_ACCOUNTS.user));
    try {
      localStorage.setItem(key, JSON.stringify(defaults));
    } catch (e) {}
    return defaults;
  }

  function saveAccounts(portalType, list) {
    try {
      localStorage.setItem(getAccountsKey(portalType), JSON.stringify(list));
    } catch (e) {
      console.warn("Auth accounts save error:", e);
    }
  }

  function getSession(portalType) {
    try {
      const raw = localStorage.getItem(getSessionKey(portalType));
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(portalType, account) {
    try {
      const safe = {
        username: account.username,
        handle: account.handle || "@" + account.username,
        name: account.name,
        email: account.email,
        ttl: account.ttl,
        alamat: account.alamat,
        role: account.role || (portalType === "admin" ? "Petugas Kurator • DISBUDPORAPAR" : "Netizen Heritage Surabaya"),
        loginAt: new Date().toISOString()
      };
      localStorage.setItem(getSessionKey(portalType), JSON.stringify(safe));
      return safe;
    } catch (e) {
      return account;
    }
  }

  function clearSession(portalType) {
    try {
      localStorage.removeItem(getSessionKey(portalType));
    } catch (e) {}
  }

  function formatTTL(tempat, tanggalISO) {
    const cleanTempat = (tempat || "Surabaya").trim();
    if (!tanggalISO) return cleanTempat;
    const parts = tanggalISO.split("-");
    if (parts.length !== 3) return `${cleanTempat}, ${tanggalISO}`;
    const y = parts[0];
    const m = MONTHS_ID[parseInt(parts[1], 10) - 1] || parts[1];
    const d = parseInt(parts[2], 10);
    return `${cleanTempat}, ${d} ${m} ${y}`;
  }

  // Generate & Render High-Fidelity Visual Canvas CAPTCHA
  function generateCaptcha(canvasId) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    currentCaptcha = code;

    const canvas = document.getElementById(canvasId);
    if (!canvas) return code;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    // Warm archival parchment background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#f5f0e1");
    grad.addColorStop(1, "#e6dfc8");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle distortion lines
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * 20, Math.random() * h);
      ctx.bezierCurveTo(
        w * 0.3, Math.random() * h,
        w * 0.7, Math.random() * h,
        w - Math.random() * 20, Math.random() * h
      );
      ctx.strokeStyle = i % 2 === 0 ? "rgba(26, 77, 46, 0.28)" : "rgba(193, 68, 14, 0.25)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Background noise dots
    for (let i = 0; i < 38; i++) {
      ctx.fillStyle = "rgba(31, 41, 55, 0.22)";
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw distorted CAPTCHA characters
    const colors = ["#143d24", "#1a4d2e", "#9a3412", "#1e293b", "#78350f"];
    const step = (w - 24) / code.length;
    for (let i = 0; i < code.length; i++) {
      ctx.save();
      const x = 16 + i * step + step * 0.35;
      const y = h / 2 + (Math.random() * 8 - 4);
      const angle = (Math.random() * 0.42) - 0.21;
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = `800 ${20 + Math.floor(Math.random() * 4)}px Georgia, serif`;
      ctx.fillStyle = colors[i % colors.length];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(code[i], 0, 0);
      ctx.restore();
    }

    return code;
  }

  function verifyCaptcha(userInput) {
    if (!userInput || !currentCaptcha) return false;
    return userInput.trim().toUpperCase() === currentCaptcha.toUpperCase();
  }

  function login(portalType, usernameOrEmail, password, captchaInput) {
    const idVal = (usernameOrEmail || "").trim().toLowerCase();
    if (!idVal || !password) {
      return { ok: false, error: "Harap isi username dan password Anda." };
    }
    if (!verifyCaptcha(captchaInput)) {
      return { ok: false, error: "Kode CAPTCHA tidak sesuai. Silakan periksa kembali kode pada gambar.", captchaFailed: true };
    }

    const accounts = getAccounts(portalType);
    const found = accounts.find(acc =>
      (acc.username.toLowerCase() === idVal || acc.email.toLowerCase() === idVal) &&
      acc.password === password
    );

    if (!found) {
      return { ok: false, error: "Username/email atau password salah. Belum punya akun? Silakan Sign Up terlebih dahulu.", captchaFailed: true };
    }

    const session = setSession(portalType, found);
    return { ok: true, session };
  }

  function signup(portalType, payload) {
    const name = (payload.name || "").trim();
    const email = (payload.email || "").trim().toLowerCase();
    const password = payload.password || "";
    const tempatLahir = (payload.tempatLahir || "").trim();
    const tanggalLahir = (payload.tanggalLahir || "").trim();
    const alamat = (payload.alamat || "").trim();

    if (!name || !email || !password || !tempatLahir || !tanggalLahir || !alamat) {
      return { ok: false, error: "Mohon lengkapi seluruh data: Nama, Email, Password, TTL, dan Alamat." };
    }
    if (!email.includes("@") || !email.includes(".")) {
      return { ok: false, error: "Format alamat email belum valid." };
    }
    if (password.length < 6) {
      return { ok: false, error: "Password minimal 6 karakter." };
    }

    const accounts = getAccounts(portalType);
    if (accounts.some(acc => acc.email.toLowerCase() === email)) {
      return { ok: false, error: "Email tersebut sudah terdaftar. Silakan langsung Login." };
    }

    // Auto-generate clean username from email prefix (unique)
    let baseUser = email.split("@")[0].replace(/[^a-z0-9_]/gi, "").toLowerCase();
    if (baseUser.length < 3) baseUser = name.replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 12);
    let username = baseUser;
    let suffix = 1;
    while (accounts.some(acc => acc.username.toLowerCase() === username)) {
      username = `${baseUser}${suffix}`;
      suffix++;
    }

    const newAccount = {
      username,
      handle: "@" + username,
      name,
      email,
      password,
      ttl: formatTTL(tempatLahir, tanggalLahir),
      alamat,
      role: portalType === "admin" ? "Kurator / Staf DISBUDPORAPAR" : "Level 1 • Netizen Heritage Baru",
      createdAt: "Desember 2026"
    };

    accounts.push(newAccount);
    saveAccounts(portalType, accounts);
    const session = setSession(portalType, newAccount);
    return { ok: true, session, username };
  }

  function getDemoCredentials(portalType) {
    const def = (DEFAULT_ACCOUNTS[portalType] || DEFAULT_ACCOUNTS.user)[0];
    return { username: def.username, password: def.password, name: def.name };
  }

  return {
    getAccounts,
    getSession,
    setSession,
    clearSession,
    generateCaptcha,
    verifyCaptcha,
    login,
    signup,
    getDemoCredentials
  };
})();
