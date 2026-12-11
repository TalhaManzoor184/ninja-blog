const enc = new TextEncoder();
export function b64encode(s: string) { let bin = ''; enc.encode(s).forEach((b) => (bin += String.fromCharCode(b))); return btoa(bin); }
export function b64decodeBytes(s: string) {
  let t = s.trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
  t += '='.repeat((4 - (t.length % 4)) % 4);
  try { return Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); } catch { throw new Error('This is not valid Base64.'); }
}
export function b64decode(s: string) {
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b64decodeBytes(s)); }
  catch (e) { throw new Error((e as Error).message.includes('Base64') ? (e as Error).message : 'Decoded bytes are not valid UTF-8 text.'); }
}
export const urlEncode = (s: string) => encodeURIComponent(s);
export function urlDecode(s: string) { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch { throw new Error('Invalid percent-encoding, for example a stray % sign.'); } }
export async function sha256(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
