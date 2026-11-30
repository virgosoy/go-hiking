// 领域纯逻辑：地点标签判定。无高德依赖，可用 `npm test`（node:test）单测。

const NUM_SCENIC = /^110/;     // 风景名胜大类（110 前缀，含 110000 风景名胜、1101 公园）
const NUM_PARK = /^1101/;      // 公园子类（通常免费）
const NUM_MOUNTAIN = /^1902/;  // 自然地名 → 山
const HIKE_NAME_RE = /山|峰|岭|岗|顶|郊野|森林/;

// classifyPlace 输入一个 POI 的分类与名字，输出三个标签判定：
//   isPark  是否属于「公园」大类（风景名胜，含公园/景区）
//   isHike  是否属于「登高地点」（山，或名字含山/峰/岭等的公园）
//   fee     「可能收费」/「免费」的默认推断
export function classifyPlace({ typecode = '', name = '' }) {
  const code = String(typecode || '');
  const scenic = NUM_SCENIC.test(code) || code.includes('风景名胜') || code.includes('公园');
  const park = NUM_PARK.test(code) || code.includes('公园');
  const mountain = NUM_MOUNTAIN.test(code) || code.includes('山');
  return {
    isPark: scenic,
    isHike: mountain || (scenic && HIKE_NAME_RE.test(name)),
    fee: (scenic && !park) ? '可能收费' : '免费',
  };
}

// 把高德 POI 归一化为「地点」对象
export function normalizePoi(poi) {
  const { isPark, isHike, fee } = classifyPlace({ typecode: poi.typecode || poi.type, name: poi.name });
  return {
    id: poi.id,
    name: poi.name,
    location: poi.location,
    address: poi.address || '',
    isPark,
    isHike,
    fee,
  };
}
