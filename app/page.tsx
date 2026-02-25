'use client';

import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Upload, 
  Eye, 
  Activity, 
  ShieldCheck, 
  AlertCircle, 
  ChevronRight, 
  Info,
  Camera,
  RefreshCw,
  FileText,
  BrainCircuit,
  BookOpen,
  Search,
  UserCircle,
  Sparkles,
  Download,
  Clock,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

// Initialize Gemini API
const genAI = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || '' });

type HistoryItem = {
  id: string;
  image: string;
  result: string;
  timestamp: number;
};

export default function OcularDiseaseDetection() {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<'upload' | 'analyzing' | 'result'>('upload');
  const [activeTab, setActiveTab] = useState<'detect' | 'history'>('detect');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage on mount
  React.useEffect(() => {
    const savedHistory = localStorage.getItem('ocular_scan_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage whenever it changes
  React.useEffect(() => {
    localStorage.setItem('ocular_scan_history', JSON.stringify(history));
  }, [history]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setStage('upload');
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExportPDF = async () => {
    if (!reportRef.current || !result) return;
    
    setExporting(true);
    try {
      // Dynamic imports to prevent global scope conflicts during initial load
      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;

      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`OcularScan_Report_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error('PDF Export failed:', err);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const runAnalysis = async () => {
    if (!image) return;

    setAnalyzing(true);
    setStage('analyzing');
    setError(null);

    try {
      const model = "gemini-3-flash-preview";
      const base64Data = image.split(',')[1];
      
      const prompt = `
        You are an expert ophthalmologist and AI diagnostic assistant. 
        Analyze this fundus image for ocular diseases based on the methodology described in recent research papers (VGG-19, ResNet50, and Vision Transformers).
        
        Identify potential signs of:
        1. Diabetic Retinopathy (DR)
        2. Glaucoma
        3. Cataracts
        4. Age-related Macular Degeneration (AMD)
        
        Provide your analysis in the following format:
        - **Detected Condition**: (Primary finding)
        - **Confidence Level**: (High/Medium/Low)
        - **Key Observations**: (Bullet points)
        - **Recommendation**: (Disclaimer + next steps)
      `;

      const response = await genAI.models.generateContent({
        model: model,
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data
                }
              }
            ]
          }
        ]
      });

      const analysisText = response.text || "No analysis generated.";
      setResult(analysisText);
      setStage('result');
      
      // Save to history
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        image: image,
        result: analysisText,
        timestamp: Date.now()
      };
      setHistory(prev => [newItem, ...prev]);
    } catch (err: any) {
      console.error(err);
      setError("Analysis failed. Please ensure your API key is valid.");
      setStage('upload');
    } finally {
      setAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setStage('upload');
    setError(null);
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setImage(item.image);
    setResult(item.result);
    setStage('result');
    setActiveTab('detect');
  };

  const deleteHistoryItem = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="min-h-screen liquid-bg selection:bg-purple-200 selection:text-purple-900">
      {/* Liquid Background Blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="blob w-[500px] h-[500px] bg-purple-200 top-[-10%] left-[-10%] rounded-full opacity-40" />
        <div className="blob w-[600px] h-[600px] bg-blue-100 bottom-[-20%] right-[-10%] rounded-full opacity-40" style={{ animationDelay: '-5s' }} />
        <div className="blob w-[400px] h-[400px] bg-pink-100 top-[40%] right-[20%] rounded-full opacity-30" style={{ animationDelay: '-10s' }} />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 px-6 py-4">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="max-w-7xl mx-auto glass-card rounded-2xl px-6 py-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.location.reload()}>
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-200 group-hover:scale-110 transition-transform">
              <Eye size={22} />
            </div>
            <div>
              <h1 className="font-black text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">OcularScan</h1>
              <p className="text-[9px] text-slate-500 uppercase font-bold tracking-[0.2em]">Next-Gen Diagnostics</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {['Research', 'Documentation', 'Clinical Portal'].map((item) => (
              <button 
                key={item}
                className="text-sm font-bold text-slate-600 hover:text-purple-600 transition-all relative group"
                onClick={() => alert(`Navigating to ${item}...`)}
              >
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-purple-500 transition-all group-hover:w-full" />
              </button>
            ))}
            <button 
              onClick={() => alert('Opening Settings...')}
              className="p-2 hover:bg-white/50 rounded-full transition-colors text-slate-400 hover:text-purple-500"
            >
              <UserCircle size={20} />
            </button>
          </nav>
        </motion.div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, type: "spring" }}
          >
            <h2 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 tracking-tighter leading-[1.1]">
              See the Future of <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-pink-500 to-blue-600">Eye Care Diagnostics</span>
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg font-medium leading-relaxed">
              Experience liquid-smooth ocular analysis. Our deep learning models process fundus imagery with unprecedented pastel precision.
            </p>
          </motion.div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Interaction Area */}
          <div className="lg:col-span-8 space-y-8">
            <motion.div 
              layout
              className="glass-card rounded-[2.5rem] p-8 overflow-hidden relative"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex gap-4">
                  <button 
                    onClick={() => setActiveTab('detect')}
                    className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeTab === 'detect' ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : 'bg-white/50 text-slate-500 hover:bg-white'}`}
                  >
                    Detection
                  </button>
                  <button 
                    onClick={() => setActiveTab('history')}
                    className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : 'bg-white/50 text-slate-500 hover:bg-white'}`}
                  >
                    History
                  </button>
                </div>
                {image && (
                  <button 
                    onClick={reset}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                  >
                    <RefreshCw size={18} />
                  </button>
                )}
              </div>

              <AnimatePresence mode="wait">
                {activeTab === 'detect' ? (
                  <motion.div
                    key="detect-tab"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    {!image ? (
                      <motion.div 
                        key="upload"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="border-4 border-dashed border-white/60 rounded-[2rem] py-24 flex flex-col items-center justify-center cursor-pointer hover:border-purple-300 hover:bg-white/40 transition-all group relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 to-pink-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-purple-100 group-hover:scale-110 group-hover:rotate-3 transition-all">
                            <Upload className="text-purple-500" size={36} />
                          </div>
                          <p className="font-black text-2xl text-slate-800 tracking-tight">Upload Fundus Photo</p>
                          <p className="text-slate-500 font-medium mt-2">Drag and drop or click to browse</p>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div 
                        key="preview"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-6"
                      >
                        <div className="relative aspect-[16/10] rounded-[2rem] overflow-hidden border-4 border-white shadow-2xl">
                          <img src={image} alt="Fundus" className="w-full h-full object-cover" />
                          
                          {analyzing && (
                            <motion.div 
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="absolute inset-0 bg-purple-900/40 backdrop-blur-md flex flex-col items-center justify-center text-white"
                            >
                              <div className="relative">
                                <motion.div 
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                  className="w-24 h-24 border-b-4 border-white rounded-full"
                                />
                                <BrainCircuit className="absolute inset-0 m-auto text-white animate-pulse" size={40} />
                              </div>
                              <p className="mt-8 font-black tracking-[0.3em] text-sm uppercase">Neural Mapping...</p>
                            </motion.div>
                          )}
                        </div>
                        
                        {!analyzing && stage === 'upload' && (
                          <button 
                            onClick={runAnalysis}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-black py-6 rounded-2xl shadow-xl shadow-purple-200 flex items-center justify-center gap-3 transition-all active:scale-[0.98] text-lg"
                          >
                            <Activity size={24} />
                            Run AI Diagnostic
                          </button>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="history-tab"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    {history.length === 0 ? (
                      <div className="py-24 flex flex-col items-center justify-center text-center">
                        <div className="w-20 h-20 bg-white/50 rounded-full flex items-center justify-center mb-6 text-slate-300 border border-white">
                          <Clock size={32} />
                        </div>
                        <p className="font-black text-slate-400 text-lg">No History Yet</p>
                        <p className="text-sm text-slate-400 mt-2 font-medium max-w-xs">
                          Your diagnostic history will appear here once you complete an analysis.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {history.map((item) => (
                          <motion.div
                            key={item.id}
                            whileHover={{ y: -5 }}
                            onClick={() => loadHistoryItem(item)}
                            className="glass-card rounded-3xl p-4 flex gap-4 cursor-pointer group relative overflow-hidden"
                          >
                            <div className="w-24 h-24 shrink-0 rounded-2xl overflow-hidden border-2 border-white shadow-sm">
                              <img src={item.image} alt="Past Scan" className="w-full h-full object-cover" />
                            </div>
                            <div className="flex flex-col justify-between py-1">
                              <div>
                                <p className="text-[10px] font-black text-purple-500 uppercase tracking-wider">
                                  {new Date(item.timestamp).toLocaleDateString()}
                                </p>
                                <h4 className="font-black text-slate-800 text-sm line-clamp-1 mt-1">
                                  {item.result.split('\n')[0].replace('**Detected Condition**: ', '')}
                                </h4>
                                <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">
                                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] font-black text-purple-600">
                                <span>View Report</span>
                                <ChevronRight size={12} />
                              </div>
                            </div>
                            <button
                              onClick={(e) => deleteHistoryItem(e, item.id)}
                              className="absolute top-2 right-2 p-2 bg-white/80 rounded-full text-red-400 opacity-0 group-hover:opacity-100 transition-all hover:text-red-600 hover:bg-white"
                            >
                              <Trash2 size={14} />
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            </motion.div>

            {/* Model Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: <ShieldCheck className="text-blue-500" />, title: "VGG-19", desc: "Feature Extraction" },
                { icon: <Activity className="text-pink-500" />, title: "ResNet-50", desc: "Residual Learning" },
                { icon: <BookOpen className="text-purple-500" />, title: "ViT-L/16", desc: "Global Context" }
              ].map((model, i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -5 }}
                  className="glass-card rounded-3xl p-6 flex flex-col items-center text-center group cursor-pointer"
                  onClick={() => alert(`Viewing details for ${model.title}...`)}
                >
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mb-4 shadow-sm group-hover:shadow-md transition-all">
                    {model.icon}
                  </div>
                  <h4 className="font-black text-slate-800">{model.title}</h4>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-1">{model.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card rounded-[2.5rem] p-8 min-h-[500px] flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-black text-xl flex items-center gap-3 text-slate-800">
                  <FileText size={24} className="text-purple-500" />
                  AI Report
                </h3>
                {result && (
                  <button 
                    onClick={handleExportPDF}
                    disabled={exporting}
                    className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1 disabled:opacity-50"
                  >
                    {exporting ? (
                      <RefreshCw size={12} className="animate-spin" />
                    ) : (
                      <Download size={12} />
                    )}
                    {exporting ? 'Exporting...' : 'Export PDF'}
                  </button>
                )}
              </div>

              <div className="flex-grow">
                <AnimatePresence mode="wait">
                  {error && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-red-50/50 backdrop-blur-sm border border-red-100 p-6 rounded-3xl flex gap-4 text-red-700"
                    >
                      <AlertCircle className="shrink-0" size={24} />
                      <p className="text-sm font-bold leading-tight">{error}</p>
                    </motion.div>
                  )}

                  {!analyzing && !result && !error && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="h-full flex flex-col items-center justify-center text-center py-12"
                    >
                      <div className="w-20 h-20 bg-white/50 rounded-full flex items-center justify-center mb-6 text-slate-300 border border-white">
                        <Search size={32} />
                      </div>
                      <p className="font-black text-slate-400 text-lg">Ready for Scan</p>
                      <p className="text-sm text-slate-400 mt-2 font-medium">
                        Upload a fundus image to begin the automated diagnostic process.
                      </p>
                    </motion.div>
                  )}

                  {analyzing && (
                    <div className="space-y-8">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="space-y-3">
                          <div className="h-5 bg-white/60 rounded-full w-3/4 animate-pulse" />
                          <div className="h-3 bg-white/40 rounded-full w-full animate-pulse" />
                        </div>
                      ))}
                    </div>
                  )}

                  {result && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-none"
                    >
                      <div 
                        ref={reportRef} 
                        className="markdown-body p-6 rounded-3xl border"
                        style={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.3)',
                          borderColor: 'rgba(255, 255, 255, 0.4)',
                          color: '#334155'
                        }}
                      >
                        <ReactMarkdown>{result}</ReactMarkdown>
                      </div>
                      
                      <div className="mt-8 pt-6 border-t border-white/40">
                        <div className="flex items-start gap-4 bg-blue-50/50 backdrop-blur-sm p-5 rounded-3xl border border-blue-100">
                          <Info size={20} className="text-blue-500 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-blue-800 leading-relaxed font-bold">
                            RESEARCH NOTICE: This analysis is generated by an experimental AI ensemble. Clinical verification by a human specialist is mandatory.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Quick Actions Card */}
            <div className="glass-card rounded-[2rem] p-6 space-y-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-2">Quick Actions</p>
              <button 
                onClick={() => setShowGuide(true)}
                className="w-full flex items-center justify-between p-4 bg-white/50 hover:bg-white rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
                    <BookOpen size={20} />
                  </div>
                  <span className="font-bold text-slate-700">User Guide</span>
                </div>
                <ChevronRight size={18} className="text-slate-300 group-hover:text-purple-500 transition-colors" />
              </button>
              <button 
                onClick={() => alert('Opening API Docs...')}
                className="w-full flex items-center justify-between p-4 bg-white/50 hover:bg-white rounded-2xl transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-pink-50 rounded-xl flex items-center justify-center text-pink-500">
                    <Activity size={20} />
                  </div>
                  <span className="font-bold text-slate-700">API Access</span>
                </div>
                <ChevronRight size={18} className="text-slate-300 group-hover:text-purple-500 transition-colors" />
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
              <Eye size={16} />
            </div>
            <span className="font-black text-xl tracking-tighter text-slate-900">OcularScan AI</span>
          </div>
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-4 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
            {['Privacy', 'Terms', 'Ethics', 'Contact', 'Research'].map((item) => (
              <button key={item} onClick={() => alert(`Opening ${item}...`)} className="hover:text-purple-600 transition-colors">
                {item}
              </button>
            ))}
          </div>
          <p className="mt-12 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
            © 2026 OcularScan AI. All rights reserved.
          </p>
        </div>
      </footer>

      {/* User Guide Modal */}
      <AnimatePresence>
        {showGuide && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowGuide(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg glass-card rounded-[2.5rem] p-8 shadow-2xl overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500" />
              
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                    <BookOpen size={20} />
                  </div>
                  <h3 className="font-black text-xl text-slate-800">User Guide</h3>
                </div>
                <button 
                  onClick={() => setShowGuide(false)}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors text-slate-400"
                >
                  <RefreshCw size={16} className="rotate-45" />
                </button>
              </div>

              <div className="space-y-6">
                {[
                  { step: "01", title: "Upload Image", desc: "Select a clear, high-resolution fundus photograph of the eye." },
                  { step: "02", title: "Run Analysis", desc: "Click the 'Run AI Diagnostic' button to start the neural mapping process." },
                  { step: "03", title: "Review Report", desc: "Examine the AI-generated findings, confidence levels, and observations." },
                  { step: "04", title: "Export PDF", desc: "Save a clinical-grade PDF of the analysis for your medical records." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="shrink-0 w-10 h-10 rounded-full border-2 border-purple-100 flex items-center justify-center text-xs font-black text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-all">
                      {item.step}
                    </div>
                    <div>
                      <h4 className="font-black text-slate-800 text-sm mb-1">{item.title}</h4>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => setShowGuide(false)}
                className="w-full mt-10 bg-slate-900 text-white font-black py-4 rounded-2xl hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
              >
                Got it, thanks!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
