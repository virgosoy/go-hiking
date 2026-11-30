const STORAGE_KEY = 'go-hiking.settings';
const SZ_CENTER = [114.0579, 22.5431]; // 深圳默认中心（定位失败时兜底）

function loadSettings() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}

function saveSettings(s) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

// 动态加载高德 JS API v2.0，key 由用户提供（不硬编码）
function loadAMap(key, securityJsCode) {
  return new Promise((resolve, reject) => {
    if (securityJsCode) {
      window._AMapSecurityConfig = { securityJsCode };
    }
    const s = document.createElement('script');
    s.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(key)}`;
    s.onload = resolve;
    s.onerror = () => reject(new Error('高德 SDK 加载失败：请检查 key 是否正确，以及当前域名是否已加入高德「域名白名单」'));
    document.head.appendChild(s);
  });
}

function initMap() {
  const map = new AMap.Map('map', { zoom: 12, center: SZ_CENTER });
  AMap.plugin('AMap.Geolocation', () => {
    const geo = new AMap.Geolocation({ enableHighAccuracy: true, timeout: 8000 });
    geo.getCurrentPosition((status, result) => {
      if (status === 'complete' && result.position) {
        map.setCenter(result.position);
        new AMap.Marker({ position: result.position, map });
      }
    });
  });
  return map;
}

async function boot(key, securityJsCode) {
  await loadAMap(key, securityJsCode);
  window.__map = initMap();
  document.getElementById('settings').hidden = true;
  document.getElementById('search').hidden = false;
}

function init() {
  const settings = loadSettings();
  const keyInput = document.getElementById('amap-key');
  const secInput = document.getElementById('amap-security');
  const settingsEl = document.getElementById('settings');

  if (settings.key) {
    keyInput.value = settings.key;
    secInput.value = settings.securityJsCode || '';
    boot(settings.key, settings.securityJsCode).catch(err => {
      settingsEl.hidden = false;
      alert(err.message);
    });
  } else {
    settingsEl.hidden = false;
  }

  document.getElementById('save-settings').addEventListener('click', () => {
    const s = { key: keyInput.value.trim(), securityJsCode: secInput.value.trim() };
    if (!s.key) { alert('请填写 key'); return; }
    saveSettings(s);
    boot(s.key, s.securityJsCode).catch(err => alert(err.message));
  });
}

init();
