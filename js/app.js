/**
 * KABAR HERITAGE SURABAYA - Main Application Logic
 * Pure Client-side Crowdsourcing & Monitoring Platform
 */

// Application State
const state = {
  activeTab: 'map', // 'map', 'catalog', 'upload', 'tracker', 'redeem', 'profile'
  mapMode: 'pemkot', // 'pemkot' or 'leaflet'
  mapZoom: 1,
  mapPan: { x: 0, y: 0 },
  selectedBuildingId: 'internatio',
  sliderPos: 50,
  uploadedPhotoUrl: null,
  activeRewardTier: 'all',
  user: JSON.parse(JSON.stringify(DEFAULT_USER)),
  submissions: JSON.parse(JSON.stringify(INITIAL_SUBMISSIONS)),
  badges: JSON.parse(JSON.stringify(BADGES_LIST)),
  redeemedVouchers: [],
  rewardedSteps: {}, // Track highest rewarded stage (1-4) per submission id (+50 PTS/tahap)
  leafletMapInstance: null
};

function getStageStepNumber(stage) {
  if (stage === 'galeri_utama') return 4;
  if (stage === 'terverifikasi') return 3;
  if (stage === 'sedang_review') return 2;
  if (stage === 'terupload') return 1;
  return 0;
}

function getDefaultRewardedSteps() {
  const map = {};
  INITIAL_SUBMISSIONS.forEach(s => {
    map[s.id] = getStageStepNumber(s.stage);
  });
  return map;
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  loadLocalState();
  applyStagePointRewards(false);
  initNavigation();
  initPemkotMap();
  renderCatalog();
  initUploadForm();
  renderTracker();
  renderRedeemPage();
  renderProfile();
  initDesktopToggle();
  initSoundEffects();
  initLivePemkotSync();
  initPWA();
  initUserAuth();
});

// Live Cross-Tab Sync Channel (POV Netizen <-> POV Pemkot DISBUDPORAPAR)
let khsSyncChannel = null;
try {
  if (typeof BroadcastChannel !== 'undefined') {
    khsSyncChannel = new BroadcastChannel('kabar_heritage_sync');
  }
} catch (e) {
  khsSyncChannel = null;
}

// Load Saved State from LocalStorage
function loadLocalState() {
  try {
    const savedUser = localStorage.getItem('khs_user');
    const savedSubmissions = localStorage.getItem('khs_submissions');
    const savedBadges = localStorage.getItem('khs_badges');
    const savedVouchers = localStorage.getItem('khs_vouchers');
    const savedRewarded = localStorage.getItem('khs_rewarded_steps');
    
    if (savedUser) state.user = JSON.parse(savedUser);
    if (savedSubmissions) state.submissions = JSON.parse(savedSubmissions);
    if (savedBadges) state.badges = JSON.parse(savedBadges);
    if (savedVouchers) state.redeemedVouchers = JSON.parse(savedVouchers);
    state.rewardedSteps = savedRewarded ? JSON.parse(savedRewarded) : getDefaultRewardedSteps();
  } catch (e) {
    console.warn('LocalStorage error:', e);
  }
}

function saveLocalState(broadcast = true) {
  try {
    localStorage.setItem('khs_user', JSON.stringify(state.user));
    localStorage.setItem('khs_submissions', JSON.stringify(state.submissions));
    localStorage.setItem('khs_badges', JSON.stringify(state.badges));
    localStorage.setItem('khs_vouchers', JSON.stringify(state.redeemedVouchers));
    localStorage.setItem('khs_rewarded_steps', JSON.stringify(state.rewardedSteps));
    if (broadcast && khsSyncChannel) {
      khsSyncChannel.postMessage({ type: 'khs_updated', source: 'user_app', ts: Date.now() });
    }
  } catch (e) {
    console.warn('LocalStorage save failed:', e);
  }
}

// Award +50 Poin for EVERY stage advancement up to Galeri Utama (4 stages x 50 = 200 PTS max/report)
function applyStagePointRewards(notify = true) {
  let rewardedAny = false;
  const messages = [];

  state.submissions.forEach(sub => {
    const currentStep = getStageStepNumber(sub.stage);
    sub.stageStep = currentStep;

    if (currentStep <= 0) return;

    const prevRewarded = typeof state.rewardedSteps[sub.id] === 'number'
      ? state.rewardedSteps[sub.id]
      : 1; // At minimum Stage 1 (Terupload) was rewarded upon upload

    if (currentStep > prevRewarded) {
      const stepsGained = currentStep - prevRewarded;
      const bonusPts = stepsGained * 50;
      state.user.points += bonusPts;
      sub.pointsAwarded = currentStep * 50;
      state.rewardedSteps[sub.id] = currentStep;
      rewardedAny = true;

      if (sub.stage === 'sedang_review') {
        messages.push(`🔍 Laporan ${sub.buildingName} masuk tahap Review TACB! (+${bonusPts} Poin)`);
      } else if (sub.stage === 'terverifikasi') {
        messages.push(`✅ Pemkot DISBUDPORAPAR memverifikasi ${sub.buildingName}! (+${bonusPts} Poin)`);
      } else if (sub.stage === 'galeri_utama') {
        messages.push(`🌟 Foto ${sub.buildingName} resmi masuk Galeri Utama Pemkot! (+${bonusPts} Poin)`);
      }
    } else if (!sub.pointsAwarded) {
      sub.pointsAwarded = currentStep * 50;
    }
  });

  if (rewardedAny) {
    saveLocalState(false);
    if (notify && messages.length > 0) {
      playSuccessSound();
      messages.forEach(m => showToast(m));
    }
  }
  return rewardedAny;
}

// Automatic Real-Time Sync when Pemkot DISBUDPORAPAR verifies or publishes a photo
function initLivePemkotSync() {
  // 1. Instant cross-tab localStorage event
  window.addEventListener('storage', (e) => {
    if (e.key === 'khs_submissions' || e.key === 'khs_user') {
      syncWithPemkotIfChanged(true);
    }
  });

  // 2. BroadcastChannel instant push
  if (khsSyncChannel) {
    khsSyncChannel.onmessage = (e) => {
      if (e.data && e.data.source === 'admin_pemkot') {
        syncWithPemkotIfChanged(true);
      }
    };
  }

  // 3. Window focus & tab visibility refresh
  window.addEventListener('focus', () => syncWithPemkotIfChanged(true));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncWithPemkotIfChanged(true);
  });

  // 4. Lightweight fallback polling (handles file:// & side-by-side windows)
  setInterval(() => syncWithPemkotIfChanged(true), 1500);
}

function syncWithPemkotIfChanged(notify = true) {
  try {
    const rawSubs = localStorage.getItem('khs_submissions');
    if (!rawSubs) return;

    const currentSubsStr = JSON.stringify(state.submissions);
    if (rawSubs === currentSubsStr) return;

    const incomingSubs = JSON.parse(rawSubs);
    const rejectedMsgs = [];

    incomingSubs.forEach(inc => {
      const prev = state.submissions.find(s => s.id === inc.id);
      if (prev && prev.stage !== inc.stage && inc.stage === 'ditolak') {
        rejectedMsgs.push(`⚠️ Laporan ${inc.buildingName} memerlukan foto ulang. Lihat catatan kurator TACB.`);
      }
    });

    state.submissions = incomingSubs;

    // Calculate +50 Poin per stage advancement solely on User App side
    applyStagePointRewards(notify);

    renderTracker();
    renderProfile();
    renderRedeemPage();
    updateHeaderUserPill();

    if (notify && rejectedMsgs.length > 0) {
      rejectedMsgs.forEach(msg => showToast(msg));
    }
  } catch (e) {
    console.warn('Sync Pemkot check error:', e);
  }
}

// ==========================================================================
// NAVIGATION & TABS
// ==========================================================================
function initNavigation() {
  const navButtons = document.querySelectorAll('.nav-item-btn');
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabTarget = btn.getAttribute('data-tab');
      switchTab(tabTarget);
    });
  });

  // User pill in header opens profile
  const userPill = document.getElementById('headerUserPill');
  if (userPill) {
    userPill.addEventListener('click', () => switchTab('profile'));
  }
}

function switchTab(tabName) {
  state.activeTab = tabName;
  
  // Update nav buttons
  document.querySelectorAll('.nav-item-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-tab') === tabName);
  });
  
  // Update tab panes
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.toggle('active', pane.id === `tab-${tabName}`);
  });

  // Scroll to top of content
  const appContent = document.querySelector('.app-content');
  if (appContent) appContent.scrollTop = 0;

  // If opening map, tracker, redeem, or profile, sync latest Pemkot updates
  if (tabName === 'map' && state.mapMode === 'leaflet' && state.leafletMapInstance) {
    setTimeout(() => state.leafletMapInstance.invalidateSize(), 200);
  }
  if (tabName === 'tracker' || tabName === 'redeem' || tabName === 'profile') {
    syncWithPemkotIfChanged(false);
  }
  if (tabName === 'redeem') {
    renderRedeemPage();
  }
}

// ==========================================================================
// INTERACTIVE PEMKOT & LEAFLET MAP
// ==========================================================================
function initPemkotMap() {
  const mapCanvas = document.getElementById('mapCanvas');
  const viewport = document.getElementById('mapViewport');
  const pinsContainer = document.getElementById('mapPinsContainer');
  
  if (!mapCanvas || !viewport || !pinsContainer) return;

  // Render Pins on Map Canvas
  pinsContainer.innerHTML = '';
  HERITAGE_BUILDINGS.forEach((b, idx) => {
    const pin = document.createElement('div');
    pin.className = `map-pin pin-${b.id}`;
    pin.style.left = `${b.mapCoords.x}%`;
    pin.style.top = `${b.mapCoords.y}%`;
    const delay = ((idx * 0.19) % 1.8).toFixed(2);
    pin.innerHTML = `
      <span class="pin-twinkle" style="animation-delay:${delay}s;"></span>
      <div class="pin-badge">${b.number}</div>
      <div class="pin-label-hover">${b.name}</div>
    `;
    
    pin.addEventListener('click', (e) => {
      e.stopPropagation();
      selectBuildingOnMap(b.id);
    });
    
    pinsContainer.appendChild(pin);
  });

  // ========================================================================
  // NATIVE PINCH-TO-ZOOM (2 JARI), PAN (1 JARI), DOUBLE-TAP & WHEEL ZOOM
  // ========================================================================
  let isDragging = false;
  let isPinching = false;
  let startX = 0, startY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchStartPanX = 0, pinchStartPanY = 0;
  let pinchStartMidX = 0, pinchStartMidY = 0;
  let lastTapTime = 0;

  function getTouchDist(t0, t1) {
    return Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
  }

  function applyZoomAroundPoint(newZoom, focalX, focalY) {
    const clampedZoom = Math.max(1.0, Math.min(3.5, newZoom));
    const ratio = clampedZoom / state.mapZoom;
    state.mapPan.x = focalX - (focalX - state.mapPan.x) * ratio;
    state.mapPan.y = focalY - (focalY - state.mapPan.y) * ratio;
    state.mapZoom = clampedZoom;
    clampMapPan();
    updateMapTransform();
  }

  // Mouse drag (desktop)
  viewport.addEventListener('mousedown', (e) => {
    if (state.mapMode !== 'pemkot' || e.target.closest('.map-pin')) return;
    isDragging = true;
    mapCanvas.classList.add('interacting');
    startX = e.clientX - state.mapPan.x;
    startY = e.clientY - state.mapPan.y;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging || state.mapMode !== 'pemkot') return;
    state.mapPan.x = e.clientX - startX;
    state.mapPan.y = e.clientY - startY;
    clampMapPan();
    updateMapTransform();
  });

  window.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      mapCanvas.classList.remove('interacting');
    }
  });

  // Mouse wheel / trackpad pinch zoom (desktop)
  viewport.addEventListener('wheel', (e) => {
    if (state.mapMode !== 'pemkot') return;
    e.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const focalX = e.clientX - rect.left;
    const focalY = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.15 : 0.87;
    applyZoomAroundPoint(state.mapZoom * factor, focalX, focalY);
  }, { passive: false });

  // Touch: 2-finger Pinch-to-Zoom + 1-finger Pan + Double-Tap Zoom (smartphone)
  viewport.addEventListener('touchstart', (e) => {
    if (state.mapMode !== 'pemkot') return;
    if (e.touches.length === 2) {
      isDragging = false;
      isPinching = true;
      mapCanvas.classList.add('interacting');
      const rect = viewport.getBoundingClientRect();
      pinchStartDist = getTouchDist(e.touches[0], e.touches[1]);
      pinchStartZoom = state.mapZoom;
      pinchStartPanX = state.mapPan.x;
      pinchStartPanY = state.mapPan.y;
      pinchStartMidX = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - rect.left;
      pinchStartMidY = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - rect.top;
    } else if (e.touches.length === 1) {
      // Double-tap zoom on empty map area
      const now = Date.now();
      if (!e.target.closest('.map-pin') && (now - lastTapTime) < 280) {
        const rect = viewport.getBoundingClientRect();
        const fx = e.touches[0].clientX - rect.left;
        const fy = e.touches[0].clientY - rect.top;
        applyZoomAroundPoint(state.mapZoom > 1.3 ? 1.0 : 2.2, fx, fy);
        lastTapTime = 0;
        return;
      }
      lastTapTime = now;
      isDragging = true;
      mapCanvas.classList.add('interacting');
      startX = e.touches[0].clientX - state.mapPan.x;
      startY = e.touches[0].clientY - state.mapPan.y;
    }
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (state.mapMode !== 'pemkot') return;
    if (isPinching && e.touches.length === 2) {
      e.preventDefault();
      const rect = viewport.getBoundingClientRect();
      const dist = getTouchDist(e.touches[0], e.touches[1]);
      const midX = ((e.touches[0].clientX + e.touches[1].clientX) / 2) - rect.left;
      const midY = ((e.touches[0].clientY + e.touches[1].clientY) / 2) - rect.top;
      const newZoom = Math.max(1.0, Math.min(3.5, pinchStartZoom * (dist / (pinchStartDist || 1))));
      const ratio = newZoom / pinchStartZoom;
      state.mapZoom = newZoom;
      state.mapPan.x = midX - (pinchStartMidX - pinchStartPanX) * ratio;
      state.mapPan.y = midY - (pinchStartMidY - pinchStartPanY) * ratio;
      clampMapPan();
      updateMapTransform();
    } else if (isDragging && e.touches.length === 1) {
      e.preventDefault();
      state.mapPan.x = e.touches[0].clientX - startX;
      state.mapPan.y = e.touches[0].clientY - startY;
      clampMapPan();
      updateMapTransform();
    }
  }, { passive: false });

  viewport.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) isPinching = false;
    if (e.touches.length === 0) {
      isDragging = false;
      mapCanvas.classList.remove('interacting');
    } else if (e.touches.length === 1) {
      // Smoothly resume 1-finger pan after lifting 1 finger from pinch
      isDragging = true;
      startX = e.touches[0].clientX - state.mapPan.x;
      startY = e.touches[0].clientY - state.mapPan.y;
    }
  });

  // Map Mode Toggle (Pemkot vs Leaflet GPS vs Google Maps Embed)
  const modePemkotBtn = document.getElementById('modePemkotBtn');
  const modeLeafletBtn = document.getElementById('modeLeafletBtn');
  const modeGoogleBtn = document.getElementById('modeGoogleBtn');
  const pemkotWrap = document.getElementById('mapCanvas');
  const leafletWrap = document.getElementById('leafletMap');
  const googleWrap = document.getElementById('googleMapWrap');

  function setMapMode(mode) {
    state.mapMode = mode;
    modePemkotBtn?.classList.toggle('active', mode === 'pemkot');
    modeLeafletBtn?.classList.toggle('active', mode === 'leaflet');
    modeGoogleBtn?.classList.toggle('active', mode === 'google');

    if (pemkotWrap) pemkotWrap.style.display = mode === 'pemkot' ? 'block' : 'none';
    if (leafletWrap) leafletWrap.style.display = mode === 'leaflet' ? 'block' : 'none';
    if (googleWrap) googleWrap.style.display = mode === 'google' ? 'block' : 'none';

    if (mode === 'leaflet') {
      initLeafletMap();
    } else if (mode === 'google') {
      updateGoogleMapEmbed(state.selectedBuildingId);
    }
  }

  modePemkotBtn?.addEventListener('click', () => setMapMode('pemkot'));
  modeLeafletBtn?.addEventListener('click', () => setMapMode('leaflet'));
  modeGoogleBtn?.addEventListener('click', () => setMapMode('google'));

  // Render 15 Titik Cagar Budaya Google Maps List
  renderGoogleMapsPointsList();

  // Tapping empty map area hides active hotspot cleanly
  viewport.addEventListener('click', (e) => {
    if (!e.target.closest('.map-pin')) {
      document.querySelectorAll('.map-pin').forEach(p => p.classList.remove('active'));
    }
  });
}

function updateGoogleMapEmbed(buildingId) {
  const iframe = document.getElementById('googleMapIframe');
  if (!iframe) return;
  const b = HERITAGE_BUILDINGS.find(x => x.id === buildingId) || HERITAGE_BUILDINGS[0];
  const url = typeof getGoogleMapsEmbedUrl === 'function'
    ? getGoogleMapsEmbedUrl(b)
    : `https://maps.google.com/maps?q=${b.geoCoords[0]},${b.geoCoords[1]}&z=17&output=embed`;
  if (iframe.getAttribute('data-loaded-id') !== b.id) {
    iframe.src = url;
    iframe.setAttribute('data-loaded-id', b.id);
  }
}

function renderGoogleMapsPointsList() {
  const listEl = document.getElementById('gmapsPointsList');
  if (!listEl) return;

  const sorted = [...HERITAGE_BUILDINGS].sort((a, b) => parseInt(a.number, 10) - parseInt(b.number, 10));
  listEl.innerHTML = sorted.map(b => {
    const gUrl = typeof getGoogleMapsPlaceUrl === 'function'
      ? getGoogleMapsPlaceUrl(b)
      : `https://www.google.com/maps/search/?api=1&query=${b.geoCoords[0]},${b.geoCoords[1]}`;
    const isActive = b.id === state.selectedBuildingId;
    return `
      <div class="gmaps-point-item ${isActive ? 'active' : ''}" id="gpoint-${b.id}" onclick="focusBuildingOnMap('${b.id}')">
        <div class="gmaps-point-left">
          <span class="gmaps-pin-num">${b.number}</span>
          <div class="gmaps-point-info">
            <div class="gmaps-point-name">${b.name}</div>
            <div class="gmaps-point-coords">${b.geoCoords[0]}, ${b.geoCoords[1]} • ${b.street}</div>
          </div>
        </div>
        <a class="btn-gmaps-go" href="${gUrl}" target="_blank" rel="noopener" onclick="event.stopPropagation();" title="Buka titik lokasi di Google Maps">
          📍 G-Maps ↗
        </a>
      </div>
    `;
  }).join('');
}

window.focusBuildingOnMap = function(buildingId) {
  selectBuildingOnMap(buildingId);
  const b = HERITAGE_BUILDINGS.find(x => x.id === buildingId);
  if (!b) return;
  if (state.mapMode === 'google') {
    updateGoogleMapEmbed(buildingId);
  } else if (state.mapMode === 'leaflet' && state.leafletMapInstance) {
    state.leafletMapInstance.setView(b.geoCoords, 18, { animate: true });
  }
  // Scroll smoothly to map viewport inside app-content
  document.getElementById('mapViewport')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

function clampMapPan() {
  const viewport = document.getElementById('mapViewport');
  const mapCanvas = document.getElementById('mapCanvas');
  if (!viewport || !mapCanvas) return;
  const contentW = mapCanvas.offsetWidth * state.mapZoom;
  const contentH = mapCanvas.offsetHeight * state.mapZoom;
  const maxPanX = Math.max(0, contentW - viewport.clientWidth);
  const maxPanY = Math.max(0, contentH - viewport.clientHeight);
  state.mapPan.x = Math.max(Math.min(state.mapPan.x, 12), -maxPanX - 12);
  state.mapPan.y = Math.max(Math.min(state.mapPan.y, 12), -maxPanY - 12);
}

function updateMapTransform() {
  const mapCanvas = document.getElementById('mapCanvas');
  if (mapCanvas) {
    mapCanvas.style.transform = `translate(${state.mapPan.x}px, ${state.mapPan.y}px) scale(${state.mapZoom})`;
  }
}

// Select building on map and trigger Quick Drawer
function selectBuildingOnMap(buildingId) {
  state.selectedBuildingId = buildingId;
  const b = HERITAGE_BUILDINGS.find(x => x.id === buildingId);
  if (!b) return;

  // Active pin visual
  document.querySelectorAll('.map-pin').forEach(pin => {
    pin.classList.toggle('active', pin.classList.contains(`pin-${buildingId}`));
  });
  document.querySelectorAll('.gmaps-point-item').forEach(item => {
    item.classList.toggle('active', item.id === `gpoint-${buildingId}`);
  });
  if (state.mapMode === 'google') {
    updateGoogleMapEmbed(buildingId);
  }

  const gMapsUrl = typeof getGoogleMapsDirUrl === 'function'
    ? getGoogleMapsDirUrl(b)
    : `https://www.google.com/maps/dir/?api=1&destination=${b.geoCoords[0]},${b.geoCoords[1]}`;

  // Show Quick Drawer
  const drawer = document.getElementById('buildingQuickDrawer');
  if (!drawer) return;

  drawer.classList.add('show');
  drawer.innerHTML = `
    <div class="drawer-content">
      <div class="drawer-photo-wrap">
        <img src="${b.photo}" alt="${b.name}" />
        <span class="number-badge">${b.number}</span>
      </div>
      <div class="drawer-details">
        <h4 class="drawer-name">${b.name}</h4>
        <div class="drawer-colonial">${b.colonialName}</div>
        <div class="drawer-meta-row">
          <span>🏛️ ${b.year}</span>
          <span>•</span>
          <span class="drawer-status-pill ${getCondClass(b.statusKondisiDefault)}">${b.statusLabel}</span>
        </div>
      </div>
    </div>
    <div class="drawer-actions">
      <button class="drawer-btn-report" onclick="openUploadForBuilding('${b.id}')">
        <span>📷</span> Unggah Foto
      </button>
      <a class="btn-gmaps-drawer" href="${gMapsUrl}" target="_blank" rel="noopener" title="Buka rute Google Maps">
        📍 G-Maps ↗
      </a>
      <button class="drawer-btn-detail" onclick="openBuildingDetailModal('${b.id}')">
        Arsip
      </button>
    </div>
  `;
}

// Initialize Leaflet Map (Vector / Satellite view)
function initLeafletMap() {
  if (state.leafletMapInstance) {
    state.leafletMapInstance.invalidateSize();
    return;
  }
  if (typeof L === 'undefined') {
    document.getElementById('leafletMap').innerHTML = `
      <div style="padding: 40px 20px; text-align: center; color: #475569;">
        <p>Memuat peta satelit Kota Tua Surabaya...</p>
        <small>(Jika offline, silakan gunakan mode Peta Direktori Pemkot)</small>
      </div>
    `;
    return;
  }

  const map = L.map('leafletMap', { zoomControl: false }).setView([-7.2372, 112.7380], 16);
  state.leafletMapInstance = map;

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap | Kota Lama Surabaya'
  }).addTo(map);

  // 400m Radius Walk Circle around Taman Sejarah
  L.circle([-7.2370, 112.7386], {
    radius: 400,
    color: '#c1440e',
    fillColor: '#c1440e',
    fillOpacity: 0.08,
    dashArray: '5, 8'
  }).addTo(map).bindPopup("<b>Zona Berjalan 5 Menit (Radius 400m)</b><br>Taman Sejarah & Willemsplein");

  // Add compact markers for all 15 buildings (no overlap on street map)
  HERITAGE_BUILDINGS.forEach(b => {
    const customIcon = L.divIcon({
      className: 'leaflet-custom-marker',
      html: `<div style="background:#c1440e;color:#fff;font-weight:800;font-size:9.5px;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:1.5px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,0.3);">${b.number}</div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });

    const gPlaceUrl = typeof getGoogleMapsPlaceUrl === 'function'
      ? getGoogleMapsPlaceUrl(b)
      : `https://www.google.com/maps/search/?api=1&query=${b.geoCoords[0]},${b.geoCoords[1]}`;
    const marker = L.marker(b.geoCoords, { icon: customIcon }).addTo(map);
    marker.bindPopup(`
      <div style="font-family:sans-serif;max-width:210px;">
        <img src="${b.photo}" style="width:100%;height:80px;object-fit:cover;border-radius:6px;margin-bottom:6px;" />
        <strong style="font-size:13px;color:#1a4d2e;display:block;">${b.number}. ${b.name}</strong>
        <span style="font-size:10px;color:#c1440e;font-style:italic;">${b.colonialName}</span>
        <p style="font-size:11px;margin:4px 0 6px;color:#475569;">${b.street}</p>
        <div style="display:flex;gap:5px;">
          <button onclick="openUploadForBuilding('${b.id}')" style="flex:1;background:#c1440e;color:#fff;border:none;padding:5px 6px;border-radius:4px;font-size:10.5px;font-weight:bold;cursor:pointer;">📷 Lapor</button>
          <a href="${gPlaceUrl}" target="_blank" rel="noopener" style="flex:1;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:5px 6px;border-radius:4px;font-size:10.5px;font-weight:bold;text-align:center;text-decoration:none;">📍 G-Maps ↗</a>
        </div>
      </div>
    `);
  });
}

// ==========================================================================
// LANDMARK CATALOG (TAB 1)
// ==========================================================================
function renderCatalog(filter = 'all', searchQuery = '') {
  const container = document.getElementById('buildingsGridContainer');
  if (!container) return;

  let filtered = HERITAGE_BUILDINGS;

  // Filter chips
  if (filter === 'terawat') {
    filtered = filtered.filter(b => b.statusKondisiDefault === 'bagus');
  } else if (filter === 'rusak') {
    filtered = filtered.filter(b => b.statusKondisiDefault === 'rusak_ringan' || b.statusKondisiDefault === 'kritis');
  } else if (filter === 'bank') {
    filtered = filtered.filter(b => b.category.toLowerCase().includes('bank') || b.category.toLowerCase().includes('dagang'));
  }

  // Search query
  if (searchQuery.trim() !== '') {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(b => 
      b.name.toLowerCase().includes(q) || 
      b.colonialName.toLowerCase().includes(q) || 
      b.street.toLowerCase().includes(q)
    );
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:40px 20px;color:#64748b;background:#fff;border-radius:16px;">
        <p style="font-size:32px;margin-bottom:8px;">🔍</p>
        <p>Tidak ada bangunan cagar budaya yang cocok dengan pencarian.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(b => `
    <div class="building-card" id="card-${b.id}">
      <div class="card-media-wrapper">
        <img class="card-media-img" id="img-toggle-${b.id}" src="${b.photo}" alt="${b.name}" data-current="${b.photo}" data-vintage="${b.vintagePhoto}" />
        <span class="card-number-badge">${b.number}</span>
        <span class="card-condition-badge ${getCondClass(b.statusKondisiDefault)}">${b.statusLabel}</span>
        <button class="card-media-toggle" onclick="toggleCardPhoto('${b.id}')">
          <span>🔄</span> <span id="toggle-lbl-${b.id}">Foto Kuno c.1920</span>
        </button>
      </div>
      <div class="card-body">
        <div class="card-title-row">
          <h3 class="card-title">${b.name}</h3>
        </div>
        <div class="card-colonial-name">${b.colonialName}</div>
        
        <div class="card-meta-list">
          <div class="meta-row"><span class="meta-icon">📍</span> <span>${b.street}</span></div>
          <div class="meta-row"><span class="meta-icon">🏛️</span> <span>Tahun ${b.year} (${b.architect})</span></div>
          <div class="meta-row"><span class="meta-icon">📊</span> <span>${b.reportsCount} Laporan Warga • ${b.conditionBreakdown.good}% Terawat</span></div>
        </div>

        <p class="card-desc-snippet">${b.description}</p>

        <div class="card-action-bar">
          <button class="btn-card-report" onclick="openUploadForBuilding('${b.id}')">
            <span>📷</span> Laporkan
          </button>
          <a class="btn-gmaps-drawer" href="${typeof getGoogleMapsPlaceUrl === 'function' ? getGoogleMapsPlaceUrl(b) : 'https://www.google.com/maps/search/?api=1&query=' + b.geoCoords[0] + ',' + b.geoCoords[1]}" target="_blank" rel="noopener" style="padding:8px 10px;">
            📍 G-Maps ↗
          </a>
          <button class="btn-card-inspect" onclick="openBuildingDetailModal('${b.id}')">
            Arsip
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

// Toggle between modern and vintage photo on catalog card
window.toggleCardPhoto = function(buildingId) {
  const img = document.getElementById(`img-toggle-${buildingId}`);
  const lbl = document.getElementById(`toggle-lbl-${buildingId}`);
  if (!img || !lbl) return;

  const currentSrc = img.getAttribute('src');
  const modernSrc = img.getAttribute('data-current');
  const vintageSrc = img.getAttribute('data-vintage');

  if (currentSrc === modernSrc) {
    img.src = vintageSrc;
    lbl.innerText = 'Foto Terkini';
  } else {
    img.src = modernSrc;
    lbl.innerText = 'Foto Kuno c.1920';
  }
};

// Filter chip handlers
document.addEventListener('click', (e) => {
  const chip = e.target.closest('.filter-chip');
  if (chip) {
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const filter = chip.getAttribute('data-filter') || 'all';
    const searchVal = document.getElementById('catalogSearchInput')?.value || '';
    renderCatalog(filter, searchVal);
  }
});

// Search input handler
document.getElementById('catalogSearchInput')?.addEventListener('input', (e) => {
  const activeChip = document.querySelector('.filter-chip.active');
  const filter = activeChip ? activeChip.getAttribute('data-filter') : 'all';
  renderCatalog(filter, e.target.value);
});

// ==========================================================================
// UPLOAD FORM & VINTAGE ANGLE MATCHING (TAB 2)
// ==========================================================================
function initUploadForm() {
  const select = document.getElementById('selectBuilding');
  if (!select) return;

  // Populate building options
  select.innerHTML = HERITAGE_BUILDINGS.map(b => `
    <option value="${b.id}" ${b.id === state.selectedBuildingId ? 'selected' : ''}>
      ${b.number}. ${b.name} (${b.colonialName})
    </option>
  `).join('');

  select.addEventListener('change', (e) => {
    updateAngleMatchingReference(e.target.value);
  });

  // Init Slider Handle
  initComparisonSlider();

  // File Upload Drag & Drop & Input
  const fileInput = document.getElementById('reportPhotoInput');
  const dropzone = document.getElementById('uploadDropzone');

  if (fileInput && dropzone) {
    fileInput.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        handleUserPhotoUpload(e.target.files[0]);
      }
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('drag-over');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('drag-over');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('drag-over');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleUserPhotoUpload(e.dataTransfer.files[0]);
      }
    });
  }

  // Quick Preset Sample Buttons
  document.getElementById('sampleGoodBtn')?.addEventListener('click', () => {
    const b = HERITAGE_BUILDINGS.find(x => x.id === state.selectedBuildingId);
    if (b) setUploadedPhoto(b.photo, 'bagus', 'Fasad utama bangunan tampak terawat dengan baik, cat putih bersih, tidak ada keretakan struktur baru.');
  });

  document.getElementById('sampleLightBtn')?.addEventListener('click', () => {
    const b = HERITAGE_BUILDINGS.find(x => x.id === state.selectedBuildingId);
    if (b) setUploadedPhoto(b.photo, 'rusak_ringan', 'Ditemukan lumut tipis di dinding sisi luar dan cat mulai mengelupas akibat cuaca lembap. Perlu pembersihan berkala.');
  });

  document.getElementById('sampleCriticalBtn')?.addEventListener('click', () => {
    const b = HERITAGE_BUILDINGS.find(x => x.id === state.selectedBuildingId);
    if (b) setUploadedPhoto(b.photo, 'kritis', 'PENTING: Terlihat retakan pada plesteran dinding bata dan kebocoran kanopi kayu yang rawan lapuk saat musim hujan.');
  });

  // Caption Quick Chips
  document.querySelectorAll('.caption-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const textarea = document.getElementById('reportCaptionInput');
      if (textarea) {
        textarea.value = (textarea.value ? textarea.value + ' ' : '') + chip.innerText;
      }
    });
  });

  // Condition Radios Visual
  document.querySelectorAll('.condition-radio-label').forEach(label => {
    label.addEventListener('click', () => {
      document.querySelectorAll('.condition-radio-label').forEach(l => l.classList.remove('checked'));
      label.classList.add('checked');
    });
  });

  // Form Submission
  const uploadForm = document.getElementById('heritageUploadForm');
  if (uploadForm) {
    uploadForm.addEventListener('submit', handleFormSubmit);
  }

  // Set initial angle matching reference
  updateAngleMatchingReference(state.selectedBuildingId);
}

// Open upload tab with specific building pre-selected
window.openUploadForBuilding = function(buildingId) {
  state.selectedBuildingId = buildingId;
  const select = document.getElementById('selectBuilding');
  if (select) select.value = buildingId;
  updateAngleMatchingReference(buildingId);
  switchTab('upload');
};

function updateAngleMatchingReference(buildingId) {
  state.selectedBuildingId = buildingId;
  const b = HERITAGE_BUILDINGS.find(x => x.id === buildingId);
  if (!b) return;

  // Update comparison slider images
  const vintageImg = document.getElementById('comparisonVintageImg');
  const modernImg = document.getElementById('comparisonModernImg');
  const angleYear = document.getElementById('angleArchivalYear');
  const angleTip = document.getElementById('angleTipText');

  if (vintageImg) vintageImg.src = b.vintagePhoto;
  if (modernImg) modernImg.src = state.uploadedPhotoUrl || b.photo;
  if (angleYear) angleYear.innerText = `Arsip ${b.historicalYear}`;
  if (angleTip) {
    angleTip.innerHTML = `<strong>Panduan Sudut Pengambilan:</strong> ${b.angleTip}`;
  }
}

// Comparison Slider Interaction
function initComparisonSlider() {
  const container = document.getElementById('angleComparisonContainer');
  const handle = document.getElementById('comparisonSliderHandle');

  if (!container || !handle) return;

  let isSliding = false;

  function setSliderPosition(x) {
    const rect = container.getBoundingClientRect();
    let pos = ((x - rect.left) / rect.width) * 100;
    pos = Math.max(0, Math.min(100, pos));
    state.sliderPos = pos;
    handle.style.left = `${pos}%`;
    container.style.setProperty('--slider-clip', `${pos}%`);
  }

  container.addEventListener('mousedown', (e) => {
    isSliding = true;
    setSliderPosition(e.clientX);
  });

  window.addEventListener('mousemove', (e) => {
    if (!isSliding) return;
    setSliderPosition(e.clientX);
  });

  window.addEventListener('mouseup', () => { isSliding = false; });

  // Touch
  container.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isSliding = true;
      setSliderPosition(e.touches[0].clientX);
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isSliding || e.touches.length !== 1) return;
    setSliderPosition(e.touches[0].clientX);
  }, { passive: true });

  window.addEventListener('touchend', () => { isSliding = false; });
}

function handleUserPhotoUpload(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    setUploadedPhoto(e.target.result, null, null);
    showToast('Foto berhasil dimuat! Bandingkan dengan sudut arsip kuno di slider.');
  };
  reader.readAsDataURL(file);
}

function setUploadedPhoto(photoUrl, condition = null, caption = null) {
  state.uploadedPhotoUrl = photoUrl;
  const modernImg = document.getElementById('comparisonModernImg');
  if (modernImg) modernImg.src = photoUrl;

  const dropzoneText = document.querySelector('.dropzone-text');
  if (dropzoneText) dropzoneText.innerText = 'Foto Terpilih! Siap Diunggah.';

  if (condition) {
    const radio = document.querySelector(`input[name="buildingCondition"][value="${condition}"]`);
    if (radio) {
      radio.checked = true;
      document.querySelectorAll('.condition-radio-label').forEach(l => l.classList.remove('checked'));
      radio.closest('.condition-radio-label')?.classList.add('checked');
    }
  }

  if (caption) {
    const textarea = document.getElementById('reportCaptionInput');
    if (textarea) textarea.value = caption;
  }
}

// FORM SUBMISSION & WORKFLOW TRIGGER
function handleFormSubmit(e) {
  e.preventDefault();

  const buildingId = document.getElementById('selectBuilding')?.value || state.selectedBuildingId;
  const b = HERITAGE_BUILDINGS.find(x => x.id === buildingId);
  const conditionInput = document.querySelector('input[name="buildingCondition"]:checked');
  const condition = conditionInput ? conditionInput.value : 'bagus';
  const caption = document.getElementById('reportCaptionInput')?.value || 'Pemantauan rutin kondisi fisik bangunan heritage.';
  const userPhoto = state.uploadedPhotoUrl || (b ? b.photo : 'assets/images/buildings/photos/internatio.jpg');

  // Condition labels
  let condLabel = 'Tetap Bagus & Terawat';
  let condClass = 'cond-good';
  if (condition === 'rusak_ringan') {
    condLabel = 'Rusak Ringan (Cat & Lumut)';
    condClass = 'cond-light';
  } else if (condition === 'rusak_sedang') {
    condLabel = 'Butuh Restorasi Segera';
    condClass = 'cond-warning';
  } else if (condition === 'kritis') {
    condLabel = 'Kondisi Kritis / Rapuh';
    condClass = 'cond-critical';
  } else if (condition === 'vandalisme') {
    condLabel = 'Ada Vandalisme / Modifikasi Liar';
    condClass = 'cond-warning';
  }

  const newSubId = `SUB-SBY-${Math.floor(800 + Math.random() * 200)}`;
  const now = new Date();
  const timeStr = `${now.getDate()} Nov 2026, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

  // Create new submission object (with Sign Up biodata, tanpa KTP/NIK)
  const newSubmission = {
    id: newSubId,
    buildingId: b.id,
    buildingName: b.name,
    reporterName: state.user.name,
    reporterHandle: state.user.handle || '@netizen_sby',
    reporterEmail: state.user.email || 'netizen@surabaya.id',
    reporterTTL: state.user.ttl || 'Surabaya',
    reporterAlamat: state.user.alamat || 'Kota Surabaya',
    timestamp: timeStr,
    stage: 'terupload', // Stage 1
    stageStep: 1,
    condition: condition,
    conditionLabel: condLabel,
    conditionClass: condClass,
    userPhoto: userPhoto,
    vintagePhoto: b.vintagePhoto,
    angleMatched: true,
    angleScore: '94% Presisi Sudut',
    caption: caption,
    pointsAwarded: 50,
    tacbNotes: 'Foto berhasil diunggah. Menunggu verifikasi kurasi dari Tim Ahli Cagar Budaya Kota Surabaya.',
    verifiedDate: null
  };

  // Add to submissions array
  state.submissions.unshift(newSubmission);
  state.rewardedSteps[newSubId] = 1; // Stage 1 (Terupload) rewarded +50 PTS

  // Add points to user (Stage 1 = +50 PTS)
  state.user.points += 50;
  state.user.totalReports = (state.user.totalReports || 5) + 1;

  // Check badges unlock
  checkBadgeUnlocks(b.id);

  // Save to localStorage
  saveLocalState();

  // Play celebration audio
  playSuccessSound();

  // Show Celebration Modal
  showCelebrationModal(newSubId, b.name, 50);

  // Update UI components
  renderTracker();
  renderProfile();
  updateHeaderUserPill();

  // Reset form inputs
  document.getElementById('reportCaptionInput').value = '';
  state.uploadedPhotoUrl = null;
}

// Check and trigger badge unlocks
function checkBadgeUnlocks(buildingId) {
  if (buildingId === 'gedung_cerutu') {
    unlockBadge('cerutu');
  } else if (buildingId === 'de_javasche_bank') {
    unlockBadge('javasche');
  } else if (buildingId === 'penjara_kalisosok') {
    unlockBadge('kalisosok');
  } else if (buildingId === 'jembatan_merah') {
    unlockBadge('roode_brug');
  }
}

function unlockBadge(badgeId) {
  const badge = state.badges.find(bg => bg.id === badgeId);
  if (badge && !badge.unlocked) {
    badge.unlocked = true;
    badge.unlockedDate = 'Hari ini';
    state.user.points += badge.pointsBonus || 100;
    showToast(`🏆 BADGE BARU TERBUKA: "${badge.name}"! Bonus +${badge.pointsBonus} Poin!`);
  }
}

// Celebration Modal
function showCelebrationModal(subId, buildingName, points) {
  const modal = document.getElementById('celebrationModal');
  if (!modal) return;

  document.getElementById('celebSubId').innerText = subId;
  document.getElementById('celebBuildingName').innerText = buildingName;
  document.getElementById('celebPointsEarned').innerText = `+${points} PTS`;

  modal.classList.add('active');
}

window.closeCelebrationModal = function() {
  document.getElementById('celebrationModal')?.classList.remove('active');
  switchTab('tracker');
};

// ==========================================================================
// SUBMISSION TRACKING WORKFLOW PIPELINE (TAB 3)
// ==========================================================================
function renderTracker() {
  const container = document.getElementById('submissionsListContainer');
  if (!container) return;

  if (state.submissions.length === 0) {
    container.innerHTML = `
      <div style="text-align:center;padding:40px 20px;color:#64748b;background:#fff;border-radius:16px;">
        <p style="font-size:32px;margin-bottom:8px;">📋</p>
        <p>Belum ada laporan yang diunggah. Mulai laporkan cagar budaya pertama Anda!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = state.submissions.map(sub => {
    // Determine step status
    const isStep1 = sub.stageStep >= 1;
    const isStep2 = sub.stageStep >= 2;
    const isStep3 = sub.stageStep >= 3;
    const isStep4 = sub.stageStep >= 4;

    let stageBadgeText = 'Foto Terupload';
    let stageBadgeBg = '#f1f5f9';
    let stageBadgeColor = '#475569';

    if (sub.stage === 'sedang_review') {
      stageBadgeText = 'Sedang Direview TACB';
      stageBadgeBg = '#fef3c7';
      stageBadgeColor = '#92400e';
    } else if (sub.stage === 'terverifikasi') {
      stageBadgeText = '✅ Terverifikasi Pemkot';
      stageBadgeBg = '#dcfce7';
      stageBadgeColor = '#15803d';
    } else if (sub.stage === 'galeri_utama') {
      stageBadgeText = '🌟 Masuk Galeri Utama';
      stageBadgeBg = '#ecfdf5';
      stageBadgeColor = '#065f46';
    } else if (sub.stage === 'ditolak') {
      stageBadgeText = '✕ Perlu Foto Ulang';
      stageBadgeBg = '#fee2e2';
      stageBadgeColor = '#991b1b';
    }

    return `
      <div class="submission-card">
        <div class="submission-header">
          <div>
            <h4 class="sub-building-title">${sub.buildingName}</h4>
            <div class="sub-meta-time">ID: ${sub.id} • ${sub.timestamp}</div>
          </div>
          <span class="sub-status-pill" style="background:${stageBadgeBg};color:${stageBadgeColor};">${stageBadgeText}</span>
        </div>

        <div class="sub-media-row">
          <div class="sub-photo-box">
            <img src="${sub.userPhoto}" alt="${sub.buildingName}" />
            <span class="sub-photo-badge">Foto Terkini</span>
          </div>
          <div class="sub-photo-box">
            <img src="${sub.vintagePhoto}" alt="Kuno" />
            <span class="sub-photo-badge">Arsip 1928</span>
          </div>
          <div class="sub-caption-box">
            <div style="font-size:11px;font-weight:700;margin-bottom:2px;" class="${sub.conditionClass}">${sub.conditionLabel}</div>
            <p>${sub.caption}</p>
          </div>
        </div>

        <!-- 4-Stage Visual Progress Line -->
        <div class="sub-pipeline-indicator">
          <div class="indicator-row">
            <div class="step-node ${isStep1 ? 'done' : ''}">
              <span>${isStep1 ? '✓' : '1'}</span> Terupload
            </div>
            <div class="node-line ${isStep2 ? 'done' : ''}"></div>
            <div class="step-node ${isStep2 ? (isStep3 ? 'done' : 'current') : ''}">
              <span>${isStep3 ? '✓' : '2'}</span> Review
            </div>
            <div class="node-line ${isStep3 ? 'done' : ''}"></div>
            <div class="step-node ${isStep3 ? (isStep4 ? 'done' : 'current') : ''}">
              <span>${isStep4 ? '✓' : '3'}</span> Terverifikasi
            </div>
            <div class="node-line ${isStep4 ? 'done' : ''}"></div>
            <div class="step-node ${isStep4 ? 'done' : ''}">
              <span>${isStep4 ? '★' : '4'}</span> Galeri
            </div>
          </div>
        </div>

        <div class="sub-tacb-note">
          <strong>Catatan Kurasi TACB:</strong> ${sub.tacbNotes}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;">
          <span class="sub-points-earned-tag">🪙 Total Poin: +${sub.pointsAwarded} PTS</span>
          <span style="font-size:10px;color:#64748b;font-weight:600;">${sub.angleScore}</span>
        </div>
      </div>
    `;
  }).join('');
}

// Simulator: Fast-forward pending reviews to verified & into main gallery
window.simulateTACBReview = function() {
  let updatedCount = 0;
  state.submissions.forEach(sub => {
    if (sub.stage === 'terupload') {
      sub.stage = 'sedang_review';
      sub.stageStep = 2;
      sub.tacbNotes = 'Tim Kurator Cagar Budaya telah menerima berkas dan sedang membandingkan sudut foto dengan arsip KITLV.';
      updatedCount++;
    } else if (sub.stage === 'sedang_review') {
      sub.stage = 'terverifikasi';
      sub.stageStep = 3;
      sub.pointsAwarded += 50;
      state.user.points += 50;
      sub.tacbNotes = 'DIVERIFIKASI SAHIH: Laporan kondisi fisik telah dicatat ke pangkalan data Disbudporapar Surabaya. +50 Poin Bonus!';
      updatedCount++;
    } else if (sub.stage === 'terverifikasi') {
      sub.stage = 'galeri_utama';
      sub.stageStep = 4;
      sub.pointsAwarded += 50;
      state.user.points += 50;
      sub.tacbNotes = 'RESMI MASUK GALERI UTAMA & ETALASE PUBLIK KOTA LAMA SURABAYA. +50 Poin Ekstra!';
      updatedCount++;
    }
  });

  if (updatedCount > 0) {
    saveLocalState();
    playSuccessSound();
    renderTracker();
    renderProfile();
    updateHeaderUserPill();
    showToast(`⚡ Simulasi TACB Berhasil! ${updatedCount} laporan diperbarui & poin bertambah!`);
  } else {
    showToast('Semua laporan saat ini sudah berada di Galeri Utama.');
  }
};

// ==========================================================================
// NETIZEN ACCOUNT & GAMIFICATION BADGES (TAB 4)
// ==========================================================================
function renderProfile() {
  // Update Profile Card
  const userNameEl = document.getElementById('profileUserName');
  const userRankEl = document.getElementById('profileUserRank');
  const ptsCurrentEl = document.getElementById('profilePtsCurrent');
  const ptsNextEl = document.getElementById('profilePtsNext');
  const meterFillEl = document.getElementById('profileMeterFill');

  if (userNameEl) userNameEl.innerText = state.user.name;
  if (userRankEl) userRankEl.innerText = state.user.title;
  const handleEl = document.querySelector('#tab-profile .user-handle');
  if (handleEl) handleEl.innerText = `${state.user.handle || '@arisheritage_sby'} • Kota Surabaya`;

  const emailEl = document.getElementById('profileEmailVal');
  const ttlEl = document.getElementById('profileTtlVal');
  const alamatEl = document.getElementById('profileAlamatVal');
  if (emailEl) emailEl.innerText = state.user.email || 'aris.suroboyo@gmail.com';
  if (ttlEl) ttlEl.innerText = state.user.ttl || 'Surabaya, 17 Agustus 1998';
  if (alamatEl) alamatEl.innerText = state.user.alamat || 'Jl. Tunjungan No. 18, Kec. Genteng, Surabaya';

  if (ptsCurrentEl) ptsCurrentEl.innerText = `${state.user.points} PTS`;
  if (ptsNextEl) ptsNextEl.innerText = `${state.user.nextLevelPoints} PTS`;

  if (meterFillEl) {
    const pct = Math.min(100, Math.round((state.user.points / state.user.nextLevelPoints) * 100));
    meterFillEl.style.width = `${pct}%`;
  }

  // Stats Grid
  const statReports = document.getElementById('pstatReports');
  const statVerified = document.getElementById('pstatVerified');
  const statPoints = document.getElementById('pstatPoints');

  const verifiedCount = state.submissions.filter(s => s.stage === 'terverifikasi' || s.stage === 'galeri_utama').length;
  if (statReports) statReports.innerText = state.submissions.length;
  if (statVerified) statVerified.innerText = verifiedCount;
  if (statPoints) statPoints.innerText = state.user.points;

  // Render Badges
  const badgesContainer = document.getElementById('badgesGridContainer');
  if (badgesContainer) {
    badgesContainer.innerHTML = state.badges.map(bg => `
      <div class="badge-card ${bg.unlocked ? 'unlocked' : 'locked'}">
        <div class="badge-icon-wrap">${bg.icon}</div>
        <div class="badge-name">${bg.name}</div>
        <div class="badge-desc">${bg.description}</div>
        <span class="badge-status-tag ${bg.unlocked ? 'tag-unlocked' : 'tag-locked'}">
          ${bg.unlocked ? `✓ Terbuka (${bg.unlockedDate})` : `🔒 ${bg.requirement}`}
        </span>
      </div>
    `).join('');
  }

  // Render Monitored Buildings Chips
  const monitoredContainer = document.getElementById('monitoredBuildingsChips');
  if (monitoredContainer) {
    // Unique buildings reported
    const reportedIds = new Set(state.submissions.map(s => s.buildingId));
    monitoredContainer.innerHTML = HERITAGE_BUILDINGS.map(b => {
      const isReported = reportedIds.has(b.id);
      return `
        <span class="monitored-chip ${isReported ? 'done' : 'todo'}" onclick="openUploadForBuilding('${b.id}')" style="cursor:pointer;" title="Klik untuk lapor">
          ${isReported ? '✓' : '+'} ${b.name}
        </span>
      `;
    }).join('');

    const monitoredCountEl = document.getElementById('monitoredCountDisplay');
    if (monitoredCountEl) {
      monitoredCountEl.innerText = `${reportedIds.size} dari ${HERITAGE_BUILDINGS.length} Bangunan (${Math.round((reportedIds.size / HERITAGE_BUILDINGS.length) * 100)}%)`;
    }
  }

  updateHeaderUserPill();
}

function updateHeaderUserPill() {
  const val = document.getElementById('headerUserPtsVal');
  if (val) val.innerText = `${state.user.points.toLocaleString('id-ID')} PTS`;
}

// ==========================================================================
// REDEEM POIN HERITAGE & E-VOUCHER WISATA SURABAYA (TAB 6)
// ==========================================================================
function renderRedeemPage() {
  const balanceEl = document.getElementById('redeemWalletBalance');
  const countPillEl = document.getElementById('redeemVoucherCountPill');
  const rewardsGrid = document.getElementById('rewardsGridContainer');
  const vouchersList = document.getElementById('myVouchersList');
  const vouchersCountLbl = document.getElementById('myVouchersCountLabel');

  if (balanceEl) balanceEl.innerText = `${state.user.points.toLocaleString('id-ID')} PTS`;
  if (countPillEl) countPillEl.innerText = `🎟️ ${state.redeemedVouchers.length} Voucher`;
  if (vouchersCountLbl) vouchersCountLbl.innerText = `${state.redeemedVouchers.length} Aktif`;

  // Filter rewards by tier
  if (rewardsGrid && typeof REDEEM_REWARDS !== 'undefined') {
    const filtered = state.activeRewardTier === 'all'
      ? REDEEM_REWARDS
      : REDEEM_REWARDS.filter(r => r.tier === state.activeRewardTier);

    rewardsGrid.innerHTML = filtered.map(r => {
      const canRedeem = state.user.points >= r.points;
      const pct = Math.min(100, Math.round((state.user.points / r.points) * 100));
      const shortage = Math.max(0, r.points - state.user.points);

      return `
        <div class="reward-card">
          <div class="reward-media-wrap">
            <img src="${r.photo}" alt="${r.title}" />
            <span class="reward-tier-pill">${r.icon} ${r.badgeText}</span>
            <span class="reward-cat-pill">${r.category}</span>
          </div>
          <div class="reward-body">
            <h3 class="reward-title">${r.title}</h3>
            <div class="reward-location"><span>📍</span> <span>${r.location}</span></div>
            <p class="reward-desc">${r.description}</p>

            <div class="reward-progress-wrap">
              <div class="reward-progress-meta">
                <span>Progres Poin Anda</span>
                <span>${Math.min(state.user.points, r.points).toLocaleString('id-ID')} / ${r.points.toLocaleString('id-ID')} PTS (${pct}%)</span>
              </div>
              <div class="reward-progress-track">
                <div class="reward-progress-fill" style="width:${pct}%;"></div>
              </div>
            </div>

            <button class="btn-redeem-action ${canRedeem ? 'ready' : 'locked'}" onclick="redeemReward('${r.id}')">
              ${canRedeem
                ? `<span>🎁</span> Tukar Sekarang (${r.points.toLocaleString('id-ID')} PTS)`
                : `<span>🔒</span> Kurang ${shortage.toLocaleString('id-ID')} PTS Lagi`
              }
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Render My Redeemed Vouchers
  if (vouchersList) {
    if (state.redeemedVouchers.length === 0) {
      vouchersList.innerHTML = `
        <div style="text-align:center;padding:18px 10px;color:#94a3b8;font-size:12px;">
          Belum ada voucher yang ditukarkan. Kumpulkan poin dari laporan cagar budaya atau coba tombol <strong>+3.000 PTS</strong> di atas!
        </div>
      `;
    } else {
      vouchersList.innerHTML = state.redeemedVouchers.map(v => `
        <div class="voucher-item-row">
          <div class="voucher-item-info">
            <div class="voucher-item-title">${v.icon} ${v.title}</div>
            <div class="voucher-item-code">${v.code}</div>
            <div class="voucher-item-date">Ditukar: ${v.redeemedAt} • Berlaku s/d ${v.validUntil}</div>
          </div>
          <button class="btn-view-evoucher" onclick="openEvoucherModal('${v.code}')">
            Lihat QR
          </button>
        </div>
      `).join('');
    }
  }
}

// Tier Filter Chips for Redeem Page
document.addEventListener('click', (e) => {
  const chip = e.target.closest('.redeem-filter-chip');
  if (chip) {
    document.querySelectorAll('.redeem-filter-chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    state.activeRewardTier = chip.getAttribute('data-tier') || 'all';
    renderRedeemPage();
  }
});

// Demo Top-up Points for Testing Redeem Tiers
window.addDemoPoints = function(amount) {
  state.user.points += amount;
  saveLocalState();
  playSuccessSound();
  renderRedeemPage();
  renderProfile();
  updateHeaderUserPill();
  showToast(`🪙 +${amount.toLocaleString('id-ID')} PTS demo ditambahkan! Total saldo: ${state.user.points.toLocaleString('id-ID')} PTS.`);
};

// Redeem a Reward
window.redeemReward = function(rewardId) {
  const reward = REDEEM_REWARDS.find(r => r.id === rewardId);
  if (!reward) return;

  if (state.user.points < reward.points) {
    const shortage = reward.points - state.user.points;
    showToast(`Poin Anda kurang ${shortage.toLocaleString('id-ID')} PTS. Unggah laporan cagar budaya atau klik "+3.000 PTS" untuk simulasi!`);
    return;
  }

  if (!confirm(`Tukarkan ${reward.points.toLocaleString('id-ID')} Poin Heritage untuk "${reward.title}"?`)) {
    return;
  }

  // Deduct points
  state.user.points -= reward.points;

  // Create digital voucher
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const code = `KHS-${reward.codePrefix}-2026-${randNum}`;
  const now = new Date();
  const redeemedAt = `${now.getDate()} Nov 2026, ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;

  const voucher = {
    code: code,
    rewardId: reward.id,
    title: reward.title,
    icon: reward.icon,
    location: reward.location,
    terms: reward.terms,
    pointsSpent: reward.points,
    redeemedAt: redeemedAt,
    validUntil: '31 Des 2026'
  };

  state.redeemedVouchers.unshift(voucher);
  saveLocalState();
  playSuccessSound();

  renderRedeemPage();
  renderProfile();
  updateHeaderUserPill();

  showToast(`🎉 Berhasil menukarkan ${reward.title}! E-Voucher ${code} siap digunakan.`);
  openEvoucherModal(code);
};

// Open E-Voucher Modal with Visual QR Grid
window.openEvoucherModal = function(voucherCode) {
  const voucher = state.redeemedVouchers.find(v => v.code === voucherCode);
  if (!voucher) return;

  const modal = document.getElementById('evoucherModal');
  const body = document.getElementById('evoucherModalBody');
  if (!modal || !body) return;

  // Deterministic 7x7 QR visual pattern seeded from voucherCode
  let seed = 0;
  for (let i = 0; i < voucher.code.length; i++) seed += voucher.code.charCodeAt(i) * (i + 7);
  let qrCells = '';
  for (let i = 0; i < 49; i++) {
    const r = Math.floor(i / 7);
    const c = i % 7;
    const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
    const isDark = isCorner || (((seed + i * 17 + r * 31) % 3) === 0);
    qrCells += `<div class="qr-cell ${isDark ? 'dark' : ''}"></div>`;
  }

  body.innerHTML = `
    <div class="evoucher-header">
      <div style="font-size:32px;margin-bottom:4px;">${voucher.icon}</div>
      <div style="font-size:10px;text-transform:uppercase;letter-spacing:1.2px;color:var(--accent-gold-light);font-weight:700;">E-VOUCHER RESMI KABAR HERITAGE SURABAYA</div>
      <h3 style="font-family:var(--font-heading);font-size:17px;margin-top:4px;">${voucher.title}</h3>
    </div>

    <div class="evoucher-qr-box" aria-label="QR Code E-Voucher">${qrCells}</div>
    <div class="evoucher-code-pill">${voucher.code}</div>

    <div style="text-align:left;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;font-size:12px;margin-bottom:14px;display:flex;flex-direction:column;gap:5px;">
      <div><strong>Pemegang:</strong> ${state.user.name} (${state.user.handle})</div>
      <div><strong>Lokasi Penukaran:</strong> ${voucher.location}</div>
      <div><strong>Poin Ditukar:</strong> ${voucher.pointsSpent.toLocaleString('id-ID')} PTS</div>
      <div><strong>Berlaku Hingga:</strong> ${voucher.validUntil}</div>
      <div style="margin-top:4px;padding-top:6px;border-top:1px dashed #cbd5e1;font-size:11px;color:#475569;">
        <strong>Ketentuan:</strong> ${voucher.terms}
      </div>
    </div>

    <button class="btn-celebration-done" onclick="closeEvoucherModal()">
      Tutup & Simpan di Voucher Saya
    </button>
  `;

  modal.classList.add('active');
};

window.closeEvoucherModal = function() {
  document.getElementById('evoucherModal')?.classList.remove('active');
};

// Reset Demo Data
window.resetDemoData = function() {
  if (confirm('Apakah Anda ingin mereset seluruh data simulasi kembali ke pengaturan awal?')) {
    localStorage.removeItem('khs_user');
    localStorage.removeItem('khs_submissions');
    localStorage.removeItem('khs_badges');
    localStorage.removeItem('khs_vouchers');
    localStorage.removeItem('khs_rewarded_steps');
    state.user = JSON.parse(JSON.stringify(DEFAULT_USER));
    state.submissions = JSON.parse(JSON.stringify(INITIAL_SUBMISSIONS));
    state.badges = JSON.parse(JSON.stringify(BADGES_LIST));
    state.redeemedVouchers = [];
    state.rewardedSteps = getDefaultRewardedSteps();
    renderTracker();
    renderRedeemPage();
    renderProfile();
    updateHeaderUserPill();
    showToast('Data simulasi berhasil direset ke status awal.');
  }
};

// ==========================================================================
// BUILDING DETAIL MODAL
// ==========================================================================
window.openBuildingDetailModal = function(buildingId) {
  const b = HERITAGE_BUILDINGS.find(x => x.id === buildingId);
  if (!b) return;

  const modal = document.getElementById('buildingDetailModal');
  const body = document.getElementById('buildingModalBody');
  const headerTitle = document.getElementById('arsipModalHeaderTitle');
  if (!modal || !body) return;

  if (headerTitle) {
    headerTitle.innerText = `Arsip #${b.number} • ${b.name}`;
  }

  body.innerHTML = `
    <div style="position:relative;margin:-16px -18px 14px;overflow:hidden;">
      <img src="${b.photo}" style="width:100%;height:185px;object-fit:cover;display:block;" />
      <span style="position:absolute;top:12px;left:12px;background:#c1440e;color:#fff;font-weight:bold;padding:3px 8px;border-radius:4px;font-size:11px;">
        Nomor ${b.number}
      </span>
      <span style="position:absolute;bottom:12px;right:12px;background:rgba(18,56,32,0.9);color:#fff;font-size:10px;padding:3px 8px;border-radius:12px;">
        ${b.category}
      </span>
    </div>

    <h2 style="font-family:var(--font-heading);font-size:18px;color:var(--primary-dark);margin-bottom:2px;">${b.name}</h2>
    <div style="font-size:12px;color:var(--secondary-color);font-style:italic;margin-bottom:12px;">${b.colonialName}</div>

    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:14px;font-size:12px;display:flex;flex-direction:column;gap:4px;">
      <div><strong>Tahun Pembangunan:</strong> ${b.year}</div>
      <div><strong>Biro Arsitek:</strong> ${b.architect}</div>
      <div><strong>Alamat Lokasi:</strong> ${b.street}</div>
      <div><strong>Koordinat GPS:</strong> <span style="font-family:monospace;">${b.geoCoords[0]}, ${b.geoCoords[1]}</span></div>
      <div><strong>Status Pemantauan:</strong> <span class="${getCondClass(b.statusKondisiDefault)}" style="padding:2px 6px;border-radius:4px;font-weight:bold;">${b.statusLabel}</span></div>
    </div>

    <a href="${typeof getGoogleMapsDirUrl === 'function' ? getGoogleMapsDirUrl(b) : 'https://www.google.com/maps/dir/?api=1&destination=' + b.geoCoords[0] + ',' + b.geoCoords[1]}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;gap:6px;width:100%;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:10px;border-radius:10px;font-weight:700;font-size:12.5px;text-decoration:none;margin-bottom:14px;">
      📍 Buka Titik Lokasi &amp; Rute di Google Maps ↗
    </a>

    <div style="margin-bottom:14px;">
      <h4 style="font-size:13px;font-weight:bold;color:var(--primary-dark);margin-bottom:4px;">Catatan Sejarah Resmi Pemkot:</h4>
      <p style="font-size:12px;color:#475569;line-height:1.5;">${b.description}</p>
    </div>

    <div style="margin-bottom:16px;">
      <h4 style="font-size:13px;font-weight:bold;color:var(--secondary-color);margin-bottom:4px;">Panduan Presisi Sudut Foto Kuno:</h4>
      <p style="font-size:12px;color:#475569;background:#fef3c7;border:1px dashed #d97706;padding:10px;border-radius:8px;">
        ${b.angleTip}
      </p>
    </div>

    <button onclick="closeBuildingDetailModal(); openUploadForBuilding('${b.id}');" style="width:100%;background:var(--secondary-color);color:#fff;border:none;padding:12px;border-radius:12px;font-weight:bold;cursor:pointer;font-size:13px;">
      📷 Unggah Laporan Bangunan Ini
    </button>
    <button type="button" class="btn-arsip-back-bottom" onclick="closeBuildingDetailModal()">
      ← Kembali ke Halaman Sebelumnya
    </button>
  `;

  body.scrollTop = 0;
  modal.classList.add('active');
};

// Close archive modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeBuildingDetailModal();
  }
});

window.closeBuildingDetailModal = function() {
  document.getElementById('buildingDetailModal')?.classList.remove('active');
};

// ==========================================================================
// DESKTOP WIDESCREEN / PHONE FRAME SWITCHER
// ==========================================================================
function initDesktopToggle() {
  const toggleBtn = document.getElementById('viewModeToggle');
  const viewport = document.getElementById('appViewport');
  if (!toggleBtn || !viewport) return;

  toggleBtn.addEventListener('click', () => {
    const isWidescreen = viewport.classList.toggle('widescreen-mode');
    toggleBtn.innerHTML = isWidescreen 
      ? '<span>📱</span> Tampilan Smartphone' 
      : '<span>💻</span> Tampilan Layar Lebar';
    
    // Invalidate Leaflet size if open
    if (state.leafletMapInstance) {
      setTimeout(() => state.leafletMapInstance.invalidateSize(), 300);
    }
  });
}

// ==========================================================================
// AUDIO SYNTHESIZER (Haptic Web Audio chime on rewards)
// ==========================================================================
let audioCtx = null;
function initSoundEffects() {
  // Lazy init on first user tap
  const enableAudio = () => {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    window.removeEventListener('click', enableAudio);
  };
  window.addEventListener('click', enableAudio);
}

function playSuccessSound() {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    // Play upbeat 2-tone melodic chime (C5 to G5)
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    osc1.frequency.setValueAtTime(783.99, now + 0.12); // G5

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc1.connect(gain);
    gain.connect(audioCtx.destination);

    osc1.start(now);
    osc1.stop(now + 0.45);
  } catch (e) {
    // Ignore audio errors silently
  }
}

// Toast Banner helper
function showToast(message) {
  const container = document.getElementById('appToastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.innerHTML = `<span>🏛️</span> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

function getCondClass(condKey) {
  if (condKey === 'bagus') return 'cond-good';
  if (condKey === 'rusak_ringan') return 'cond-light';
  if (condKey === 'rusak_sedang') return 'cond-warning';
  if (condKey === 'kritis') return 'cond-critical';
  return 'cond-good';
}

// ==========================================================================
// PWA REGISTRATION & SMARTPHONE INSTALL PROMPT
// ==========================================================================
function initPWA() {
  // Register Service Worker only on HTTP/HTTPS (GitHub Pages / localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('SW register skipped:', err);
    });
  }

  const banner = document.getElementById('pwaInstallBanner');
  const btnInstall = document.getElementById('btnPwaInstall');
  const hint = document.getElementById('pwaInstallHint');
  if (!banner || !btnInstall) return;

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone) return;

  // Android / Chrome native install prompt
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    banner.classList.add('show');
  });

  btnInstall.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        banner.classList.remove('show');
        showToast('📲 Kabar Heritage Surabaya sedang dipasang ke layar utama HP Anda!');
      }
      deferredPrompt = null;
    } else {
      // iOS Safari guide
      alert('Untuk memasang di iPhone (Safari):\n1. Tekan ikon Share (kotak panah ke atas) di bawah layar\n2. Pilih "Add to Home Screen" / "Tambahkan ke Layar Utama"\n3. Tekan "Add"');
    }
  });

  // Show gentle iOS Safari install guide on real iPhone browser
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  if (isIOS && !isStandalone) {
    if (hint) hint.innerText = 'iPhone: Ketuk Share (↑) lalu "Add to Home Screen" untuk mode aplikasi penuh.';
    btnInstall.innerText = 'Cara Pasang';
    banner.classList.add('show');
  }
}

// ==========================================================================
// AUTHENTICATION (LOGIN WITH CAPTCHA & SIGN UP TANPA KARTU IDENTITAS)
// ==========================================================================
function initUserAuth() {
  if (typeof KHS_AUTH === 'undefined') return;
  const screen = document.getElementById('userAuthScreen');
  if (!screen) return;

  // Render initial CAPTCHA
  KHS_AUTH.generateCaptcha('userCaptchaCanvas');

  // Check existing session
  const existingSession = KHS_AUTH.getSession('user');
  if (existingSession) {
    applyUserSession(existingSession);
    screen.classList.remove('active');
  } else {
    screen.classList.add('active');
  }

  // Handle Login Form Submit
  const loginForm = document.getElementById('userLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      hideUserAuthError();
      const username = document.getElementById('userLoginUsername')?.value || '';
      const password = document.getElementById('userLoginPassword')?.value || '';
      const captcha = document.getElementById('userCaptchaInput')?.value || '';

      const res = KHS_AUTH.login('user', username, password, captcha);
      if (!res.ok) {
        showUserAuthError(res.error);
        if (res.captchaFailed) {
          refreshUserCaptcha();
          const capInput = document.getElementById('userCaptchaInput');
          if (capInput) capInput.value = '';
        }
        return;
      }

      applyUserSession(res.session);
      screen.classList.remove('active');
      playSuccessSound();
      showToast(`👋 Selamat datang kembali, ${res.session.name}!`);
      loginForm.reset();
    });
  }

  // Handle Sign Up Form Submit
  const signupForm = document.getElementById('userSignupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      hideUserAuthError();
      const res = KHS_AUTH.signup('user', {
        name: document.getElementById('userSignupName')?.value || '',
        email: document.getElementById('userSignupEmail')?.value || '',
        password: document.getElementById('userSignupPassword')?.value || '',
        tempatLahir: document.getElementById('userSignupTempat')?.value || '',
        tanggalLahir: document.getElementById('userSignupTanggal')?.value || '',
        alamat: document.getElementById('userSignupAlamat')?.value || ''
      });

      if (!res.ok) {
        showUserAuthError(res.error);
        return;
      }

      applyUserSession(res.session);
      screen.classList.remove('active');
      playSuccessSound();
      showToast(`🎉 Pendaftaran berhasil! Selamat datang, ${res.session.name} (username: ${res.username}).`);
      signupForm.reset();
    });
  }
}

function applyUserSession(session) {
  if (!session) return;
  state.user.name = session.name;
  state.user.handle = session.handle || '@' + session.username;
  state.user.email = session.email;
  state.user.ttl = session.ttl;
  state.user.alamat = session.alamat;
  saveLocalState(false);
  renderProfile();
  renderRedeemPage();
  updateHeaderUserPill();
}

function showUserAuthError(msg) {
  const el = document.getElementById('userAuthError');
  if (el) {
    el.innerText = msg;
    el.classList.add('show');
  }
}

function hideUserAuthError() {
  const el = document.getElementById('userAuthError');
  if (el) el.classList.remove('show');
}

window.switchUserAuthTab = function(tab) {
  hideUserAuthError();
  const isLogin = tab === 'login';
  document.getElementById('userAuthTabLogin')?.classList.toggle('active', isLogin);
  document.getElementById('userAuthTabSignup')?.classList.toggle('active', !isLogin);
  document.getElementById('userLoginForm')?.classList.toggle('active', isLogin);
  document.getElementById('userSignupForm')?.classList.toggle('active', !isLogin);
  if (isLogin) refreshUserCaptcha();
};

window.refreshUserCaptcha = function() {
  if (typeof KHS_AUTH !== 'undefined') {
    KHS_AUTH.generateCaptcha('userCaptchaCanvas');
  }
};

window.fillUserDemoLogin = function() {
  if (typeof KHS_AUTH === 'undefined') return;
  const demo = KHS_AUTH.getDemoCredentials('user');
  const uEl = document.getElementById('userLoginUsername');
  const pEl = document.getElementById('userLoginPassword');
  if (uEl) uEl.value = demo.username;
  if (pEl) pEl.value = demo.password;
  document.getElementById('userCaptchaInput')?.focus();
};

window.togglePassVisibility = function(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPass = input.type === 'password';
  input.type = isPass ? 'text' : 'password';
  if (btn) btn.innerText = isPass ? '🙈' : '👁️';
};

window.logoutUserApp = function() {
  if (!confirm('Keluar dari akun Anda sekarang?')) return;
  if (typeof KHS_AUTH !== 'undefined') KHS_AUTH.clearSession('user');
  const screen = document.getElementById('userAuthScreen');
  if (screen) {
    screen.classList.add('active');
    switchUserAuthTab('login');
  }
  showToast('Anda telah keluar dari akun.');
};
