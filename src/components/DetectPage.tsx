import { useRef, useState, useEffect, type DragEvent, type ChangeEvent } from 'react';
import { Upload, Camera, Trash2, Loader2, AlertCircle, X, Image as ImageIcon } from 'lucide-react';
import type { DetectionRecord, PlantAnalysis } from '../types/plant';
import { SAMPLE_DETECTION_RECORDS } from '../data/samples';
import { createThumbnailDataUrl } from '../utils/storage';
import { BotanicalImage } from './BotanicalVisual';

interface DetectPageProps {
  onAnalysisComplete: (record: DetectionRecord) => void;
  onSelectSample: (record: DetectionRecord) => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_EXT = '.jpg,.jpeg,.png,.webp';
const MAX_SIZE_BYTES = 8 * 1024 * 1024;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DetectPage({ onAnalysisComplete, onSelectSample }: DetectPageProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mobileCameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    mimeType: string;
    size: number;
    dataUrl: string;
    base64: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
    setCameraError(null);
  };

  const processFile = (file: File) => {
    setError(null);

    const normalizedType =
      file.type === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase();

    if (!ACCEPTED_TYPES.includes(normalizedType)) {
      setError('Please upload a JPG, JPEG, PNG, or WEBP image file.');
      return;
    }

    if (file.size === 0) {
      setError('The selected file appears empty. Please choose another image.');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError('Image is larger than 8 MB. Please select a smaller photo.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        setError('Could not read the selected image file.');
        return;
      }
      const commaIndex = result.indexOf(',');
      const base64 = commaIndex >= 0 ? result.slice(commaIndex + 1) : '';
      if (!base64) {
        setError('Image encoding failed. Please try another photo.');
        return;
      }
      setSelectedFile({
        name: file.name,
        mimeType: normalizedType,
        size: file.size,
        dataUrl: result,
        base64,
      });
    };
    reader.onerror = () => {
      setError('Failed to read the image file. Please try again.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragActive) setDragActive(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const openCamera = async () => {
    setError(null);
    setCameraError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      mobileCameraInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError(
        'Camera access was unavailable or denied. You can choose a photo using the Browse Image button instead.'
      );
      setCameraOpen(false);
      setError('Camera access was unavailable or denied. Please upload a leaf image from your device.');
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError('Camera stream is still initializing. Please wait a second and try again.');
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    const approxBytes = Math.round((base64.length * 3) / 4);
    setSelectedFile({
      name: `captured-leaf-${Date.now()}.jpg`,
      mimeType: 'image/jpeg',
      size: approxBytes,
      dataUrl,
      base64,
    });
    stopCamera();
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isAnalyzing) return;
    setError(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedFile.base64,
          mimeType: selectedFile.mimeType,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        analysis?: PlantAnalysis;
        model?: string;
        analyzedAt?: string;
        error?: string;
      };

      if (!response.ok || !payload.analysis) {
        throw new Error(
          payload.error || 'Analysis failed. Please check your image and try again.'
        );
      }

      const thumbnailUrl = await createThumbnailDataUrl(selectedFile.dataUrl, 640);
      const record: DetectionRecord = {
        id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: payload.analyzedAt || new Date().toISOString(),
        imageUrl: thumbnailUrl,
        isSample: false,
        sourceLabel: 'Live Gemini Analysis',
        fileName: selectedFile.name,
        modelUsed: payload.model || 'gemini-helium',
        analysis: payload.analysis,
      };

      onAnalysisComplete(record);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the analysis service. Please try again.';
      setError(message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#18201b]">
          Detect Plant Disease
        </h1>
        <p className="mt-1.5 text-sm text-[#556259] max-w-2xl">
          Upload a clear, well-lit photograph of a single plant leaf. Gemini vision inspects visible
          color, spots, halos, and surface texture and returns a structured screening report.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upload & Preview Column */}
        <div className="lg:col-span-8 bg-white border border-[#e2e7e1] rounded-xl p-6">
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_EXT}
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Upload leaf image"
          />
          <input
            ref={mobileCameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Capture leaf photo with camera"
          />

          {error && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[#991b1b] flex items-start gap-3 text-sm"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} />
              <span className="flex-1 leading-relaxed">{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-[#991b1b] hover:text-[#7f1d1d] p-0.5"
                aria-label="Dismiss error"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {!selectedFile ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`rounded-xl border-2 border-dashed transition-colors px-6 py-14 text-center ${
                dragActive
                  ? 'border-[#1b6b45] bg-[#ecf4ef]'
                  : 'border-[#cbd5cc] bg-[#f9faf8] hover:border-[#8fa896]'
              }`}
            >
              <div className="w-12 h-12 mx-auto rounded-full bg-[#ecf4ef] text-[#1b6b45] flex items-center justify-center mb-4">
                <Upload className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <h2 className="font-display text-lg font-semibold text-[#18201b]">
                Drop your leaf image here
              </h2>
              <p className="mt-1.5 text-sm text-[#556259]">
                Supports JPG, JPEG, PNG, and WEBP files up to 8 MB.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335] transition-colors whitespace-nowrap shrink-0"
                >
                  <ImageIcon className="w-4 h-4" strokeWidth={2} />
                  Browse Image
                </button>
                <button
                  type="button"
                  onClick={openCamera}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-[#18201b] text-sm font-medium border border-[#d2dbd3] hover:bg-[#f2f5f2] transition-colors whitespace-nowrap shrink-0"
                >
                  <Camera className="w-4 h-4" strokeWidth={2} />
                  Use Camera
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="relative rounded-xl overflow-hidden border border-[#e2e7e1] bg-[#f4f6f4]">
                <img
                  src={selectedFile.dataUrl}
                  alt="Uploaded leaf preview"
                  className="w-full max-h-[420px] object-contain mx-auto"
                />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-[#0e1c14]/75 backdrop-blur-[2px] flex flex-col items-center justify-center text-white px-6 text-center">
                    <Loader2 className="w-9 h-9 animate-spin mb-3" strokeWidth={1.8} />
                    <p className="font-display text-lg font-semibold">Analyzing leaf image…</p>
                    <p className="text-xs text-[#d6e4db] mt-1.5 max-w-sm">
                      Evaluating species cues, coloration, spot geometry, and visible symptoms via Gemini vision.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#18201b] truncate">{selectedFile.name}</p>
                  <p className="text-xs text-[#556259] tabular-nums mt-0.5">
                    {selectedFile.mimeType.replace('image/', '').toUpperCase()}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    {formatBytes(selectedFile.size)}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={() => {
                      setSelectedFile(null);
                      setError(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#d2dbd3] text-sm font-medium text-[#3d4a41] hover:bg-[#f2f5f2] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.8} />
                    Remove
                  </button>
                  <button
                    type="button"
                    disabled={isAnalyzing}
                    onClick={handleAnalyze}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing…
                      </>
                    ) : (
                      'Analyze Plant'
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Capture Tips Column */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#e2e7e1] rounded-xl p-6">
            <h2 className="font-display text-base font-semibold text-[#18201b]">
              Photo guidelines
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#435248] leading-relaxed">
              <li className="pb-3 border-b border-[#eef1ed]">
                Capture one leaf close-up filling most of the frame.
              </li>
              <li className="pb-3 border-b border-[#eef1ed]">
                Use even natural daylight; avoid harsh shadows or flash glare.
              </li>
              <li className="pb-3 border-b border-[#eef1ed]">
                Hold steady against a plain background so spots stay sharp.
              </li>
              <li>
                Include both the damaged area and adjacent healthy tissue for contrast.
              </li>
            </ul>
          </div>

          <div className="bg-[#f4f7f4] border border-[#e2e7e1] rounded-xl p-5">
            <p className="text-xs font-medium text-[#1b6b45]">Screening notice</p>
            <p className="text-xs text-[#435248] leading-relaxed mt-1.5">
              Images are sent securely to the server for Gemini vision analysis and are never stored
              by the AI API. If a photo is unclear or not a leaf, the tool reports uncertainty
              rather than guessing a disease.
            </p>
          </div>
        </aside>
      </div>

      {/* Sample Demonstrations */}
      <section className="pt-2">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-4">
          <h2 className="font-display text-lg font-semibold text-[#18201b]">
            Explore sample reports
          </h2>
          <p className="text-xs text-[#6a786e]">
            Preloaded demonstrations — not live AI image diagnoses.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SAMPLE_DETECTION_RECORDS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample)}
              className="group bg-white border border-[#e2e7e1] rounded-xl overflow-hidden text-left hover:border-[#b7cbbd] transition-colors flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#f4f6f4]">
                <BotanicalImage
                  src={sample.imageUrl}
                  alt={sample.analysis.disease_name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <p className="text-xs text-[#92400e] font-medium">Sample demo</p>
                <p className="text-sm font-semibold text-[#18201b] mt-1 leading-snug">
                  {sample.analysis.disease_name === 'None detected'
                    ? 'Healthy Tomato Leaf'
                    : sample.analysis.disease_name.split('(')[0].trim()}
                </p>
                <p className="text-xs text-[#556259] mt-1">
                  {sample.analysis.plant_name.split('(')[0].trim()}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Live Camera Modal */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Camera capture"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full overflow-hidden border border-[#e2e7e1]">
            <div className="px-5 py-4 flex items-center justify-between border-b border-[#e2e7e1]">
              <h3 className="font-display text-base font-semibold text-[#18201b]">
                Capture Leaf Photo
              </h3>
              <button
                type="button"
                onClick={stopCamera}
                className="p-1.5 rounded-lg text-[#556259] hover:bg-[#f2f5f2]"
                aria-label="Close camera"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black relative aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
            {cameraError && (
              <p className="px-5 py-2.5 text-xs text-[#991b1b] bg-[#fef2f2]">{cameraError}</p>
            )}
            <div className="px-5 py-4 flex items-center justify-end gap-3 bg-[#f9faf8]">
              <button
                type="button"
                onClick={stopCamera}
                className="px-4 py-2 rounded-lg border border-[#d2dbd3] text-sm font-medium text-[#3d4a41] hover:bg-[#eef1ed]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={capturePhoto}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335]"
              >
                <Camera className="w-4 h-4" />
                Capture Photo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
