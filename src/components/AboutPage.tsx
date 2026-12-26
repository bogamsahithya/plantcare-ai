import { Camera, Cpu, FileText, Layers, ShieldCheck, Sprout } from 'lucide-react';
import type { AppPage } from '../types/plant';

interface AboutPageProps {
  onNavigate: (page: AppPage) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const workflowSteps = [
    {
      step: '01',
      title: 'Capture or Upload',
      description:
        'Take a clear daylight close-up of a single leaf or upload an existing JPG, PNG, or WEBP photograph.',
      icon: Camera,
    },
    {
      step: '02',
      title: 'Secure Server Relay',
      description:
        'The image is validated for format and size and forwarded through the backend route so API keys never reach the browser.',
      icon: ShieldCheck,
    },
    {
      step: '03',
      title: 'Gemini Vision Inspection',
      description:
        'The multimodal model inspects leaf structure, coloration, spot shapes, halos, and surface patterns without fabricating guesses.',
      icon: Cpu,
    },
    {
      step: '04',
      title: 'Structured Report & PDF',
      description:
        'Findings are returned as structured JSON covering status, symptoms, causes, treatment, prevention, and downloadable PDF export.',
      icon: FileText,
    },
  ];

  return (
    <div className="space-y-10 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#18201b]">
          About PlantCare AI
        </h1>
        <p className="mt-2 text-[15px] text-[#435248] leading-relaxed">
          PlantCare AI is an accessible agricultural screening tool built to help farmers, home
          gardeners, and agricultural students spot leaf-borne crop diseases earlier and understand
          practical management steps.
        </p>
      </div>

      {/* Why it matters */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#e2e7e1] rounded-xl p-6">
          <Sprout className="w-5 h-5 text-[#1b6b45] mb-3" strokeWidth={1.9} />
          <h2 className="font-display text-lg font-semibold text-[#18201b]">
            What is plant disease detection?
          </h2>
          <p className="mt-2.5 text-sm text-[#435248] leading-relaxed">
            Fungal blights, water molds, rusts, and bacterial leaf spots leave distinctive visual
            patterns on foliage long before an entire field collapses. Identifying those early cues
            allows growers to isolate affected leaves, adjust irrigation, and apply targeted
            interventions rather than broad unnecessary sprays.
          </p>
        </div>

        <div className="bg-white border border-[#e2e7e1] rounded-xl p-6">
          <Layers className="w-5 h-5 text-[#1b6b45] mb-3" strokeWidth={1.9} />
          <h2 className="font-display text-lg font-semibold text-[#18201b]">
            How AI assists farmers &amp; students
          </h2>
          <p className="mt-2.5 text-sm text-[#435248] leading-relaxed">
            Many growers do not have immediate access to a plant pathology laboratory. Visual AI
            screening turns a smartphone photograph into a structured preliminary checklist: what
            plant is shown, whether the leaf looks stressed, which symptoms stand out, and which
            preventive habits reduce recurrence.
          </p>
        </div>
      </section>

      {/* How classification works */}
      <section className="bg-white border border-[#e2e7e1] rounded-xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold text-[#18201b]">
          How image analysis works
        </h2>
        <p className="mt-1.5 text-sm text-[#556259]">
          End-to-end processing pipeline active in this application today.
        </p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {workflowSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="pt-4 border-t border-[#e2e7e1]">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-[#1b6b45] font-medium tabular-nums">
                    {item.step}
                  </span>
                  <Icon className="w-4 h-4 text-[#6a786e]" strokeWidth={1.8} />
                </div>
                <h3 className="font-display text-base font-semibold text-[#18201b]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#435248] leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Honest Architecture & Future CNN / TensorFlow Scope */}
      <section className="bg-[#f4f7f4] border border-[#e2e7e1] rounded-xl p-6 sm:p-8 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#18201b]">
          Current engine &amp; future CNN / TensorFlow scope
        </h2>
        <p className="text-sm text-[#3d4a41] leading-relaxed">
          <strong className="font-semibold text-[#18201b]">Live today:</strong> All real leaf
          analyses in this application are performed by Google&apos;s Gemini vision model through the
          Express backend (<code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-[#dce3dd]">POST /api/analyze</code>).
          No custom TensorFlow or CNN model weights are trained or running in this deployment.
        </p>
        <p className="text-sm text-[#3d4a41] leading-relaxed">
          <strong className="font-semibold text-[#18201b]">Planned modular extension:</strong> The
          clean JSON response contract makes it straightforward to plug in a future custom-trained
          convolutional neural network behind an optional FastAPI inference service:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-white border border-[#e2e7e1] rounded-lg p-4">
            <p className="text-xs font-medium text-[#1b6b45]">Dataset &amp; Training</p>
            <p className="text-sm font-semibold text-[#18201b] mt-1">Transfer Learning CNN</p>
            <p className="text-xs text-[#556259] mt-1 leading-relaxed">
              Fine-tune MobileNetV2 or EfficientNetB0 in TensorFlow/Keras on curated regional field
              imagery alongside PlantVillage classes.
            </p>
          </div>
          <div className="bg-white border border-[#e2e7e1] rounded-lg p-4">
            <p className="text-xs font-medium text-[#1b6b45]">Optional ML API</p>
            <p className="text-sm font-semibold text-[#18201b] mt-1">FastAPI Microservice</p>
            <p className="text-xs text-[#556259] mt-1 leading-relaxed">
              Expose top-k class probabilities, Grad-CAM heatmaps, and model version metadata using
              the same response schema.
            </p>
          </div>
          <div className="bg-white border border-[#e2e7e1] rounded-lg p-4">
            <p className="text-xs font-medium text-[#1b6b45]">Hybrid Verification</p>
            <p className="text-sm font-semibold text-[#18201b] mt-1">Edge + Vision Model</p>
            <p className="text-xs text-[#556259] mt-1 leading-relaxed">
              Run fast offline classification via TensorFlow Lite on mobile while using Gemini for
              treatment guidance and unusual symptoms.
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#e2e7e1]">
        <p className="text-xs text-[#6a786e] max-w-xl leading-relaxed">
          Note: PlantCare AI is designed for educational and preliminary crop screening purposes and
          does not replace laboratory diagnostics or licensed agronomy advice.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('detect')}
          className="px-5 py-2.5 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335] transition-colors whitespace-nowrap shrink-0"
        >
          Try Leaf Analysis
        </button>
      </div>
    </div>
  );
}
