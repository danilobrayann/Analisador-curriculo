
import React from 'react';
import { ResumeAnalysis } from '../types';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell 
} from 'recharts';

interface AnalysisDashboardProps {
  analysis: ResumeAnalysis;
  onReset: () => void;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ analysis, onReset }) => {
  const skillData = [
    { subject: 'Técnico', A: Math.min(analysis.skills.technical.length * 15, 100) },
    { subject: 'Soft Skills', A: Math.min(analysis.skills.soft.length * 20, 100) },
    { subject: 'ATS', A: analysis.atsCompatibility.score },
    { subject: 'Relevância', A: analysis.score },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 50) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-center border-b pb-4">
        <h2 className="text-2xl font-bold text-gray-800">Resultado da Análise</h2>
        <button 
          onClick={onReset}
          className="text-indigo-600 hover:text-indigo-800 font-medium text-sm flex items-center gap-1"
        >
          <span>&larr;</span> Analisar outro currículo
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Score Circle */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
          <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Pontuação Geral</span>
          <div className={`w-32 h-32 rounded-full flex items-center justify-center border-8 border-gray-50 ${getScoreBg(analysis.score)}`}>
            <span className={`text-4xl font-bold ${getScoreColor(analysis.score)}`}>{analysis.score}</span>
          </div>
          <p className="mt-4 text-gray-600 text-sm">{analysis.summary}</p>
        </div>

        {/* Radar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 md:col-span-2 h-[300px]">
          <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4 block">Distribuição de Perfil</span>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Radar name="Currículo" dataKey="A" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.6} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Strengths and Weaknesses */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-green-500">✓</span> Pontos Fortes
            </h3>
            <ul className="space-y-3">
              {analysis.strengths.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-gray-600 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="text-red-500">⚠</span> Pontos a Melhorar
            </h3>
            <ul className="space-y-3">
              {analysis.weaknesses.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-gray-600 text-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Skills and Recommendations */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Habilidades Identificadas</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {analysis.skills.technical.map((s, i) => (
                <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-medium">
                  {s}
                </span>
              ))}
              {analysis.skills.soft.map((s, i) => (
                <span key={i} className="px-3 py-1 bg-teal-50 text-teal-700 rounded-full text-xs font-medium">
                  {s}
                </span>
              ))}
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg text-white">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span>💡</span> Recomendações do Expert AI
            </h3>
            <ul className="space-y-3">
              {analysis.recommendations.map((item, idx) => (
                <li key={idx} className="flex items-start gap-3 text-indigo-50 text-sm">
                  <span className="font-bold text-indigo-200">{idx + 1}.</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ATS Details */}
      <div className="bg-gray-900 p-8 rounded-2xl text-white">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h3 className="text-xl font-bold mb-2">Compatibilidade ATS</h3>
            <p className="text-gray-400 text-sm">Sistemas de Rastreamento de Candidatos (ATS) são usados por 90% das grandes empresas.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="block text-2xl font-bold">{analysis.atsCompatibility.score}%</span>
              <span className="text-xs text-gray-400 uppercase tracking-widest">Score de Leitura</span>
            </div>
            <div className="w-16 h-16 rounded-full border-4 border-indigo-500 flex items-center justify-center text-indigo-400 font-bold">
              AI
            </div>
          </div>
        </div>
        
        {analysis.atsCompatibility.issues.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analysis.atsCompatibility.issues.map((issue, idx) => (
              <div key={idx} className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 flex items-center gap-3">
                <span className="text-yellow-500">!</span>
                <span className="text-sm text-gray-300">{issue}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisDashboard;
