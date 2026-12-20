"use client";

import { useMemo, useState } from "react";
import {
  computeAppliance,
  validateInput,
  fmt,
  fmtInt,
  SAMPLE_APPLIANCES,
  DEFAULT_RATE,
  DAYS_PER_MONTH,
} from "@/lib/calc";

const EMPTY_FORM = { name: "", voltage: "220", hours: "", mode: "watt", value: "" };

export default function Home() {
  const [rate, setRate] = useState(String(DEFAULT_RATE));
  const [appliances, setAppliances] = useState(SAMPLE_APPLIANCES);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState(false);
  const [query, setQuery] = useState("");

  const rateNum = Number(rate) > 0 ? Number(rate) : 0;

  // ---- ผลลัพธ์สดของฟอร์มที่กำลังกรอก ----
  const livePreview = useMemo(() => {
    const v = Number(form.voltage);
    const hours = Number(form.hours);
    const value = Number(form.value);
    const hasNumbers = v > 0 && hours > 0 && value > 0;
    if (!hasNumbers) return null;
    return computeAppliance(
      { voltage: v, hours, mode: form.mode, value },
      rateNum
    );
  }, [form, rateNum]);

  // ---- คำนวณทุกเครื่องในลิสต์ + ค้นหา ----
  const rows = useMemo(() => {
    return appliances.map((a) => ({
      ...a,
      result: computeAppliance(a, rateNum),
    }));
  }, [appliances, rateNum]);

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.name.toLowerCase().includes(q));
  }, [rows, query]);

  // ---- สรุปรวม (ของลิสต์ทั้งหมด ไม่ขึ้นกับการค้นหา) ----
  const totals = useMemo(() => {
    return rows.reduce(
      (acc, r) => {
        acc.count += 1;
        acc.p += r.result.p;
        acc.energy += r.result.energy;
        acc.cost += r.result.cost;
        return acc;
      },
      { count: 0, p: 0, energy: 0, cost: 0 }
    );
  }, [rows]);

  // ---- ข้อมูลกราฟ: พลังงานแต่ละเครื่อง เรียงมาก -> น้อย ----
  const chartData = useMemo(() => {
    const sorted = [...rows].sort((a, b) => b.result.energy - a.result.energy);
    const max = sorted.length ? sorted[0].result.energy : 0;
    return { sorted, max };
  }, [rows]);

  // ---- จัดการฟอร์ม ----
  function updateField(key, val) {
    const next = { ...form, [key]: val };
    setForm(next);
    if (touched) setErrors(validateInput(next).errors);
  }

  function handleAdd() {
    setTouched(true);
    const check = validateInput(form);
    setErrors(check.errors);
    if (!check.ok) return;

    const newItem = {
      id: Date.now(),
      name: form.name.trim(),
      voltage: Number(form.voltage),
      hours: Number(form.hours),
      mode: form.mode,
      value: Number(form.value),
    };
    setAppliances((prev) => [...prev, newItem]);
    setForm({ ...EMPTY_FORM, voltage: form.voltage, mode: form.mode });
    setErrors({});
    setTouched(false);
  }

  function handleDelete(id) {
    setAppliances((prev) => prev.filter((a) => a.id !== id));
  }

  function loadSample() {
    setAppliances(SAMPLE_APPLIANCES);
  }
  function clearAll() {
    setAppliances([]);
  }

  const valueLabel = form.mode === "amp" ? "กระแส (A)" : "กำลังไฟ (W)";
  const valuePlaceholder = form.mode === "amp" ? "เช่น 5.5" : "เช่น 1200";

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      {/* ===== HEADER ===== */}
      <header className="mb-6 rounded-xl border border-sky-500/30 bg-blueprint-panel/80 p-5 shadow-glow backdrop-blur-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sky-400">
              <BoltIcon />
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-sky-400/80">
                Electrical Load Calculator
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-bold text-slate-50 sm:text-3xl">
              ระบบคำนวณโหลดไฟฟ้าในบ้าน
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              กรอกเครื่องใช้ไฟฟ้า แล้วคำนวณกำลังไฟ พลังงาน และค่าไฟต่อเดือนอัตโนมัติ
            </p>
          </div>

          {/* ตั้งเรทค่าไฟ */}
          <div className="shrink-0 rounded-lg border border-sky-500/30 bg-blueprint-bg/60 p-4">
            <label className="block font-mono text-xs uppercase tracking-wider text-sky-400/80">
              เรทค่าไฟ (บาท/หน่วย)
            </label>
            <div className="mt-2 flex items-center gap-2">
              <input
                type="number"
                min="0"
                step="0.01"
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                className="w-28 rounded-md border border-sky-500/40 bg-slate-900/80 px-3 py-2 text-right font-mono text-lg text-sky-300 outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400"
              />
              <span className="text-sm text-slate-400">฿/kWh</span>
            </div>
          </div>
        </div>

        {/* แผ่นสูตร (สื่อการเรียน) */}
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <FormulaChip title="กำลังไฟ" expr="P = V × I" unit="วัตต์ (W)" />
          <FormulaChip title="กระแส" expr="I = P / V" unit="แอมป์ (A)" />
          <FormulaChip title="ความต้านทาน" expr="R = V / I" unit="โอห์ม (Ω)" />
          <FormulaChip title="พลังงาน" expr="E = P × ชม. × 30 ÷ 1000" unit="kWh/เดือน" />
          <FormulaChip title="ค่าไฟ" expr="฿ = E × เรท" unit="บาท/เดือน" />
        </div>
      </header>

      {/* ===== การ์ดสรุป 4 อัน ===== */}
      <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="จำนวนเครื่อง"
          value={fmtInt(totals.count)}
          unit="เครื่อง"
          accent="text-slate-100"
          icon={<ListIcon />}
        />
        <SummaryCard
          label="กำลังไฟรวม"
          value={fmt(totals.p, 0)}
          unit="วัตต์ (W)"
          accent="text-amber-300"
          icon={<BoltIcon />}
        />
        <SummaryCard
          label="พลังงานรวม"
          value={fmt(totals.energy, 1)}
          unit="kWh/เดือน"
          accent="text-emerald-300"
          icon={<GaugeIcon />}
        />
        <SummaryCard
          label="ค่าไฟรวม"
          value={fmt(totals.cost, 0)}
          unit="บาท/เดือน"
          accent="text-sky-300"
          icon={<CoinIcon />}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* ===== ฟอร์มกรอก + ผลลัพธ์สด ===== */}
        <section className="lg:col-span-2">
          <div className="rounded-xl border border-slate-700/60 bg-blueprint-panel/80 p-5 backdrop-blur-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
              <PlusIcon /> เพิ่มเครื่องใช้ไฟฟ้า
            </h2>

            {/* ชื่อ */}
            <Field label="ชื่อเครื่องใช้ไฟฟ้า" error={errors.name}>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="เช่น แอร์ห้องนอน"
                className={inputClass(errors.name)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              {/* แรงดัน */}
              <Field label="แรงดัน (V)" error={errors.voltage}>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.voltage}
                  onChange={(e) => updateField("voltage", e.target.value)}
                  placeholder="เช่น 220"
                  className={inputClass(errors.voltage)}
                />
              </Field>

              {/* ชั่วโมง/วัน */}
              <Field label="ชั่วโมงต่อวัน" error={errors.hours}>
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.5"
                  value={form.hours}
                  onChange={(e) => updateField("hours", e.target.value)}
                  placeholder="0 - 24"
                  className={inputClass(errors.hours)}
                />
              </Field>
            </div>

            {/* เลือกหน่วยป้อน */}
            <div className="mt-3">
              <span className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-slate-400">
                ป้อนค่าเป็น
              </span>
              <div className="inline-flex rounded-lg border border-slate-700 bg-slate-900/60 p-1">
                {[
                  { k: "watt", t: "วัตต์ (W)" },
                  { k: "amp", t: "แอมป์ (A)" },
                ].map((opt) => (
                  <button
                    key={opt.k}
                    type="button"
                    onClick={() => updateField("mode", opt.k)}
                    className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                      form.mode === opt.k
                        ? "bg-sky-500 text-slate-900"
                        : "text-slate-300 hover:text-sky-300"
                    }`}
                  >
                    {opt.t}
                  </button>
                ))}
              </div>
            </div>

            {/* ค่า (W หรือ A) */}
            <div className="mt-3">
              <Field label={valueLabel} error={errors.value}>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={form.value}
                  onChange={(e) => updateField("value", e.target.value)}
                  placeholder={valuePlaceholder}
                  className={inputClass(errors.value)}
                />
              </Field>
            </div>

            {/* ผลลัพธ์สด */}
            <div className="mt-4 rounded-lg border border-sky-500/20 bg-blueprint-bg/60 p-4">
              <div className="mb-2 flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sky-400/80">
                <GaugeIcon /> ผลลัพธ์ (แสดงทันที)
              </div>
              {livePreview ? (
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
                  <Metric label="P (กำลังไฟ)" value={fmt(livePreview.p, 1)} unit="W" />
                  <Metric label="I (กระแส)" value={fmt(livePreview.i, 2)} unit="A" />
                  <Metric label="R (ความต้านทาน)" value={fmt(livePreview.r, 1)} unit="Ω" />
                  <Metric label="พลังงาน" value={fmt(livePreview.energy, 2)} unit="kWh/ด." />
                  <Metric
                    label="ค่าไฟ"
                    value={fmt(livePreview.cost, 2)}
                    unit="฿/ด."
                    highlight
                  />
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  กรอกแรงดัน ชั่วโมง และค่า {form.mode === "amp" ? "แอมป์" : "วัตต์"} (ทุกค่า &gt; 0) เพื่อดูผลลัพธ์
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 font-semibold text-slate-900 transition hover:bg-sky-400 active:scale-[0.99]"
            >
              <PlusIcon /> เพิ่มเข้าลิสต์
            </button>
          </div>
        </section>

        {/* ===== กราฟ + ตาราง ===== */}
        <section className="space-y-6 lg:col-span-3">
          {/* กราฟแท่ง */}
          <div className="rounded-xl border border-slate-700/60 bg-blueprint-panel/80 p-5 backdrop-blur-sm">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-100">
              <ChartIcon /> พลังงานแต่ละเครื่อง (kWh/เดือน)
            </h2>
            {chartData.sorted.length === 0 ? (
              <EmptyHint text="ยังไม่มีข้อมูล — เพิ่มเครื่องใช้ไฟฟ้าทางซ้าย" />
            ) : (
              <div className="space-y-2.5">
                {chartData.sorted.map((r) => {
                  const pct = chartData.max > 0 ? (r.result.energy / chartData.max) * 100 : 0;
                  return (
                    <div key={r.id} className="group">
                      <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                        <span className="truncate text-slate-300">{r.name}</span>
                        <span className="shrink-0 font-mono text-emerald-300">
                          {fmt(r.result.energy, 1)}
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-500"
                          style={{ width: `${Math.max(pct, 2)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ตารางรายการ */}
          <div className="rounded-xl border border-slate-700/60 bg-blueprint-panel/80 p-5 backdrop-blur-sm">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-100">
                <ListIcon /> รายการเครื่องใช้ไฟฟ้า
              </h2>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    <SearchIcon />
                  </span>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="ค้นหาชื่อ..."
                    className="w-40 rounded-md border border-slate-700 bg-slate-900/80 py-1.5 pl-9 pr-3 text-sm text-slate-200 outline-none focus:border-sky-400 sm:w-48"
                  />
                </div>
              </div>
            </div>

            <div className="-mx-5 overflow-x-auto px-5">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-700 text-left font-mono text-xs uppercase tracking-wider text-slate-400">
                    <th className="py-2 pr-3">เครื่องใช้ไฟฟ้า</th>
                    <th className="px-2 py-2 text-right">V</th>
                    <th className="px-2 py-2 text-right">ชม./วัน</th>
                    <th className="px-2 py-2 text-right">P (W)</th>
                    <th className="px-2 py-2 text-right">I (A)</th>
                    <th className="px-2 py-2 text-right">R (Ω)</th>
                    <th className="px-2 py-2 text-right">kWh/ด.</th>
                    <th className="px-2 py-2 text-right">฿/ด.</th>
                    <th className="py-2 pl-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-500">
                        {rows.length === 0 ? "ยังไม่มีรายการ" : "ไม่พบรายการที่ค้นหา"}
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((r) => (
                      <tr
                        key={r.id}
                        className="border-b border-slate-800 transition hover:bg-slate-800/40"
                      >
                        <td className="py-2.5 pr-3">
                          <span className="font-medium text-slate-100">{r.name}</span>
                          <span className="ml-2 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                            {r.mode === "amp" ? "A" : "W"}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono text-slate-300">{fmtInt(r.voltage)}</td>
                        <td className="px-2 py-2.5 text-right font-mono text-slate-300">{fmt(r.hours, 1)}</td>
                        <td className="px-2 py-2.5 text-right font-mono text-amber-300">{fmt(r.result.p, 0)}</td>
                        <td className="px-2 py-2.5 text-right font-mono text-slate-300">{fmt(r.result.i, 2)}</td>
                        <td className="px-2 py-2.5 text-right font-mono text-slate-300">{fmt(r.result.r, 0)}</td>
                        <td className="px-2 py-2.5 text-right font-mono text-emerald-300">{fmt(r.result.energy, 1)}</td>
                        <td className="px-2 py-2.5 text-right font-mono text-sky-300">{fmt(r.result.cost, 1)}</td>
                        <td className="py-2.5 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(r.id)}
                            aria-label={`ลบ ${r.name}`}
                            className="rounded p-1.5 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                          >
                            <TrashIcon />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {rows.length > 0 && (
                  <tfoot>
                    <tr className="border-t-2 border-sky-500/40 font-semibold">
                      <td className="py-3 pr-3 text-slate-200">
                        รวม {query.trim() ? `(ทั้งหมด ${totals.count} เครื่อง)` : `(${totals.count} เครื่อง)`}
                      </td>
                      <td></td>
                      <td></td>
                      <td className="px-2 py-3 text-right font-mono text-amber-300">{fmt(totals.p, 0)}</td>
                      <td></td>
                      <td></td>
                      <td className="px-2 py-3 text-right font-mono text-emerald-300">{fmt(totals.energy, 1)}</td>
                      <td className="px-2 py-3 text-right font-mono text-sky-300">{fmt(totals.cost, 1)}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={loadSample}
                className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 transition hover:border-sky-500 hover:text-sky-300"
              >
                โหลดข้อมูลตัวอย่าง
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-400 transition hover:border-red-500/60 hover:text-red-400"
              >
                ล้างทั้งหมด
              </button>
              <span className="ml-auto font-mono text-xs text-slate-500">
                อ้างอิง {DAYS_PER_MONTH} วัน/เดือน · เรท {fmt(rateNum, 2)} ฿/kWh
              </span>
            </div>
          </div>
        </section>
      </div>

      <footer className="mt-10 border-t border-slate-800 pt-5 text-center font-mono text-xs text-slate-600">
        สร้างด้วย Next.js · สื่อการเรียนรู้ด้านวิศวกรรมไฟฟ้า · ค่าเป็นการประมาณการ
      </footer>
    </main>
  );
}

/* ====================== COMPONENTS ย่อย ====================== */

function inputClass(hasError) {
  return `w-full rounded-md border bg-slate-900/80 px-3 py-2 text-slate-100 outline-none transition placeholder:text-slate-600 focus:ring-1 ${
    hasError
      ? "border-red-500/70 focus:border-red-400 focus:ring-red-400"
      : "border-slate-700 focus:border-sky-400 focus:ring-sky-400"
  }`;
}

function Field({ label, error, children }) {
  return (
    <div className="mb-3">
      <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-slate-400">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
          <WarnIcon /> {error}
        </p>
      )}
    </div>
  );
}

function Metric({ label, value, unit, highlight }) {
  return (
    <div>
      <div className="text-[11px] text-slate-500">{label}</div>
      <div className={`font-mono text-base ${highlight ? "text-sky-300" : "text-slate-100"}`}>
        {value}
        <span className="ml-1 text-[11px] text-slate-500">{unit}</span>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, unit, accent, icon }) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-blueprint-panel/80 p-4 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs uppercase tracking-wider text-slate-400">{label}</span>
        <span className="text-slate-600">{icon}</span>
      </div>
      <div className={`mt-2 font-mono text-2xl font-bold sm:text-3xl ${accent}`}>{value}</div>
      <div className="mt-0.5 text-xs text-slate-500">{unit}</div>
    </div>
  );
}

function FormulaChip({ title, expr, unit }) {
  return (
    <div className="rounded-lg border border-slate-700/60 bg-blueprint-bg/40 px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{title}</div>
      <div className="font-mono text-sm text-sky-300">{expr}</div>
      <div className="text-[10px] text-slate-500">{unit}</div>
    </div>
  );
}

function EmptyHint({ text }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-700 py-8 text-center text-sm text-slate-500">
      {text}
    </div>
  );
}

/* ====================== ICONS (inline SVG) ====================== */
function BoltIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}
function GaugeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 14l4-4" />
      <path d="M3.34 19a10 10 0 1 1 17.32 0" />
    </svg>
  );
}
function CoinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v8M9.5 10.5h3.5a1.5 1.5 0 0 1 0 3H10m0 0h3" />
    </svg>
  );
}
function ListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3v18h18" />
      <rect x="7" y="10" width="3" height="7" />
      <rect x="12" y="6" width="3" height="11" />
      <rect x="17" y="13" width="3" height="4" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}
function WarnIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
    </svg>
  );
}
