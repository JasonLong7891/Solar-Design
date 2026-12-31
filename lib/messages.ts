import { asLang, rs, type Lang } from "./i18n";
import { SITE } from "./site";
import { dateText, slotText } from "./time";

/**
 * The WhatsApp messages. They open in WhatsApp already typed; a person presses send.
 * Each goes out in the language the customer booked in.
 */
interface Who { name: string; lang: string }
const pick = (l: Lang, en: string, ur: string) => (l === "ur" ? ur : en);
const brand = (l: Lang) => pick(l, SITE.name, SITE.nameUr);

export const MSG = {
  /** From the customer to the business, right after booking on the site. */
  booked: (j: Who & { ref: string; items: string; total: string; date: string | null; slot: number | null; area: string; address: string }, link: string) => {
    const l = asLang(j.lang), when = [dateText(j.date, l), slotText(j.slot, l)].filter(Boolean).join(pick(l, ", ", "، "));
    return pick(l,
      `Assalam o Alaikum, I booked on your website.\n*${j.ref}* – ${j.name}\n${j.items}${j.total ? `\nTotal: ${j.total}` : ""}${when ? `\nTime: ${when}` : ""}\nAddress: ${j.address}, ${j.area}\n${link}`,
      `السلام علیکم، میں نے آپ کی ویب سائٹ پر بکنگ کی ہے۔\n*${j.ref}* – ${j.name}\n${j.items}${j.total ? `\nکل: ${j.total}` : ""}${when ? `\nوقت: ${when}` : ""}\nپتہ: ${j.address}، ${j.area}\n${link}`);
  },
  confirm: (j: Who & { date: string | null; slot: number | null }, tech: string, link: string) => {
    const l = asLang(j.lang);
    return pick(l,
      `Assalam o Alaikum ${j.name}, your visit is confirmed for *${dateText(j.date, l)}, ${slotText(j.slot, l)}*.${tech ? `\nTechnician: ${tech}` : ""}\nFollow it here: ${link}\n– ${brand(l)}`,
      `السلام علیکم ${j.name}، آپ کا وزٹ *${dateText(j.date, l)}، ${slotText(j.slot, l)}* کے لیے پکا ہو گیا ہے۔${tech ? `\nٹیکنیشن: ${tech}` : ""}\nتفصیل یہاں دیکھیں: ${link}\n– ${brand(l)}`);
  },
  reminder: (j: Who & { date: string | null; slot: number | null }, link: string) => {
    const l = asLang(j.lang);
    return pick(l, `Assalam o Alaikum ${j.name}, a reminder: we are coming on *${dateText(j.date, l)}, ${slotText(j.slot, l)}*. If the time doesn't suit you, just reply here.\n${link}`,
      `السلام علیکم ${j.name}، یاد دہانی: ہم *${dateText(j.date, l)}، ${slotText(j.slot, l)}* کو آ رہے ہیں۔ وقت مناسب نہ ہو تو یہیں جواب دیں۔\n${link}`);
  },
  onway: (j: Who, tech: string, minutes: number, link: string) => {
    const l = asLang(j.lang);
    return pick(l, `Assalam o Alaikum ${j.name}, ${tech} from ${brand(l)} is on the way and should reach you in about *${minutes} minutes*.\n${link}`,
      `السلام علیکم ${j.name}، ${brand(l)} سے ${tech} روانہ ہو گئے ہیں اور تقریباً *${minutes} منٹ* میں پہنچ جائیں گے۔\n${link}`);
  },
  extra: (j: Who, what: string, price: number, link: string) => {
    const l = asLang(j.lang);
    return pick(l, `${j.name}, we found something extra: *${what}, ${rs(price, l)}*. We won't start it until you approve it here:\n${link}`,
      `${j.name}، ایک اضافی کام نکلا ہے: *${what}، ${rs(price, l)}*۔ آپ کی منظوری کے بغیر شروع نہیں کریں گے۔ یہاں منظور کریں:\n${link}`);
  },
  done: (j: Who, total: number, link: string) => {
    const l = asLang(j.lang);
    return pick(l, `Thank you ${j.name}. The work is done. Bill: *${rs(total, l)}*.\nYour bill, guarantee and a place to rate us are here:\n${link}`,
      `شکریہ ${j.name}۔ کام مکمل ہو گیا ہے۔ بل: *${rs(total, l)}*۔\nبل، گارنٹی اور رائے دینے کے لیے:\n${link}`);
  },
  quote: (q: Who & { title: string; validUntil: string }, total: number, link: string) => {
    const l = asLang(q.lang);
    return pick(l, `Assalam o Alaikum ${q.name}, your quote is ready.\n*${q.title}: ${rs(total, l)}*\nSee every item, choose extras and accept here (valid until ${dateText(q.validUntil, l)}):\n${link}\n– ${brand(l)}`,
      `السلام علیکم ${q.name}، آپ کا کوٹیشن تیار ہے۔\n*${q.title}: ${rs(total, l)}*\nہر چیز کی قیمت دیکھیں اور یہاں منظور کریں (${dateText(q.validUntil, l)} تک):\n${link}\n– ${brand(l)}`);
  },
  stage: (q: Who & { title: string }, stage: string, amount: number, link: string) => {
    const l = asLang(q.lang);
    return pick(l, `${q.name}, this stage of your ${q.title} is finished: *${stage}*. Please check it. The payment for it is *${rs(amount, l)}*:\n${link}`,
      `${q.name}، آپ کے کام کا یہ مرحلہ مکمل ہے: *${stage}*۔ براہ کرم دیکھ لیں۔ اس کی ادائیگی *${rs(amount, l)}* ہے:\n${link}`);
  },
  paid: (who: Who, ref: string, amount: number, method: string) => {
    const l = asLang(who.lang);
    return pick(l, `Payment proof for *${ref}*: ${rs(amount, l)} by ${method}. I am sending the screenshot.`, `*${ref}* کی ادائیگی: ${rs(amount, l)}، ${method}۔ اسکرین شاٹ بھیج رہا ہوں۔`);
  },
};
