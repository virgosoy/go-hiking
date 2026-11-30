import { loadAMap, initMap, searchPlaces } from './amap.js';
import { normalizePoi } from './domain.js';

const STORAGE_KEY = 'go-hiking.settings';
const SZ_CENTER = [114.0579, 22.5431];

const state = { center: SZ_CENTER };
let map = null;
let startMarker = null;
let resultMarkers = [];

function loadSettings() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}
function saveSettings(s) { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }

function locate() {
  return new Promise((resolve) => {
    AMap.plugin('AMap.Geolocation', () => {
      const geo = new AMap.Geolocation({ enableHighAccuracy: true, timeout: 8000 });
      geo.getCurrentPosition((status, result) => {
        resolve(status === 'complete' && result.position ? result.position : SZ_CENTER);
      });
    });
  });
}

async function boot(key, securityJsCode) {
  await loadAMap(key, securityJsCode);
  state.center = await locate();
  map = initMap('map', state.center);
  startMarker = new AMap.Marker({ position: state.center, map, title: '起点' });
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
    boot(settings.key, settings.securityJsCode).catch(err => { settingsEl.hidden = false; alert(err.message); });
  } else {
    settingsEl.hidden = false;
  }

  document.getElementById('save-settings').addEventListener('click', () => {
    const s = { key: keyInput.value.trim(), securityJsCode: secInput.value.trim() };
    if (!s.key) { alert('请填写 key'); return; }
    saveSettings(s);
    boot(s.key, s.securityJsCode).catch(err => alert(err.message));
  });

  document.getElementById('search-form').addEventListener('submit', onSearch);
}

function selectedKeywords() {
  const wantPark = document.querySelector('input[name=tag][value=park]').checked;
  const wantHike = document.querySelector('input[name=tag][value=hike]').checked;
  const kws = [];
  if (wantPark) kws.push('公园');
  if (wantHike) kws.push('山');
  return kws.length ? kws : ['公园', '山'];
}

async function onSearch(e) {
  e.preventDefault();
  const byId = new Map();
  for (const kw of selectedKeywords()) {
    try {
      const pois = await searchPlaces(kw, state.center, 10000);
      for (const poi of pois) {
        const place = normalizePoi(poi);
        const key = place.id || place.name;
        if (!byId.has(key)) byId.set(key, place);
      }
    } catch (err) {
      console.warn(err.message);
    }
  }
  renderPlaces([...byId.values()]);
}

function renderPlaces(places) {
  resultMarkers.forEach(m => m.setMap(null));
  resultMarkers = [];
  const list = document.getElementById('results');
  list.innerHTML = '';

  for (const p of places) {
    const tags = [];
    if (p.isPark) tags.push('公园');
    if (p.isHike) tags.push('登高');
    if (p.fee === '可能收费') tags.push('收费');

    const li = document.createElement('li');
    li.textContent = tags.length ? `${p.name}（${tags.join(' / ')}）` : p.name;
    list.appendChild(li);

    resultMarkers.push(new AMap.Marker({ position: p.location, map, title: p.name }));
  }

  if (!places.length) {
    const li = document.createElement('li');
    li.textContent = '（无结果）';
    list.appendChild(li);
  }
}

init();
