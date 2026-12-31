/**
 * Your business name and area. Phone numbers, JazzCash, Easypaisa, bank account and licence numbers are not here:
 * set them in the office, under Team & settings.
 */
export const SITE = {
  name: "Sanwar",
  nameUr: "سنوار",
  tagline: "Repairs · kitchens · bathrooms",
  city: "Multan",
  cityUr: "ملتان",
  radiusKm: 60,
};

/** Towns inside the 60 km radius, then parts of Multan. Customers pick one when they book. */
export const AREAS: [string, string][] = [
  ["Gulgasht Colony, Multan", "گلگشت کالونی، ملتان"],
  ["Bosan Road / BZU, Multan", "بوسن روڈ / بی زیڈ یو، ملتان"],
  ["Multan Cantt", "ملتان کینٹ"],
  ["DHA Multan", "ڈی ایچ اے ملتان"],
  ["WAPDA Town, Multan", "واپڈا ٹاؤن، ملتان"],
  ["Shah Rukn-e-Alam, Multan", "شاہ رکن عالم، ملتان"],
  ["New Multan", "نیو ملتان"],
  ["Mumtazabad, Multan", "ممتاز آباد، ملتان"],
  ["Old city, Multan", "اندرون شہر، ملتان"],
  ["Other area of Multan", "ملتان کا دوسرا علاقہ"],
  ["Muzaffargarh", "مظفر گڑھ"],
  ["Khanewal", "خانیوال"],
  ["Shujabad", "شجاع آباد"],
  ["Kabirwala", "کبیر والا"],
  ["Jahanian", "جہانیاں"],
  ["Khangarh", "خان گڑھ"],
];
export const TOWNS: [string, string][] = [["Multan", "ملتان"], ...AREAS.slice(10)];
export const areaUr = (en: string) => AREAS.find((a) => a[0] === en)?.[1] ?? en;
