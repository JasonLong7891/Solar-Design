/** Pakistani mobile numbers, however they are typed, as 923001234567. Null if it isn't a mobile number. */
export function mobile(raw: string): string | null {
  const d = raw.replace(/\D/g, "").replace(/^00/, "").replace(/^92/, "").replace(/^0/, "");
  return /^3\d{9}$/.test(d) ? `92${d}` : null;
}
/** 0300-1234567, the way people write it. */
export const phoneText = (p: string) => { const m = mobile(p); return m ? `0${m.slice(2, 5)}-${m.slice(5)}` : p; };
/** Opens WhatsApp with the message already typed. Without a number, WhatsApp asks who to send it to. */
export const waLink = (phone: string | null | undefined, text: string) => `https://wa.me/${phone ? mobile(phone) ?? "" : ""}?text=${encodeURIComponent(text)}`;
