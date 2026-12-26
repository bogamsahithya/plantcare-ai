import { useState } from 'react';
import { Download, ArrowLeft, Upload, AlertTriangle, Info, CheckCircle2, Loader2 } from 'lucide-react';
import type { AppPage, DetectionRecord } from '../types/plant';
import { formatReportDate } from '../utils/storage';
import { downloadDetectionPdf } from '../utils/pdfReport';
import { BotanicalImage } from './BotanicalVisual';
import { StatusIndicator } from './StatusIndicator';

interface ResultsPageProps {
  record: DetectionRecord | null;
  onNavigate: (page: AppPage) => void;
}

export function ResultsPage({ record, onNavigate }: ResultsPageProps) {
  const [downloading, setDownloading] = useState(false);

  if (!record) {
    return (
      <div className="bg-white border border-[#e2e7e1] rounded-xl p-12 text-center">
        <h1 className="font-display text-xl font-semibold text-[#18201b]">No report selected</h1>
        <p className="text-sm text-[#556259] mt-2 mb-6">
          Upload a plant leaf photograph or select a previous report from your detection history.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335]"
          >
            <Upload className="w-4 h-4" />
            Analyze Leaf
          </button>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="px-4 py-2.5 rounded-lg border border-[#d2dbd3] text-sm font-medium text-[#18201b] hover:bg-[#f2f5f2]"
          >
            Open History
          </button>
        </div>
      </div>
    );
  }

  const { analysis } = record;
  const isHealthy = analysis.health_status === 'Healthy';
  const isUncertain = analysis.health_status === 'Uncertain' || !analysis.is_plant_leaf;

  const statusTone = isHealthy
    ? 'bg-[#f0fdf4] border-[#bbf7d0] text-[#14532d]'
    : isUncertain
      ? 'bg-[#fffbeb] border-[#fde68a] text-[#78350f]'
      : 'bg-[#fef2f2] border-[#fecaca] text-[#7f1d1d]';

  const confidenceColor = isHealthy
    ? 'bg-[#16a34a]'
    : isUncertain
      ? 'bg-[#d97706]'
      : 'bg-[#dc2626]';

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadDetectionPdf(record);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#556259] hover:text-[#18201b] transition-colors self-start"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2} />
          Back to History
        </button>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('detect')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#d2dbd3] bg-white text-sm font-medium text-[#18201b] hover:bg-[#f2f5f2] transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" strokeWidth={1.9} />
            Analyze Another
          </button>
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {downloading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" strokeWidth={1.9} />
            )}
            Download PDF Report
          </button>
        </div>
      </div>

      {/* Clear Sample Notice */}
      {record.isSample && (
        <div className="px-4 py-3 rounded-lg bg-[#fffbeb] border border-[#fde68a] text-[#92400e] flex items-start gap-2.5 text-sm">
          <Info className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
          <p>
            <strong className="font-semibold">Sample demonstration:</strong> This is a preloaded
            educational example, not an analysis of an uploaded image. Use Detect Disease to run
            Gemini vision on your own leaf photo.
          </p>
        </div>
      )}

      {/* Non-leaf / Unclear Warning Banner */}
      {!record.isSample && !analysis.is_plant_leaf && (
        <div className="px-4 py-3.5 rounded-lg bg-[#fffbeb] border border-[#fde68a] text-[#78350f] flex items-start gap-3 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" strokeWidth={2} />
          <div>
            <p className="font-semibold">No clear plant leaf detected</p>
            <p className="mt-0.5 text-[#92400e]">
              The uploaded photo does not clearly depict a plant leaf suitable for disease
              screening. Please capture a sharp close-up photograph of a single leaf in good natural
              lighting instead.
            </p>
          </div>
        </div>
      )}

      {/* Primary Two-Column Report Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Specimen Image */}
        <div className="lg:col-span-5 bg-white border border-[#e2e7e1] rounded-xl overflow-hidden flex flex-col">
          <div className="flex-1 min-h-[280px] bg-[#f4f6f4] flex items-center justify-center overflow-hidden">
            <BotanicalImage
              src={record.imageUrl}
              alt={`${analysis.plant_name} specimen`}
              className="w-full h-full object-cover"
              fallbackTitle={analysis.plant_name}
            />
          </div>
          <div className="px-5 py-3.5 border-t border-[#e2e7e1] flex items-center justify-between gap-3 text-xs text-[#556259]">
            <span className="truncate">{record.fileName || 'Uploaded specimen'}</span>
            <span className="whitespace-nowrap shrink-0 tabular-nums">
              {formatReportDate(record.createdAt)}
            </span>
          </div>
        </div>

        {/* Right: Structured Summary */}
        <div className="lg:col-span-7 bg-white border border-[#e2e7e1] rounded-xl p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium ${statusTone}`}>
              <StatusIndicator status={analysis.health_status} />
            </div>

            <h1 className="mt-4 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#18201b] leading-tight">
              {analysis.disease_name === 'None detected'
                ? 'No Disease Detected'
                : analysis.disease_name}
            </h1>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5 pt-5 border-t border-[#e2e7e1]">
              <div>
                <p className="text-xs font-medium text-[#6a786e]">Plant identified</p>
                <p className="text-sm font-semibold text-[#18201b] mt-1">{analysis.plant_name}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6a786e]">Severity indicator</p>
                <p className="text-sm font-semibold text-[#18201b] mt-1">{analysis.severity}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6a786e]">
                  {record.isSample ? 'Report source' : 'AI confidence estimate'}
                </p>
                {record.isSample || analysis.confidence === null ? (
                  <p className="text-sm font-semibold text-[#92400e] mt-1">Sample demonstration</p>
                ) : (
                  <p className="text-sm font-semibold text-[#18201b] mt-1 font-mono tabular-nums">
                    {analysis.confidence}%
                  </p>
                )}
              </div>
            </div>

            {/* Honest confidence bar only for live analyses */}
            {!record.isSample && analysis.confidence !== null && (
              <div className="mt-5 pt-5 border-t border-[#e2e7e1]">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#556259] font-medium">Visual confidence estimate</span>
                  <span className="font-mono tabular-nums text-[#18201b] font-medium">
                    {analysis.confidence}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#edf0ec] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${confidenceColor}`}
                    style={{ width: `${Math.max(2, Math.min(100, analysis.confidence))}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-[#6a786e]">
                  Reflects visual clarity and symptom distinctiveness in the photo — not a
                  statistically calibrated probability.
                </p>
              </div>
            )}
          </div>

          {analysis.additional_notes && (
            <div className="mt-6 pt-5 border-t border-[#e2e7e1]">
              <p className="text-xs font-medium text-[#6a786e] mb-1.5">Additional notes</p>
              <p className="text-sm text-[#3d4a41] leading-relaxed">{analysis.additional_notes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Detailed Clinical / Agricultural Findings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <FindingSection
          title="Visible Symptoms"
          items={analysis.visible_symptoms}
          emptyText="No distinct disease symptoms were identified in this image."
        />
        <FindingSection
          title="Possible Causes"
          items={analysis.possible_causes}
          emptyText="Insufficient visual evidence to infer specific causes."
        />
        <FindingSection
          title="Recommended Treatment"
          items={analysis.treatment}
          emptyText="No specific treatment recommended at this time."
          highlight={isHealthy}
        />
        <FindingSection
          title="Prevention Methods"
          items={analysis.prevention}
          emptyText="Follow standard watering, spacing, and crop hygiene practices."
        />
      </div>

      {/* Screening Disclaimer */}
      <p className="text-xs text-[#6a786e] leading-relaxed border-t border-[#e2e7e1] pt-5">
        Disclaimer: PlantCare AI provides preliminary visual plant screening for educational and
        decision-support purposes only. It is not a laboratory-confirmed diagnosis. Confirm serious
        or fast-spreading crop issues with a local agricultural extension specialist before applying
        regulated chemical treatments.
      </p>
    </div>
  );
}

function FindingSection({
  title,
  items,
  emptyText,
  highlight = false,
}: {
  title: string;
  items: string[];
  emptyText: string;
  highlight?: boolean;
}) {
  return (
    <section className="bg-white border border-[#e2e7e1] rounded-xl p-6">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h2 className="font-display text-lg font-semibold text-[#18201b]">{title}</h2>
        {highlight && <CheckCircle2 className="w-4 h-4 text-[#16a34a]" strokeWidth={2} />}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-[#6a786e]">{emptyText}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="text-sm text-[#313e35] leading-relaxed flex items-start gap-2.5"
            >
              <span
                className="text-[#1b6b45] font-mono text-xs mt-1 shrink-0 tabular-nums"
                aria-hidden="true"
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
