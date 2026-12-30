// ROUY ART GALLERY 人次計數
function doGet(e) {
  const q = (e && e.parameter) || {}, id = String(q.id || '').slice(0, 20);
  const P = PropertiesService.getScriptProperties(), C = CacheService.getScriptCache();
  const day = 'd' + Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const now = Date.now(), on = JSON.parse(C.get('on') || '{}');
    if (id && (q.a === 'hit' || q.a === 'beat')) on[id] = now;
    if (id && q.a === 'bye') delete on[id];
    for (const k in on) if (now - on[k] > 130000) delete on[k];
    C.put('on', JSON.stringify(on), 600);
    if (id && q.a === 'hit') {
      P.setProperty('total', String(Number(P.getProperty('total') || 0) + 1));
      P.setProperty(day, String(Number(P.getProperty(day) || 0) + 1));
    }
    const out = { today: Number(P.getProperty(day) || 0), online: Object.keys(on).length, total: Number(P.getProperty('total') || 0) };
    return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
