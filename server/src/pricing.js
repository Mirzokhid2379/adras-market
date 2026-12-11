// Narx qoidalari. Barcha summalar sentda (100 sent = 1 dollar), valyuta USD.
// Mijoz narxni yubormaydi, server o'zi hisoblaydi.
export const CURRENCY = "USD";
export const FREE_FROM = 7500; // $75.00 dan yuqori buyurtmada yetkazish bepul
export const SERVICE_RATE = 0.02; // xizmat haqi, 2%

const FEE_NEAR = 499; // shimoli-sharqiy shtatlar
const FEE_DEFAULT = 799;
const FEE_FAR = 1499; // Alyaska va Gavayi

const NEAR = new Set(["NY", "NJ", "CT", "PA", "MA", "RI", "VT", "NH", "ME", "DE", "MD", "DC"]);
const FAR = new Set(["AK", "HI"]);

const NAMES = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California", CO: "Colorado", CT: "Connecticut",
  DE: "Delaware", DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", IA: "Iowa", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri", MT: "Montana",
  NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NY: "New York",
  NC: "North Carolina", ND: "North Dakota", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania",
  RI: "Rhode Island", SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah",
  VT: "Vermont", VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

export const STATES = Object.entries(NAMES).map(([code, name]) => ({
  code,
  name,
  fee: NEAR.has(code) ? FEE_NEAR : FAR.has(code) ? FEE_FAR : FEE_DEFAULT,
}));
const FEE_BY_CODE = Object.fromEntries(STATES.map((s) => [s.code, s.fee]));

// Yetkazish vaqti kalitlari. Matnlari frontend va Telegram xabarida tarjima qilinadi.
export const SLOTS = ["asap", "today_eve", "tomorrow_am", "tomorrow_pm"];

export const isState = (code) => code in FEE_BY_CODE;

export function calcTotals(subtotal, stateCode) {
  const baseFee = FEE_BY_CODE[stateCode] ?? 0;
  const deliveryFee = subtotal >= FREE_FROM ? 0 : baseFee;
  const serviceFee = Math.round(subtotal * SERVICE_RATE);
  return { subtotal, deliveryFee, serviceFee, total: subtotal + deliveryFee + serviceFee };
}
