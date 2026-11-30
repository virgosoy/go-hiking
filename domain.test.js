import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classifyPlace, normalizePoi } from './domain.js';

test('公园（数字码）→ 公园、非登高、免费', () => {
  const r = classifyPlace({ typecode: '110101', name: '人民公园' });
  assert.deepEqual(r, { isPark: true, isHike: false, fee: '免费' });
});

test('山（数字码）→ 登高、非公园、免费', () => {
  const r = classifyPlace({ typecode: '190203', name: '梧桐山' });
  assert.deepEqual(r, { isPark: false, isHike: true, fee: '免费' });
});

test('名字含「山」的公园 → 既是公园也是登高', () => {
  const r = classifyPlace({ typecode: '110101', name: '莲花山公园' });
  assert.deepEqual(r, { isPark: true, isHike: true, fee: '免费' });
});

test('郊野公园 → 登高', () => {
  const r = classifyPlace({ typecode: '110101', name: '塘朗山郊野公园' });
  assert.equal(r.isHike, true);
});

test('风景名胜景区（非公园子类）→ 公园大类 + 可能收费', () => {
  const r = classifyPlace({ typecode: '110200', name: '世界之窗' });
  assert.deepEqual(r, { isPark: true, isHike: false, fee: '可能收费' });
});

test('人类可读类型串「风景名胜;公园」→ 公园、免费', () => {
  const r = classifyPlace({ typecode: '风景名胜;公园', name: '荔枝公园' });
  assert.deepEqual(r, { isPark: true, isHike: false, fee: '免费' });
});

test('人类可读类型串「自然地名;山」→ 登高', () => {
  const r = classifyPlace({ typecode: '自然地名;山', name: '梧桐山' });
  assert.equal(r.isHike, true);
});

test('空/未知分类 → 无标签、免费', () => {
  const r = classifyPlace({ typecode: '', name: '' });
  assert.deepEqual(r, { isPark: false, isHike: false, fee: '免费' });
});

test('normalizePoi 归一化高德 POI 字段', () => {
  const poi = { id: 'B0', name: '莲花山公园', typecode: '110101', location: { lng: 114.05, lat: 22.55 }, address: 'x' };
  const p = normalizePoi(poi);
  assert.equal(p.id, 'B0');
  assert.equal(p.isPark, true);
  assert.equal(p.isHike, true);
  assert.equal(p.fee, '免费');
});
