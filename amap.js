// 高德 SDK 适配层：所有 AMap 调用集中在此，便于真机排查。

export function loadAMap(key, securityJsCode) {
  return new Promise((resolve, reject) => {
    if (securityJsCode) window._AMapSecurityConfig = { securityJsCode };
    const s = document.createElement('script');
    s.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(key)}`;
    s.onload = resolve;
    s.onerror = () => reject(new Error('高德 SDK 加载失败：检查 key 与域名白名单'));
    document.head.appendChild(s);
  });
}

export function initMap(container, center) {
  return new AMap.Map(container, { zoom: 13, center });
}

// 以关键词搜索周边 POI，返回原始 poi 数组（归一化交给 domain.normalizePoi）
export function searchPlaces(keyword, center, radius = 10000) {
  return new Promise((resolve, reject) => {
    const ps = new AMap.PlaceSearch({ pageSize: 50, pageIndex: 1 });
    ps.searchNearBy(keyword, center, radius, (status, result) => {
      if (status === 'complete' && result && result.poiList && result.poiList.pois) {
        resolve(result.poiList.pois);
      } else {
        reject(new Error(`搜索「${keyword}」失败: ${status}`));
      }
    });
  });
}
