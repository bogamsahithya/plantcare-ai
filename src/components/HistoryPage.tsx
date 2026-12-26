import { useMemo, useState } from 'react';
import { Search, Trash2, Eye, Upload, RotateCcw, X } from 'lucide-react';
import type { AppPage, DetectionRecord, HealthStatus } from '../types/plant';
import { formatReportDate } from '../utils/storage';
import { BotanicalImage } from './BotanicalVisual';
import { StatusIndicator } from './StatusIndicator';

interface HistoryPageProps {
  records: DetectionRecord[];
  onSelectRecord: (record: DetectionRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onRestoreSamples: () => void;
  onNavigate: (page: AppPage) => void;
}

type StatusFilter = 'All' | HealthStatus;
type SourceFilter = 'All' | 'Scans' | 'Samples';

export function HistoryPage({
  records,
  onSelectRecord,
  onDeleteRecord,
  onClearAll,
  onRestoreSamples,
  onNavigate,
}: HistoryPageProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('All');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((r) => {
      if (statusFilter !== 'All' && r.analysis.health_status !== statusFilter) return false;
      if (sourceFilter === 'Scans' && r.isSample) return false;
      if (sourceFilter === 'Samples' && !r.isSample) return false;
      if (!q) return true;
      return (
        r.analysis.plant_name.toLowerCase().includes(q) ||
        r.analysis.disease_name.toLowerCase().includes(q) ||
        (r.fileName || '').toLowerCase().includes(q)
      );
    });
  }, [records, query, statusFilter, sourceFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#18201b]">
            Detection History
          </h1>
          <p className="mt-1.5 text-sm text-[#556259]">
            Review, filter, and manage saved leaf analyses stored locally in this browser.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {records.length === 0 ? (
            <button
              type="button"
              onClick={onRestoreSamples}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#d2dbd3] bg-white text-sm font-medium text-[#18201b] hover:bg-[#f2f5f2] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Restore Samples
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#fecaca] bg-white text-sm font-medium text-[#b91c1c] hover:bg-[#fef2f2] transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.8} />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative w-full lg:max-w-sm">
          <Search
            className="w-4 h-4 text-[#6a786e] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plant or disease..."
            aria-label="Search detection history"
            className="w-full pl-10 pr-9 py-2.5 rounded-lg bg-white border border-[#d8e0d8] text-sm text-[#18201b] placeholder:text-[#7c8a80] focus:border-[#1b6b45] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6a786e] hover:text-[#18201b]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#edf1ed] rounded-lg">
            {(['All', 'Healthy', 'Diseased', 'Uncertain'] as StatusFilter[]).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === status
                    ? 'bg-white text-[#18201b] shadow-sm'
                    : 'text-[#556259] hover:text-[#18201b]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#edf1ed] rounded-lg">
            {(['All', 'Scans', 'Samples'] as SourceFilter[]).map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  sourceFilter === src
                    ? 'bg-white text-[#18201b] shadow-sm'
                    : 'text-[#556259] hover:text-[#18201b]'
                }`}
              >
                {src === 'All' ? 'All Sources' : src === 'Scans' ? 'My Scans' : 'Demos'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white border border-[#e2e7e1] rounded-xl overflow-hidden">
        {records.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-display text-lg font-semibold text-[#18201b]">
              Your detection history is empty
            </p>
            <p className="text-sm text-[#556259] mt-1.5 mb-6 max-w-md mx-auto">
              Upload a plant leaf photo to run an analysis, or restore the 4 sample demonstration
              reports to explore the layout.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('detect')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335]"
              >
                <Upload className="w-4 h-4" />
                Analyze a Leaf
              </button>
              <button
                type="button"
                onClick={onRestoreSamples}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#d2dbd3] text-sm font-medium text-[#18201b] hover:bg-[#f2f5f2]"
              >
                <RotateCcw className="w-4 h-4" />
                Load Sample Demos
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-[#18201b]">No records match those filters</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStatusFilter('All');
                setSourceFilter('All');
              }}
              className="mt-3 text-sm font-medium text-[#1b6b45] hover:text-[#145335]"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-[#e2e7e1] bg-[#f9faf8] text-xs font-medium text-[#556259]">
                  <th className="py-3 pl-5 pr-3">Specimen</th>
                  <th className="py-3 px-3">Detected Condition</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Estimate</th>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e7e1] text-sm">
                {filtered.map((record) => (
                  <tr key={record.id} className="hover:bg-[#f7f8f6] transition-colors">
                    <td className="py-3 pl-5 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-[#e2e7e1] bg-[#f4f6f4]">
                          <BotanicalImage
                            src={record.imageUrl}
                            alt={record.analysis.plant_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#18201b] truncate max-w-[180px]">
                            {record.analysis.plant_name.split('(')[0].trim()}
                          </p>
                          <p className="text-xs text-[#6a786e]">
                            {record.isSample ? 'Sample demo' : 'Live scan'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <p className="text-[#18201b] font-medium truncate max-w-[230px]">
                        {record.analysis.disease_name === 'None detected'
                          ? 'No disease detected'
                          : record.analysis.disease_name}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <StatusIndicator status={record.analysis.health_status} compact />
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-xs text-[#3d4a41] tabular-nums">
                      {record.isSample || record.analysis.confidence === null
                        ? '—'
                        : `${record.analysis.confidence}%`}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#556259] tabular-nums whitespace-nowrap">
                      {formatReportDate(record.createdAt)}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onSelectRecord(record)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#1b6b45] hover:bg-[#ecf4ef] transition-colors"
                          aria-label={`View report for ${record.analysis.plant_name}`}
                        >
                          <Eye className="w-3.5 h-3.5" strokeWidth={2} />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRecord(record.id)}
                          className="p-1.5 rounded-md text-[#6a786e] hover:text-[#b91c1c] hover:bg-[#fef2f2] transition-colors"
                          aria-label={`Delete report for ${record.analysis.plant_name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirm Clear All Modal */}
      {confirmClearOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Clear detection history"
        >
          <div className="bg-white rounded-2xl border border-[#e2e7e1] max-w-md w-full p-6">
            <h2 className="font-display text-lg font-semibold text-[#18201b]">
              Clear all detection history?
            </h2>
            <p className="text-sm text-[#556259] mt-2 leading-relaxed">
              This will remove all {records.length} saved scans and sample demonstrations from your
              browser storage. You can restore the sample demonstrations anytime.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#d2dbd3] text-sm font-medium text-[#3d4a41] hover:bg-[#f2f5f2]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClearOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-[#dc2626] text-white text-sm font-medium hover:bg-[#b91c1c]"
              >
                Clear History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
