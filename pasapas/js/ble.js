// ─────────────────────────────────────────────────────────────
// PAS À PAS — Bluetooth (facultatif, Chrome Android)
// • Vélo d'intérieur compatible « FTMS » (ex. Yesoul) : vitesse, cadence, puissance
// • Montre en mode « diffusion de la fréquence cardiaque » (Xiaomi : Réglages → FC → Diffuser)
// ─────────────────────────────────────────────────────────────
export const supported = () => !!navigator.bluetooth;
export const live = { bike: null, hr: null, kmh: 0, rpm: 0, watts: 0, km: 0, bpm: 0 };
const subs = new Set();
export const onData = (f) => { subs.add(f); return () => subs.delete(f); };
const emit = () => subs.forEach((f) => f(live));

// Indoor Bike Data (0x2AD2)
function parseBike(dv) {
  let o = 0;
  const flags = dv.getUint16(o, true); o += 2;
  if (!(flags & 1)) { live.kmh = dv.getUint16(o, true) / 100; o += 2; }
  if (flags & 2) o += 2;
  if (flags & 4) { live.rpm = dv.getUint16(o, true) / 2; o += 2; }
  if (flags & 8) o += 2;
  if (flags & 16) { live.km = (dv.getUint16(o, true) | (dv.getUint8(o + 2) << 16)) / 1000; o += 3; }
  if (flags & 32) o += 2;
  if (flags & 64) { live.watts = dv.getInt16(o, true); o += 2; }
  if (flags & 128) o += 2;
  if (flags & 256) o += 5;
  if (flags & 512) { const b = dv.getUint8(o); if (b) live.bpm = b; o += 1; }
  emit();
}
function parseHr(dv) {
  const f = dv.getUint8(0);
  live.bpm = f & 1 ? dv.getUint16(1, true) : dv.getUint8(1);
  emit();
}

export async function connectBike() {
  const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: [0x1826] }], optionalServices: [0x1826, 'heart_rate'] });
  const srv = await dev.gatt.connect();
  const ch = await (await srv.getPrimaryService(0x1826)).getCharacteristic(0x2ad2);
  ch.addEventListener('characteristicvaluechanged', (e) => parseBike(e.target.value));
  await ch.startNotifications();
  live.bike = dev.name || 'Vélo';
  dev.addEventListener('gattserverdisconnected', () => { live.bike = null; emit(); });
  emit();
  return live.bike;
}
export async function connectHr() {
  const dev = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
  const srv = await dev.gatt.connect();
  const ch = await (await srv.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
  ch.addEventListener('characteristicvaluechanged', (e) => parseHr(e.target.value));
  await ch.startNotifications();
  live.hr = dev.name || 'Montre';
  dev.addEventListener('gattserverdisconnected', () => { live.hr = null; emit(); });
  emit();
  return live.hr;
}
