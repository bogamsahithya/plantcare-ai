import { useMemo, useState } from 'react';
import { Search, X, ArrowUpRight } from 'lucide-react';
import type { DiseaseCategory, DiseaseLibraryEntry } from '../types/plant';
import { DISEASE_LIBRARY } from '../data/diseases';
import { BotanicalImage, SpecimenDiagram } from './BotanicalVisual';

const CATEGORIES: Array<'All' | DiseaseCategory> = [
  'All',
  'Tomato',
  'Potato',
  'Apple',
  'Grape',
  'Corn',
  'General',
];

export function LibraryPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | DiseaseCategory>('All');
  const [selected, setSelected] = useState<DiseaseLibraryEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DISEASE_LIBRARY.filter((entry) => {
      const matchesCategory = category === 'All' || entry.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.scientificCause.toLowerCase().includes(q) ||
        entry.affectedPlants.some((p) => p.toLowerCase().includes(q)) ||
        entry.symptoms.some((s) => s.toLowerCase().includes(q)) ||
        entry.healthType.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  const severityTone = (severity: DiseaseLibraryEntry['severity']) => {
    if (severity === 'None') return 'text-[#15803d]';
    if (severity === 'High') return 'text-[#b91c1c]';
    if (severity === 'Moderate') return 'text-[#b45309]';
    return 'text-[#556259]';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#18201b]">
          Plant Disease Library
        </h1>
        <p className="mt-1.5 text-sm text-[#556259] max-w-2xl">
          Reference guide covering 12 common crop diseases and healthy leaf baselines, complete with
          field symptoms, causes, treatment, and prevention practices.
        </p>
      </div>

      {/* Search + Category Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <Search
            className="w-4 h-4 text-[#6a786e] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={2}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search disease, crop, or symptom..."
            aria-label="Search disease library"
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

        <div className="flex items-center gap-1 p-1 bg-[#edf1ed] rounded-lg overflow-x-auto max-w-full">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white text-[#18201b] shadow-sm'
                  : 'text-[#556259] hover:text-[#18201b]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-[#6a786e] tabular-nums">
        Showing {filtered.length} of {DISEASE_LIBRARY.length} reference entries
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-[#e2e7e1] rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-[#18201b]">No matching diseases found</p>
          <p className="text-xs text-[#6a786e] mt-1 mb-4">
            Try clearing your search term or selecting a different crop category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
            }}
            className="px-4 py-2 rounded-lg border border-[#d2dbd3] text-sm font-medium text-[#18201b] hover:bg-[#f2f5f2]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSelected(entry)}
              className="group bg-white border border-[#e2e7e1] rounded-xl overflow-hidden text-left hover:border-[#b7cbbd] transition-colors flex flex-col"
            >
              <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#edf0ec] bg-[#f4f6f4]">
                {entry.imageUrl ? (
                  <BotanicalImage
                    src={entry.imageUrl}
                    alt={entry.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    fallbackTitle={entry.name}
                  />
                ) : (
                  <SpecimenDiagram
                    pattern={entry.specimenPattern}
                    label={entry.name}
                    className="w-full h-full group-hover:scale-[1.03] transition-transform duration-200"
                  />
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-xs text-[#556259]">
                  {entry.category}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  {entry.healthType}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span className={`font-medium ${severityTone(entry.severity)}`}>
                    {entry.severity === 'None' ? 'Healthy baseline' : `${entry.severity} risk`}
                  </span>
                </p>
                <div className="mt-1.5 flex items-start justify-between gap-2">
                  <h2 className="font-display text-lg font-semibold text-[#18201b] leading-snug">
                    {entry.name}
                  </h2>
                  <ArrowUpRight
                    className="w-4 h-4 text-[#8c9990] group-hover:text-[#1b6b45] shrink-0 mt-1 transition-colors"
                    strokeWidth={1.8}
                  />
                </div>
                <p className="text-xs text-[#6a786e] mt-1">{entry.scientificCause}</p>
                <p className="text-sm text-[#435248] leading-relaxed mt-3 line-clamp-2">
                  {entry.summary}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selected.name}
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl border border-[#e2e7e1] max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-6 py-4 border-b border-[#e2e7e1] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#556259]">
                  {selected.category} · {selected.healthType}
                </p>
                <h2 className="font-display text-xl font-semibold text-[#18201b] truncate">
                  {selected.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-2 rounded-lg text-[#556259] hover:bg-[#f2f5f2] shrink-0"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-[#e2e7e1] bg-[#f4f6f4]">
                {selected.imageUrl ? (
                  <BotanicalImage
                    src={selected.imageUrl}
                    alt={selected.name}
                    className="w-full h-full object-cover"
                    fallbackTitle={selected.name}
                  />
                ) : (
                  <SpecimenDiagram
                    pattern={selected.specimenPattern}
                    label={selected.name}
                    className="w-full h-full"
                  />
                )}
              </div>

              <div>
                <p className="text-sm text-[#3d4a41] leading-relaxed">{selected.summary}</p>
                <p className="text-xs text-[#556259] mt-3">
                  <strong className="font-semibold text-[#18201b]">Causal agent:</strong>{' '}
                  {selected.scientificCause}
                  <span className="mx-2" aria-hidden="true">·</span>
                  <strong className="font-semibold text-[#18201b]">Affected plants:</strong>{' '}
                  {selected.affectedPlants.join(', ')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-4 border-t border-[#e2e7e1]">
                <DetailList title="Symptoms" items={selected.symptoms} />
                <DetailList title="Causes" items={selected.causes} />
                <DetailList title="Treatment" items={selected.treatment} />
                <DetailList title="Prevention" items={selected.prevention} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-display text-base font-semibold text-[#18201b] mb-2.5">{title}</h3>
      <ul className="space-y-2 text-sm text-[#435248] leading-relaxed">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="text-[#1b6b45] font-mono text-xs mt-1 shrink-0 tabular-nums">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
