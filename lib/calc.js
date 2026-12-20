// ====== ค่าคงที่ / สมการ ======
// P = V x I        (กำลังไฟ, วัตต์)
// I = P / V        (กระแส, แอมป์)
// R = V / I        (ความต้านทาน, โอห์ม)
// พลังงาน (kWh/เดือน) = P x ชั่วโมงต่อวัน x 30 / 1000
// ค่าไฟ (บาท/เดือน)   = พลังงาน x เรทค่าไฟ

export const DAYS_PER_MONTH = 30;

/**
 * คำนวณค่าทางไฟฟ้าจากข้อมูลเครื่องใช้ไฟฟ้า 1 ตัว
 * @param {{voltage:number, hours:number, mode:'watt'|'amp', value:number}} input
 * @param {number} rate เรทค่าไฟ บาท/หน่วย
 * @returns {{p:number,i:number,r:number,energy:number,cost:number}}
 */
export function computeAppliance(input, rate) {
  const v = Number(input.voltage);
  const hours = Number(input.hours);
  const value = Number(input.value);
  const r = Number(rate);

  let p; // กำลังไฟ W
  let i; // กระแส A

  if (input.mode === "amp") {
    // ป้อนเป็นกระแส -> P = V x I
    i = value;
    p = v * i;
  } else {
    // ป้อนเป็นวัตต์ -> I = P / V
    p = value;
    i = v > 0 ? p / v : 0;
  }

  const resistance = i > 0 ? v / i : 0; // R = V / I
  const energy = (p * hours * DAYS_PER_MONTH) / 1000; // kWh/เดือน
  const cost = energy * r; // บาท/เดือน

  return { p, i, r: resistance, energy, cost };
}

/**
 * ตรวจสอบ input กันหารศูนย์ / ค่าต้อง > 0 / ต้องมีชื่อ
 * @returns {{ok:boolean, errors:Object, firstError:string|null}}
 */
export function validateInput(input) {
  const errors = {};

  if (!input.name || !input.name.trim()) {
    errors.name = "กรุณากรอกชื่อเครื่องใช้ไฟฟ้า";
  }

  const v = Number(input.voltage);
  if (!(v > 0)) {
    errors.voltage = "แรงดัน (V) ต้องมากกว่า 0";
  }

  const hours = Number(input.hours);
  if (!(hours > 0)) {
    errors.hours = "ชั่วโมงต่อวันต้องมากกว่า 0";
  } else if (hours > 24) {
    errors.hours = "ชั่วโมงต่อวันต้องไม่เกิน 24";
  }

  const value = Number(input.value);
  if (!(value > 0)) {
    errors.value = input.mode === "amp" ? "กระแส (A) ต้องมากกว่า 0" : "กำลังไฟ (W) ต้องมากกว่า 0";
  }

  const keys = Object.keys(errors);
  return {
    ok: keys.length === 0,
    errors,
    firstError: keys.length ? errors[keys[0]] : null,
  };
}

// ====== ตัวช่วยจัดรูปแบบตัวเลข ======
export function fmt(n, digits = 2) {
  if (!isFinite(n)) return "–";
  return Number(n).toLocaleString("th-TH", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

export function fmtInt(n) {
  if (!isFinite(n)) return "–";
  return Math.round(n).toLocaleString("th-TH");
}

// ====== ข้อมูลตัวอย่าง ======
export const SAMPLE_APPLIANCES = [
  { id: 1, name: "แอร์ 12,000 BTU", voltage: 220, hours: 8, mode: "watt", value: 1200 },
  { id: 2, name: "ตู้เย็น", voltage: 220, hours: 24, mode: "watt", value: 120 },
  { id: 3, name: "เครื่องทำน้ำอุ่น", voltage: 220, hours: 1, mode: "watt", value: 3500 },
  { id: 4, name: "ทีวี LED 43 นิ้ว", voltage: 220, hours: 5, mode: "watt", value: 80 },
  { id: 5, name: "พัดลมตั้งพื้น", voltage: 220, hours: 10, mode: "amp", value: 0.3 },
  { id: 6, name: "หลอดไฟ LED (รวม)", voltage: 220, hours: 6, mode: "watt", value: 60 },
  { id: 7, name: "ไมโครเวฟ", voltage: 220, hours: 0.5, mode: "watt", value: 1000 },
];

export const DEFAULT_RATE = 4.5; // บาท/หน่วย (โดยประมาณ)
