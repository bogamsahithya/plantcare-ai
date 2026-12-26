import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ScanLine,
  BookOpen,
  History,
  Info,
  Leaf,
  Menu,
  X,
  Upload,
} from 'lucide-react';
import type { AppPage, DetectionRecord } from './types/plant';
import { loadHistoryRecords, saveHistoryRecords, resetSampleRecords } from './utils/storage';
import { DashboardPage } from './components/DashboardPage';
import { DetectPage } from './components/DetectPage';
import { ResultsPage } from './components/ResultsPage';
import { LibraryPage } from './components/LibraryPage';
import { HistoryPage } from './components/HistoryPage';
import { AboutPage } from './components/AboutPage';

const NAV_ITEMS: Array<{ id: AppPage; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'detect', label: 'Detect Disease', icon: ScanLine },
  { id: 'library', label: 'Disease Library', icon: BookOpen },
  { id: 'history', label: 'History', icon: History },
  { id: 'about', label: 'About', icon: Info },
];

const PAGE_TITLES: Record<AppPage, string> = {
  dashboard: 'Dashboard',
  detect: 'Detect Disease',
  results: 'Detection Report',
  library: 'Disease Library',
  history: 'History',
  about: 'About',
};

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [records, setRecords] = useState<DetectionRecord[]>(() => loadHistoryRecords());
  const [selectedRecord, setSelectedRecord] = useState<DetectionRecord | null>(null);

  useEffect(() => {
    saveHistoryRecords(records);
  }, [records]);

  const navigate = (page: AppPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRecord = (record: DetectionRecord) => {
    setSelectedRecord(record);
    navigate('results');
  };

  const handleAnalysisComplete = (newRecord: DetectionRecord) => {
    setRecords((prev) => [newRecord, ...prev]);
    setSelectedRecord(newRecord);
    navigate('results');
  };

  const handleDeleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    if (selectedRecord?.id === id) {
      setSelectedRecord(null);
    }
  };

  const handleClearAll = () => {
    setRecords([]);
    setSelectedRecord(null);
  };

  const handleRestoreSamples = () => {
    const restored = resetSampleRecords();
    setRecords(restored);
  };

  return (
    <div className="min-h-screen bg-[#f7f8f6] text-[#18201b] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#e2e7e1] z-30">
        <div className="h-16 px-6 flex items-center border-b border-[#e2e7e1]">
          <button
            type="button"
            onClick={() => navigate('dashboard')}
            className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-[#18201b] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-lg bg-[#1b6b45] text-white flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4" strokeWidth={2.2} />
            </span>
            PlantCare AI
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activePage === item.id || (item.id === 'history' && activePage === 'results');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#ecf4ef] text-[#1b6b45]'
                    : 'text-[#4f5c53] hover:bg-[#f4f6f4] hover:text-[#18201b]'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.1 : 1.8} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="px-6 py-4 border-t border-[#e2e7e1]">
          <p className="text-xs text-[#6a786e] leading-relaxed">
            Preliminary screening tool. Not a lab-confirmed diagnosis.
          </p>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] bg-white h-full border-r border-[#e2e7e1] flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#e2e7e1]">
              <span className="flex items-center gap-2 font-display text-lg font-bold tracking-tight text-[#18201b] whitespace-nowrap">
                <span className="w-7 h-7 rounded-lg bg-[#1b6b45] text-white flex items-center justify-center">
                  <Leaf className="w-4 h-4" strokeWidth={2.2} />
                </span>
                PlantCare AI
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-[#556259] hover:bg-[#f2f5f2]"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activePage === item.id || (item.id === 'history' && activePage === 'results');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#ecf4ef] text-[#1b6b45]'
                        : 'text-[#4f5c53] hover:bg-[#f4f6f4] hover:text-[#18201b]'
                    }`}
                  >
                    <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={isActive ? 2.1 : 1.8} />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#e2e7e1] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#3d4a41] hover:bg-[#f2f5f2] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#6a786e] hidden sm:inline whitespace-nowrap">PlantCare AI</span>
              <span className="text-[#c0cbc2] hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-medium text-[#18201b] truncate">
                {PAGE_TITLES[activePage]}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('detect')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1b6b45] text-white text-sm font-medium hover:bg-[#145335] transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" strokeWidth={2} />
            Analyze Leaf
          </button>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {activePage === 'dashboard' && (
            <DashboardPage
              records={records}
              onNavigate={navigate}
              onSelectRecord={handleSelectRecord}
            />
          )}
          {activePage === 'detect' && (
            <DetectPage
              onAnalysisComplete={handleAnalysisComplete}
              onSelectSample={handleSelectRecord}
            />
          )}
          {activePage === 'results' && (
            <ResultsPage record={selectedRecord} onNavigate={navigate} />
          )}
          {activePage === 'library' && <LibraryPage />}
          {activePage === 'history' && (
            <HistoryPage
              records={records}
              onSelectRecord={handleSelectRecord}
              onDeleteRecord={handleDeleteRecord}
              onClearAll={handleClearAll}
              onRestoreSamples={handleRestoreSamples}
              onNavigate={navigate}
            />
          )}
          {activePage === 'about' && <AboutPage onNavigate={navigate} />}
        </main>

        <footer className="border-t border-[#e2e7e1] bg-white px-4 sm:px-6 lg:px-8 py-4 mt-8">
          <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6a786e]">
            <span>PlantCare AI — Smart Plant Disease Detection System</span>
            <span>Educational agricultural screening · Powered by Gemini vision</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
