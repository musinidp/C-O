import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'motion/react';
import { FileText, Upload, Loader2, CheckCircle2, AlertCircle, Train, MapPin, Gauge, TrendingUp } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { extractRailwayData, type ExtractionResult } from './lib/gemini';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [cautionOrder, setCautionOrder] = useState<File | null>(null);
  const [gradientChart, setGradientChart] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDropCaution = useCallback((acceptedFiles: File[]) => {
    setCautionOrder(acceptedFiles[0]);
    setError(null);
  }, []);

  const onDropGradient = useCallback((acceptedFiles: File[]) => {
    setGradientChart(acceptedFiles[0]);
    setError(null);
  }, []);

  const { getRootProps: getCautionProps, getInputProps: getCautionInput, isDragActive: isCautionActive } = useDropzone({
    onDrop: onDropCaution,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
  });

  const { getRootProps: getGradientProps, getInputProps: getGradientInput, isDragActive: isGradientActive } = useDropzone({
    onDrop: onDropGradient,
    accept: { 'application/pdf': ['.pdf'] },
    multiple: false,
  });

  const handleExtract = async () => {
    if (!cautionOrder || !gradientChart) return;

    setIsExtracting(true);
    setError(null);
    try {
      const data = await extractRailwayData(cautionOrder, gradientChart);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsExtracting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      <header className="border-b border-neutral-200 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <Train size={20} />
            </div>
            <h1 className="font-semibold text-lg tracking-tight">Railway Document Analyzer</h1>
          </div>
          <div className="text-xs font-mono text-neutral-400 uppercase tracking-widest">
            Powered by Gemini AI
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Caution Order Upload */}
          <div className="space-y-4">
            <label className="text-sm font-medium text-neutral-600 flex items-center gap-2">
              <FileText size={16} />
              Caution Order (PDF)
            </label>
            <div
              {...getCautionProps()}
              className={cn(
                "border-2 border-dashed rounded-2xl p-8 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-4 text-center",
                isCautionActive ? "border-emerald-500 bg-emerald-50" : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-100/50",
                cautionOrder && "border-emerald-200 bg-emerald-50/30"
              )}
            >
              <input {...getCautionInput()} />
              {cautionOrder ? (
                <>
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <p className="font-medium text-emerald-900">{cautionOrder.name}</p>
                    <p className="text-xs text-emerald-600 mt-1">File ready for analysis</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 bg-neutral-100 text-neutral-400 rounded-full flex items-center justify-center">
                    <Upload size={24} />
                  </div>
                  <div>
                    <p className="font-medium">Drop Caution Order here</p>
                    <p className="text-xs text-neutral-500 mt-1">or click to browse files</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Gradient Chart Upload */}
          <div className="space-y-4">
            <label className="text-sm font-medium text-neutral-600 flex items-center gap-2">
              <TrendingUp size={16} />
              Gradient Chart (PDF)
            </label>
            <div
              {...getGradientProps()}
              className={cn(
                "border-2 border-dashed rounded-2xl p-8 transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-4 text-center",
                isGradientActive ? "border-emerald-500 bg-emerald-50" : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-100/50",
                gradientChart && "border-emerald-200 bg-emerald-50/30"
              )}
            >
              <input {...getGradientInput()} />
              {gradientChart ? (
                <>
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={24} />
                  </div>
                  <div>
                    <p className="font-medium text-emerald-900">{gradientChart.name}</p>
                    <p className="text-xs text-emerald-600 mt-1">File ready for analysis</p>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 bg-neutral-100 text-neutral-400 rounded-full flex items-center justify-center">
                    <Upload size={24} />
                  </div>
                  <div>
                    <p className="font-medium">Drop Gradient Chart here</p>
                    <p className="text-xs text-neutral-500 mt-1">or click to browse files</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-center mb-16">
          <button
            onClick={handleExtract}
            disabled={!cautionOrder || !gradientChart || isExtracting}
            className={cn(
              "px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 flex items-center gap-3 shadow-lg",
              !cautionOrder || !gradientChart || isExtracting
                ? "bg-neutral-200 text-neutral-400 cursor-not-allowed shadow-none"
                : "bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-[1.02] active:scale-[0.98] shadow-emerald-200"
            )}
          >
            {isExtracting ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Analyzing Documents...
              </>
            ) : (
              <>
                Start Analysis
              </>
            )}
          </button>
        </div>

        {!result && !isExtracting && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-2xl mx-auto text-center space-y-6"
          >
            <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-widest">How it works</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="w-10 h-10 bg-white border border-neutral-200 rounded-xl flex items-center justify-center mx-auto text-neutral-400 font-bold">1</div>
                <p className="text-sm text-neutral-600">Upload your Caution Order PDF</p>
              </div>
              <div className="space-y-2">
                <div className="w-10 h-10 bg-white border border-neutral-200 rounded-xl flex items-center justify-center mx-auto text-neutral-400 font-bold">2</div>
                <p className="text-sm text-neutral-600">Upload the corresponding Gradient Chart</p>
              </div>
              <div className="space-y-2">
                <div className="w-10 h-10 bg-white border border-neutral-200 rounded-xl flex items-center justify-center mx-auto text-neutral-400 font-bold">3</div>
                <p className="text-sm text-neutral-600">Gemini AI correlates data and extracts JSON</p>
              </div>
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-red-50 border border-red-100 text-red-700 p-6 rounded-2xl flex items-start gap-4 mb-8"
            >
              <AlertCircle className="shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-semibold">Analysis Failed</h3>
                <p className="text-sm mt-1 opacity-90">{error}</p>
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
                  <p className="text-xs font-mono text-neutral-400 uppercase tracking-widest mb-1">Train Date</p>
                  <p className="text-2xl font-semibold text-neutral-900">{result.date}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
                  <p className="text-xs font-mono text-neutral-400 uppercase tracking-widest mb-1">Section</p>
                  <p className="text-2xl font-semibold text-neutral-900">{result.section}</p>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-neutral-200 shadow-xl overflow-hidden">
                <div className="px-8 py-6 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
                  <h2 className="font-semibold text-lg flex items-center gap-2">
                    <Gauge size={20} className="text-emerald-600" />
                    Speed Restrictions & Gradients
                  </h2>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-wider">
                    {result.restrictions.length} Items Found
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-neutral-50/30">
                        <th className="px-8 py-4 text-xs font-mono text-neutral-400 uppercase tracking-widest border-b border-neutral-100">
                          From KM
                        </th>
                        <th className="px-8 py-4 text-xs font-mono text-neutral-400 uppercase tracking-widest border-b border-neutral-100">
                          To KM
                        </th>
                        <th className="px-8 py-4 text-xs font-mono text-neutral-400 uppercase tracking-widest border-b border-neutral-100">
                          Speed Limit
                        </th>
                        <th className="px-8 py-4 text-xs font-mono text-neutral-400 uppercase tracking-widest border-b border-neutral-100">
                          Gradient
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.restrictions.map((row, idx) => (
                        <motion.tr
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group hover:bg-neutral-50 transition-colors"
                        >
                          <td className="px-8 py-5 border-b border-neutral-100">
                            <div className="flex items-center gap-2 font-medium text-neutral-900">
                              <MapPin size={14} className="text-neutral-300" />
                              {row.from_km}
                            </div>
                          </td>
                          <td className="px-8 py-5 border-b border-neutral-100">
                            <div className="flex items-center gap-2 font-medium text-neutral-900">
                              <MapPin size={14} className="text-neutral-300" />
                              {row.to_km}
                            </div>
                          </td>
                          <td className="px-8 py-5 border-b border-neutral-100">
                            <div className="flex items-center gap-2">
                              <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-lg font-bold text-sm border border-amber-100">
                                {row.speed} KM/H
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-5 border-b border-neutral-100">
                            <div className="flex items-center gap-2 italic text-neutral-600">
                              <TrendingUp size={14} className="text-emerald-500" />
                              {row.gradient}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setResult(null);
                    setCautionOrder(null);
                    setGradientChart(null);
                  }}
                  className="text-sm font-medium text-neutral-400 hover:text-neutral-600 transition-colors"
                >
                  Clear and start new analysis
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-neutral-200 mt-12 text-center">
        <p className="text-sm text-neutral-400">
          This tool uses AI to extract data from documents. Always verify the results against official records.
        </p>
      </footer>
    </div>
  );
}
