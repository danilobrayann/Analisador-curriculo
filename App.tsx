
import React, { useState } from 'react';
import { AppState, ResumeAnalysis } from './types';
import { analyzeResume } from './services/geminiService';
import AnalysisDashboard from './components/AnalysisDashboard';
import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.mjs`;

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const handleAnalyze = async () => {
    if (!resumeText.trim()) {
      setError('Por favor, insira o texto do seu currículo ou carregue um arquivo.');
      return;
    }

    setAppState(AppState.LOADING);
    setError(null);

    try {
      const result = await analyzeResume(resumeText, jobDescription);
      setAnalysis(result);
      setAppState(AppState.RESULT);
    } catch (err: any) {
      console.error(err);
      setError('Ocorreu um erro ao processar sua análise. Verifique se a sua API Key é válida e tente novamente.');
      setAppState(AppState.ERROR);
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      fullText += strings.join(' ') + '\n';
    }
    
    return fullText;
  };

  const extractTextFromDocx = async (file: File): Promise<string> => {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsExtracting(true);
    setError(null);

    try {
      const fileName = file.name.toLowerCase();
      let extractedText = '';

      if (fileName.endsWith('.pdf')) {
        extractedText = await extractTextFromPDF(file);
      } else if (fileName.endsWith('.docx')) {
        extractedText = await extractTextFromDocx(file);
      } else if (fileName.endsWith('.txt')) {
        const reader = new FileReader();
        extractedText = await new Promise((resolve) => {
          reader.onload = (event) => resolve(event.target?.result as string);
          reader.readAsText(file);
        });
      } else {
        throw new Error('Formato de arquivo não suportado. Use PDF, DOCX ou TXT.');
      }

      if (!extractedText.trim()) {
        throw new Error('Não foi possível extrair texto deste arquivo. Ele pode estar vazio ou ser uma imagem.');
      }

      setResumeText(extractedText);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao ler o arquivo.');
    } finally {
      setIsExtracting(false);
      // Reset input value so same file can be uploaded again if needed
      e.target.value = '';
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setAnalysis(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">R</div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
              Resume Analyzer Pro
            </h1>
          </div>
          <nav className="hidden md:flex gap-6">
            <a href="#" className="text-sm font-medium text-gray-600 hover:text-indigo-600">Como funciona</a>
            <a href="#" className="text-sm font-medium text-gray-600 hover:text-indigo-600">Dicas ATS</a>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {appState === AppState.IDLE || appState === AppState.ERROR || (appState === AppState.LOADING && !analysis) ? (
          <div className="max-w-3xl mx-auto space-y-12">
            {/* Hero Section */}
            <section className="text-center space-y-4">
              <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl">
                Otimize seu currículo com <span className="text-indigo-600">IA Avançada</span>
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Envie seu currículo em PDF, Word ou Texto. Nossa Inteligência Artificial analisará cada detalhe para você se destacar.
              </p>
            </section>

            {/* Inputs Section */}
            <section className="bg-white rounded-2xl shadow-xl shadow-indigo-100/50 border border-indigo-50 p-6 md:p-8 space-y-6">
              {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <label className="block text-sm font-bold text-gray-700">Currículo</label>
                    {isExtracting && (
                      <span className="text-xs text-indigo-600 animate-pulse font-medium">Extraindo texto do documento...</span>
                    )}
                  </div>
                  <div className="relative group">
                    <textarea 
                      className="w-full h-48 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm text-gray-600"
                      placeholder="Cole aqui o conteúdo do seu currículo ou carregue um arquivo (PDF, Word, TXT)..."
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                    ></textarea>
                    <div className="absolute bottom-4 right-4 flex gap-2">
                       <label className="cursor-pointer bg-white px-3 py-2 border border-gray-200 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-50 transition shadow-sm flex items-center gap-2">
                         <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                         </svg>
                         Carregar Currículo (PDF, Word, TXT)
                         <input 
                            type="file" 
                            className="hidden" 
                            accept=".pdf,.docx,.txt" 
                            onChange={handleFileUpload} 
                            disabled={isExtracting}
                         />
                       </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Descrição da Vaga (Opcional)</label>
                  <textarea 
                    className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-sm text-gray-600"
                    placeholder="Cole aqui a descrição da vaga para uma análise personalizada..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <button 
                onClick={handleAnalyze}
                disabled={appState === AppState.LOADING || isExtracting}
                className={`w-full py-4 rounded-xl font-bold text-white transition-all transform hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-3 ${
                  appState === AppState.LOADING || isExtracting
                  ? 'bg-indigo-400 cursor-not-allowed' 
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200'
                }`}
              >
                {appState === AppState.LOADING ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analisando com IA...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                    Gerar Análise Completa
                  </>
                )}
              </button>
            </section>

            {/* Features Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { title: 'Score ATS', desc: 'Descubra se o seu currículo é legível por sistemas de triagem automáticos.', icon: '📊' },
                { title: 'Feedback de IA', desc: 'Receba insights profundos sobre suas competências e experiências.', icon: '🧠' },
                { title: 'Melhoria de Escrita', desc: 'Dicas específicas para melhorar o vocabulário e o impacto visual.', icon: '✍️' }
              ].map((f, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center">
                  <div className="text-3xl mb-3">{f.icon}</div>
                  <h4 className="font-bold text-gray-800 mb-2">{f.title}</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          analysis && <AnalysisDashboard analysis={analysis} onReset={handleReset} />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© 2024 AI Resume Analyzer Pro. Alimentado pelo Google Gemini.</p>
          <div className="mt-4 flex justify-center gap-6">
            <a href="#" className="hover:text-indigo-600 transition">Termos de Uso</a>
            <a href="#" className="hover:text-indigo-600 transition">Privacidade</a>
            <a href="#" className="hover:text-indigo-600 transition">Contato</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
