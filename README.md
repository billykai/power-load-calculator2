# ⚡ ระบบคำนวณโหลดไฟฟ้าในบ้าน (Electrical Load Calculator)

เว็บแอป Next.js สำหรับคำนวณกำลังไฟ พลังงาน และค่าไฟต่อเดือนของเครื่องใช้ไฟฟ้าในบ้าน
เหมาะเป็นสื่อการเรียนรู้ด้านวิศวกรรมไฟฟ้า — กรอกข้อมูลแล้วแสดงผลทันที

## ฟีเจอร์
- กรอกชื่อเครื่อง, แรงดัน (V), ชั่วโมงต่อวัน และเลือกป้อนค่าเป็น **วัตต์ (W)** หรือ **แอมป์ (A)**
- แสดงผลทันที: **P** (กำลังไฟ), **I** (กระแส), **R** (ความต้านทาน), พลังงาน (kWh/เดือน), ค่าไฟ (บาท/เดือน)
- ปุ่มเพิ่มเข้าลิสต์ + การ์ดสรุป 4 อัน (จำนวนเครื่อง / กำลังไฟรวม / พลังงานรวม / ค่าไฟรวม)
- กราฟแท่งพลังงานแต่ละเครื่อง เรียงมาก → น้อย
- ตารางรายการ ค้นหาได้ ลบได้ มีแถวรวมล่างสุด
- ตั้งเรทค่าไฟเองได้ที่หัวเว็บ + มีสูตรกำกับ
- ตรวจสอบ input: กันหารศูนย์, ค่าต้อง > 0, เตือนเมื่อไม่กรอกชื่อ
- ธีมวิศวะ (blueprint) + responsive เล่นบนมือถือได้

## สูตรที่ใช้
| ค่า | สูตร | หน่วย |
|-----|------|-------|
| กำลังไฟ | `P = V × I` | วัตต์ (W) |
| กระแส | `I = P / V` | แอมป์ (A) |
| ความต้านทาน | `R = V / I` | โอห์ม (Ω) |
| พลังงาน | `E = P × ชั่วโมง × 30 ÷ 1000` | kWh/เดือน |
| ค่าไฟ | `฿ = E × เรทค่าไฟ` | บาท/เดือน |

## รันในเครื่อง
```bash
npm install
npm run dev
```
เปิด http://localhost:3000

สร้าง production build:
```bash
npm run build
npm run start
```

## เทคโนโลยี
- Next.js 14 (App Router)
- React 18
- Tailwind CSS 3

---

## 🚀 วิธี Push ขึ้น GitHub แล้ว Import เข้า Vercel

### ขั้นที่ 1 — สร้าง repo บน GitHub
1. ไปที่ https://github.com/new
2. ตั้งชื่อ repo เช่น `power-load-calculator`
3. เลือก **Public** หรือ **Private** ก็ได้ — **ไม่ต้อง** ติ๊ก "Add a README" (เรามีไฟล์อยู่แล้ว)
4. กด **Create repository** แล้วคัดลอก URL ของ repo (เช่น `https://github.com/USERNAME/power-load-calculator.git`)

### ขั้นที่ 2 — push โค้ดขึ้น GitHub
เปิด Terminal ที่โฟลเดอร์โปรเจกต์ (`D:\Power`) แล้วรันทีละคำสั่ง
(เปลี่ยน `USERNAME` และชื่อ repo ให้ตรงกับของคุณ):

```powershell
git init
```
```powershell
git add .
```
```powershell
git commit -m "feat: ระบบคำนวณโหลดไฟฟ้าในบ้าน"
```
```powershell
git branch -M main
```
```powershell
git remote add origin https://github.com/USERNAME/power-load-calculator.git
```
```powershell
git push -u origin main
```

> ถ้ายังไม่เคยตั้งค่า git ให้รันก่อน:
> ```powershell
> git config --global user.name "ชื่อคุณ"
> ```
> ```powershell
> git config --global user.email "อีเมลคุณ"
> ```

### ขั้นที่ 3 — Import เข้า Vercel
1. ไปที่ https://vercel.com แล้ว **Log in with GitHub**
2. กด **Add New...** → **Project**
3. เลือก repo `power-load-calculator` จากรายการ แล้วกด **Import**
4. Vercel จะตรวจเจอว่าเป็น **Next.js** อัตโนมัติ — ปล่อยค่าทุกอย่างเป็นค่าเริ่มต้น
   - Framework Preset: **Next.js**
   - Build Command: `next build` (อัตโนมัติ)
   - ไม่ต้องตั้ง Environment Variables ใด ๆ
5. กด **Deploy** แล้วรอสักครู่
6. เสร็จแล้วจะได้ URL เช่น `https://power-load-calculator.vercel.app` 🎉

### อัปเดตเว็บในอนาคต
แก้โค้ดแล้ว push ขึ้น `main` — Vercel จะ deploy ให้อัตโนมัติ:
```powershell
git add .
```
```powershell
git commit -m "อัปเดตเว็บ"
```
```powershell
git push
```
