import { useMemo } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Upload, ArrowRight, BookOpen, Sprout } from 'lucide-react';
import type { AppPage, DetectionRecord } from '../types/plant';
import { HERO_IMAGE_URL } from '../data/samples';
import { formatReportDate } from '../utils/storage';
import { BotanicalImage } from './BotanicalVisual';
import { StatusIndicator } from './StatusIndicator';

interface DashboardPageProps {
  records: DetectionRecord[];
  onNavigate: (page: AppPage) => void;
  onSelectRecord: (record: DetectionRecord) => void;
}

const STATUS_COLORS = {
  Healthy: '#16a34a',
  Diseased: '#dc2626',
  Uncertain: '#d97706',
};

export function DashboardPage({ records, onNavigate, onSelectRecord }: DashboardPageProps) {
  const stats = useMemo(() => {
    const total = records.length;
    const healthy = records.filter((r) => r.analysis.health_status === 'Healthy').length;
    const diseased = records.filter((r) => r.analysis.health_status === 'Diseased').length;
    const uncertain = records.filter((r) => r.analysis.health_status === 'Uncertain').length;
    const liveScans = records.filter((r) => !r.isSample).length;
    const demoCount = records.filter((r) => r.isSample).length;
    return { total, healthy, diseased, uncertain, liveScans, demoCount };
  }, [records]);

  const pieData = useMemo(
    () =>
      [
        { name: 'Healthy', value: stats.healthy, color: STATUS_COLORS.Healthy },
        { name: 'Diseased', value: stats.diseased, color: STATUS_COLORS.Diseased },
        { name: 'Uncertain', value: stats.uncertain, color: STATUS_COLORS.Uncertain },
      ].filter((item) => item.value > 0),
    [stats]
  );

  const plantBreakdown = useMemo(() => {
    const counts = new Map<string, { plant: string; healthy: number; diseased: number; uncertain: number }>();
    for (const r of records) {
      const shortName = r.analysis.plant_name.split('(')[0].split('/')[0].trim() || 'Unknown';
      const key = shortName.length > 14 ? `${shortName.slice(0, 12)}…` : shortName;
      const existing = counts.get(key) ?? { plant: key, healthy: 0, diseased: 0, uncertain: 0 };
      if (r.analysis.health_status === 'Healthy') existing.healthy += 1;
      else if (r.analysis.health_status === 'Diseased') existing.diseased += 1;
      else existing.uncertain += 1;
      counts.set(key, existing);
    }
    return Array.from(counts.values()).slice(0, 6);
  }, [records]);

  const recentRecords = records.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Editorial Greenhouse Welcome Hero */}
      <section className="relative rounded-2xl overflow-hidden border border-[#e2e7e1] bg-[#18201b]">
        <BotanicalImage
          src={HERO_IMAGE_URL}
          alt="Researchers inspecting healthy crop leaves inside a sunlit greenhouse"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-90"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0e1c14]/90 via-[#0e1c14]/70 to-[#0e1c14]/30"
          aria-hidden="true"
        />
        <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#cde7d6] mb-3">
            Agricultural Vision Screening · Gemini Vision Analysis
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.12]">
            Identify plant leaf diseases before they spread across your crop
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#e6efe9] max-w-xl">
            Upload or capture a leaf photograph to receive structured symptom findings, possible causes,
            practical treatment steps, and prevention guidance.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('detect')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#155737] transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-4 h-4" strokeWidth={2} />
              Upload Leaf Image
            </button>
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/15 text-white text-sm font-medium hover:bg-white/25 transition-colors backdrop-blur-sm whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" strokeWidth={2} />
              Browse Disease Library
            </button>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Summary KPI Strip */}
      <section aria-label="Plant analysis summary">
        <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#e2e7e1] rounded-xl divide-y divide-x divide-[#e2e7e1] lg:divide-y-0">
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#556259]">Total Analyzed</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#18201b] tabular-nums">
              {stats.total}
            </p>
            <p className="mt-1.5 text-xs text-[#6a786e]">
              {stats.liveScans} live {stats.liveScans === 1 ? 'scan' : 'scans'} · {stats.demoCount} sample{' '}
              {stats.demoCount === 1 ? 'demo' : 'demos'}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#556259]">Healthy Plants</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#15803d] tabular-nums">
              {stats.healthy}
            </p>
            <p className="mt-1.5 text-xs text-[#6a786e]">
              {stats.total > 0 ? `${Math.round((stats.healthy / stats.total) * 100)}% of records` : 'No records yet'}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#556259]">Diseased Detected</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#b91c1c] tabular-nums">
              {stats.diseased}
            </p>
            <p className="mt-1.5 text-xs text-[#6a786e]">
              {stats.total > 0 ? `${Math.round((stats.diseased / stats.total) * 100)}% require review` : 'No records yet'}
            </p>
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-xs font-medium text-[#556259]">Uncertain / Retake</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#b45309] tabular-nums">
              {stats.uncertain}
            </p>
            <p className="mt-1.5 text-xs text-[#6a786e]">Unclear or non-leaf photos</p>
          </div>
        </div>
      </section>

      {/* Analytics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#e2e7e1] rounded-xl p-6 flex flex-col">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-display text-lg font-semibold text-[#18201b]">Health Distribution</h2>
            <span className="text-xs text-[#6a786e] tabular-nums">{stats.total} records</span>
          </div>

          {pieData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <Sprout className="w-8 h-8 text-[#9bb0a1] mb-2" strokeWidth={1.6} />
              <p className="text-sm font-medium text-[#18201b]">No data to display yet</p>
              <p className="text-xs text-[#6a786e] mt-1">Upload a leaf photo to generate statistics.</p>
            </div>
          ) : (
            <>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                    >
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: unknown, name: unknown) => [String(value), String(name)]}
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        border: '1px solid #e2e7e1',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#18201b',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 pt-4 border-t border-[#e2e7e1] grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-xs text-[#556259]">Healthy</p>
                  <p className="text-sm font-semibold text-[#15803d] tabular-nums mt-0.5">{stats.healthy}</p>
                </div>
                <div>
                  <p className="text-xs text-[#556259]">Diseased</p>
                  <p className="text-sm font-semibold text-[#b91c1c] tabular-nums mt-0.5">{stats.diseased}</p>
                </div>
                <div>
                  <p className="text-xs text-[#556259]">Uncertain</p>
                  <p className="text-sm font-semibold text-[#b45309] tabular-nums mt-0.5">{stats.uncertain}</p>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-[#e2e7e1] rounded-xl p-6 flex flex-col">
          <div className="flex items-baseline justify-between gap-4 mb-4">
            <h2 className="font-display text-lg font-semibold text-[#18201b]">Status by Plant Type</h2>
            <span className="text-xs text-[#6a786e]">Grouped count</span>
          </div>

          {plantBreakdown.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <p className="text-sm font-medium text-[#18201b]">No crop records available</p>
              <p className="text-xs text-[#6a786e] mt-1">Counts will update automatically after each scan.</p>
            </div>
          ) : (
            <div className="h-[268px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plantBreakdown} margin={{ top: 8, right: 8, left: -18, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0ec" vertical={false} />
                  <XAxis
                    dataKey="plant"
                    tick={{ fill: '#556259', fontSize: 12 }}
                    axisLine={{ stroke: '#e2e7e1' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: '#556259', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e7e1',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#18201b',
                    }}
                  />
                  <Bar dataKey="healthy" name="Healthy" stackId="a" fill="#16a34a" radius={[0, 0, 0, 0]} maxBarSize={42} />
                  <Bar dataKey="diseased" name="Diseased" stackId="a" fill="#dc2626" radius={[0, 0, 0, 0]} maxBarSize={42} />
                  <Bar dataKey="uncertain" name="Uncertain" stackId="a" fill="#d97706" radius={[4, 4, 0, 0]} maxBarSize={42} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Recent Detection History */}
      <section className="bg-white border border-[#e2e7e1] rounded-xl overflow-hidden">
        <div className="px-6 py-4 flex items-center justify-between gap-4 border-b border-[#e2e7e1]">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#18201b]">Recent Detection History</h2>
            <p className="text-xs text-[#6a786e] mt-0.5">
              Includes preloaded sample demonstrations labeled clearly until replaced or cleared.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1b6b45] hover:text-[#145335] transition-colors whitespace-nowrap shrink-0"
          >
            View All
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>

        {recentRecords.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#18201b]">No recent analyses yet</p>
            <p className="text-xs text-[#6a786e] mt-1 mb-4">
              Upload your first plant leaf photograph to see it appear here.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('detect')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335] transition-colors"
            >
              <Upload className="w-4 h-4" />
              Analyze a Leaf
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#e2e7e1]">
            {recentRecords.map((record) => (
              <button
                key={record.id}
                type="button"
                onClick={() => onSelectRecord(record)}
                className="w-full px-6 py-3.5 flex items-center gap-4 text-left hover:bg-[#f7f8f6] transition-colors"
              >
                <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#e2e7e1] bg-[#f4f6f4]">
                  <BotanicalImage
                    src={record.imageUrl}
                    alt={record.analysis.plant_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#18201b] truncate">
                    {record.analysis.disease_name === 'None detected'
                      ? `${record.analysis.plant_name.split('(')[0].trim()} — No disease detected`
                      : record.analysis.disease_name}
                  </p>
                  <p className="text-xs text-[#556259] mt-0.5 truncate">
                    {record.analysis.plant_name.split('(')[0].trim()}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {formatReportDate(record.createdAt)}
                    {record.isSample && (
                      <>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="text-[#92400e] font-medium">Sample demonstration</span>
                      </>
                    )}
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-4">
                  <StatusIndicator status={record.analysis.health_status} compact />
                  <ArrowRight className="w-4 h-4 text-[#8c9990] hidden sm:block" strokeWidth={1.75} />
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
