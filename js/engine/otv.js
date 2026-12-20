/**
 * ÖTV oranının yakıt, motor ve ÖTV matrahına göre otomatik seçimi.
 * Eşikler ₺ cinsinden ÖTV matrahıdır (matrah <= eşik → düşük oran).
 */

/** Eşik listesinden oran seç: [[eşik, oran], ..., [Infinity, oran]] */
function kademe(matrah, basamaklar) {
  for (const [esik, oran] of basamaklar) if (matrah <= esik) return oran;
  return basamaklar[basamaklar.length - 1][1];
}

const K = {
  kucukBenzin: [[650000, 70], [900000, 75], [1100000, 80], [Infinity, 90]],
  ortaBenzin: [[850000, 75], [1100000, 80], [1650000, 90], [Infinity, 100]]
};

export function otomatikOtvOrani(yakit, motor, otvMatrahi) {
  const m = otvMatrahi;
  const kucuk = motor === '0-1000' || motor === '1000-1500';

  if (yakit === 'ELEKTRİK') {
    if (motor === '<=160') return kademe(m, [[1650000, 25], [Infinity, 55]]);
    return kademe(m, [[1650000, 65], [Infinity, 75]]);
  }

  if (yakit === 'PLUG-IN') {
    if (kucuk || motor === '1500-1600') return kademe(m, [[1350000, 45], [Infinity, 75]]);
    if (motor === '1600-2000') return kademe(m, [[1350000, 85], [Infinity, 100]]);
    return kademe(m, [[1650000, 150], [Infinity, 220]]);
  }

  if (yakit === 'BENZİN HİBRİT') {
    if (motor === '1600-2000') return kademe(m, [[1250000, 70], [Infinity, 80]]);
    if (motor === '2000-2500') return kademe(m, [[1650000, 150], [Infinity, 170]]);
    if (motor === '2500-3000' || motor === '3000+') return 220;
    return kademe(m, kucuk ? K.kucukBenzin : K.ortaBenzin);
  }

  // Benzinli, dizel (ve tanınmayan yakıt)
  if (kucuk) return kademe(m, K.kucukBenzin);
  if (motor === '1500-1600') return kademe(m, K.ortaBenzin);
  if (motor === '1600-2000') return kademe(m, [[1650000, 150], [Infinity, 170]]);
  return kademe(m, [[1650000, 150], [2750000, 170], [Infinity, 220]]);
}
