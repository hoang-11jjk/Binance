import { useEffect, useRef, useState } from "react";
import {
	Area,
	AreaChart,
	CartesianGrid,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
	Line,
} from "recharts";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { getReportMoneySeries, type RangeKey, type ReportPoint } from "../../services/DashboardService";

const formatCurrency = (n: number) =>
	n.toLocaleString('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 });

const formatCompactVi = (n: number) =>
	new Intl.NumberFormat('vi-VN', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

const monthsShort = [
	"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"
];

// When using real API data, we fetch the series per range from the DashboardService

function formatTick(dateISO: string, range: RangeKey) {
	const d = new Date(dateISO);
	if (range === "12M" || range === "6M") return monthsShort[d.getMonth()];
	return `${d.getDate()}`;
}

function getTickCount(range: RangeKey) {
	switch (range) {
		case "12M": return 6;
		case "6M": return 6;
		case "30D": return 6;
		case "7D": return 7;
		default: return 6;
	}
}

export default function ReportMoneyChart() {
	const [range, setRange] = useState<RangeKey>("12M");
	const containerRef = useRef<HTMLDivElement | null>(null);
	const [data, setData] = useState<ReportPoint[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let alive = true;
		(async () => {
			try {
				setLoading(true);
				setError(null);
				const series = await getReportMoneySeries(range);
				if (alive) setData(series);
			} catch (e) {
				if (alive) setError(e instanceof Error ? e.message : 'Failed to load chart');
			} finally {
				if (alive) setLoading(false);
			}
		})();
		return () => { alive = false; };
	}, [range]);

	const exportPDF = async () => {
		if (!containerRef.current) return;
		const canvas = await html2canvas(containerRef.current, {
			backgroundColor: "#ffffff",
			scale: window.devicePixelRatio || 2,
		});
		const img = canvas.toDataURL("image/png");
		const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
		const pageWidth = pdf.internal.pageSize.getWidth();
		const pageHeight = pdf.internal.pageSize.getHeight();
		const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
		const w = canvas.width * ratio;
		const h = canvas.height * ratio;
		pdf.addImage(img, "PNG", (pageWidth - w) / 2, (pageHeight - h) / 2, w, h);
		pdf.save("report-money.pdf");
	};

	const TABS: { key: RangeKey; label: string }[] = [
		{ key: "12M", label: "12 Months" },
		{ key: "6M", label: "6 Months" },
		{ key: "30D", label: "30 Days" },
		{ key: "7D", label: "7 Days" },
	];

	return (
    <div className="absolute left-[100px] top-[191px] w-[967px] h-[473px]">
      <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-sm h-full flex flex-col">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Overview
            </div>
            <h2 className="text-xl md:text-2xl font-semibold tracking-tight text-foreground">
              Monitoring budget
            </h2>
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-muted p-1">
            {TABS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setRange(key)}
                aria-selected={range === key}
                className={[
                  "min-w-24 rounded-lg px-3 py-1.5 text-sm font-medium transition",
                  range === key
                    ? "bg-card shadow-sm text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                {label}
              </button>
            ))}

            <div className="ml-2 h-6 w-px bg-border" />
            <button
              onClick={exportPDF}
              className="ml-2 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm text-foreground/80 hover:bg-muted"
              title="Export to PDF"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <path d="M12 3v12m0 0l-3.5-3.5M12 15l3.5-3.5" />
                <path d="M4 15v3a3 3 0 003 3h10a3 3 0 003-3v-3" />
              </svg>
              Export PDF
            </button>
          </div>
        </div>

        <div ref={containerRef} className="flex-1 min-h-0 w-full">
          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-gray-500">
              Loading chart…
            </div>
          ) : error ? (
            <div className="flex h-full items-center justify-center text-sm text-red-600">
              {error}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ left: 8, right: 8, top: 20, bottom: 8 }}
              >
                <defs>
                  <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#4F46E5" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="date"
                  tickMargin={10}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  minTickGap={32}
                  interval="preserveStartEnd"
                  tickCount={getTickCount(range)}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                  tickFormatter={(v) => formatTick(v, range)}
                />
                <YAxis
                  width={64}
                  tickLine={false}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tick={{ fontSize: 12, fill: "#64748B" }}
                  tickFormatter={(n) =>
                    typeof n === "number"
                      ? `${formatCompactVi(n)} ₫`
                      : String(n)
                  }
                />

                <Tooltip
                  cursor={{ stroke: "#E2E8F0" }}
                  wrapperStyle={{ outline: "none" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as ReportPoint;
                    const d = new Date(p.date);
                    const label =
                      range === "12M" || range === "6M"
                        ? `${monthsShort[d.getMonth()]} ${d.getFullYear()}`
                        : `${d.getDate()} ${
                            monthsShort[d.getMonth()]
                          } ${d.getFullYear()}`;
                    return (
                      <div className="rounded-xl border border-border bg-card/95 px-3 py-2 text-sm shadow-lg backdrop-blur">
                        <div className="text-muted-foreground">{label}</div>
                        <div className="font-semibold text-foreground">
                          {formatCurrency(p.value)}
                        </div>
                      </div>
                    );
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="value2"
                  stroke="#94A3B8"
                  strokeWidth={1}
                  dot={false}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  fill="url(#areaFill)"
                  dot={false}
                  activeDot={{ r: 5, fill: "#4F46E5" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
