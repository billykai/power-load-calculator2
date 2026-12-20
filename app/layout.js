import "./globals.css";

export const metadata = {
  title: "ระบบคำนวณโหลดไฟฟ้าในบ้าน",
  description:
    "คำนวณกำลังไฟ (P), กระแส (I), ความต้านทาน (R), พลังงาน kWh/เดือน และค่าไฟ บาท/เดือน ของเครื่องใช้ไฟฟ้าในบ้าน",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1220",
};

export default function RootLayout({ children }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
