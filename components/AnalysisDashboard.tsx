
import React, { useState, useRef } from 'react';
import { 
  Box, 
  Grid, 
  Typography, 
  Paper, 
  Button, 
  Divider, 
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Stack,
  useTheme,
  useMediaQuery,
  Snackbar,
  Alert,
  CircularProgress,
  Avatar
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoIcon from '@mui/icons-material/Info';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import DownloadIcon from '@mui/icons-material/Download';
import PsychologyIcon from '@mui/icons-material/Psychology';
import { ResumeAnalysis, SavedAnalysis, ATSIssue } from '../types';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis,
  ResponsiveContainer, 
  Tooltip as RechartsTooltip 
} from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface AnalysisDashboardProps {
  analysis: ResumeAnalysis;
  onReset: () => void;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <Paper 
        elevation={4} 
        sx={{ 
          p: 1.5, 
          border: '1px solid', 
          borderColor: 'primary.main',
          bgcolor: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(4px)'
        }}
      >
        <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
          {payload[0].payload.subject}
        </Typography>
        <Typography variant="h6" sx={{ color: 'primary.main', fontWeight: 900 }}>
          {payload[0].value}%
        </Typography>
      </Paper>
    );
  }
  return null;
};

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ analysis, onReset }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isOptimizedExporting, setIsOptimizedExporting] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);
  const optimizedResumeRef = useRef<HTMLDivElement>(null);

  const chartData = [
    { subject: 'Técnico', A: Math.min(analysis.skills.technical.length * 15, 100) },
    { subject: 'Soft Skills', A: Math.min(analysis.skills.soft.length * 20, 100) },
    { subject: 'ATS Score', A: analysis.atsCompatibility.score },
    { subject: 'Geral', A: analysis.score },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return theme.palette.success.main;
    if (score >= 50) return theme.palette.warning.main;
    return theme.palette.error.main;
  };

  const getSeverityIcon = (severity: string) => {
    switch(severity) {
      case 'high': return <ErrorIcon sx={{ color: 'error.main' }} />;
      case 'medium': return <WarningAmberIcon sx={{ color: 'warning.main' }} />;
      case 'low': return <InfoIcon sx={{ color: 'info.main' }} />;
      default: return <InfoIcon />;
    }
  };

  const handleSave = () => {
    const saved: SavedAnalysis[] = JSON.parse(localStorage.getItem('resume_analyses') || '[]');
    const newEntry: SavedAnalysis = {
      id: Date.now().toString(),
      date: new Date().toLocaleString('pt-BR'),
      label: analysis.summary.substring(0, 40) + '...',
      analysis
    };
    saved.unshift(newEntry);
    localStorage.setItem('resume_analyses', JSON.stringify(saved.slice(0, 10)));
    setSnackbarMessage('Análise salva com sucesso no histórico!');
    setShowSnackbar(true);
  };

  const handleExportAnalysisPDF = async () => {
    if (!dashboardRef.current) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(dashboardRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#f4f6f8'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Analise_Completa_${Date.now()}.pdf`);
      setSnackbarMessage('Relatório de análise exportado!');
      setShowSnackbar(true);
    } catch (err) {
      setSnackbarMessage('Erro ao gerar PDF da análise.');
      setShowSnackbar(true);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportOptimizedPDF = async () => {
    if (!optimizedResumeRef.current) return;
    setIsOptimizedExporting(true);
    try {
      const element = optimizedResumeRef.current;
      const originalStyle = element.style.display;
      element.style.display = 'block';
      element.style.position = 'absolute';
      element.style.left = '-9999px';
      element.style.top = '0';

      const canvas = await html2canvas(element, {
        scale: 4, // Ultra-high resolution
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        width: 794,
      });

      element.style.display = originalStyle;

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Curriculo_Otimizado_${Date.now()}.pdf`);
      
      setSnackbarMessage('Currículo PDF exportado com sucesso!');
      setShowSnackbar(true);
    } catch (err) {
      console.error(err);
      setSnackbarMessage('Erro ao exportar currículo.');
      setShowSnackbar(true);
    } finally {
      setIsOptimizedExporting(false);
    }
  };

  const handleCopyOptimized = () => {
    navigator.clipboard.writeText(analysis.optimizedResume);
    setSnackbarMessage('Currículo copiado!');
    setShowSnackbar(true);
  };

  const generateExecutiveDiagnosis = () => {
    const s = analysis.strengths.slice(0, 3).join(', ');
    const w = analysis.weaknesses.slice(0, 3).join(', ');
    return `Seu perfil demonstra excelência em ${s}. Para maximizar sua aprovação, foque em ajustar ${w}.`;
  };

  const formatOptimizedResume = (text: string) => {
    return text.split('\n').map((line, i) => {
      const trimmedLine = line.trim();
      if (line.startsWith('# ')) {
        return <Typography key={i} sx={{ fontWeight: 800, fontSize: '18pt', textAlign: 'center', mb: 2, color: '#000', textTransform: 'uppercase', fontFamily: '"Times New Roman", serif' }}>{line.replace('# ', '')}</Typography>;
      }
      if (line.startsWith('## ')) {
        return <Typography key={i} sx={{ fontWeight: 700, fontSize: '12pt', mb: 1, mt: 2, borderBottom: '1px solid #000', color: '#000', textTransform: 'uppercase', fontFamily: '"Times New Roman", serif' }}>{line.replace('## ', '')}</Typography>;
      }
      if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
        return (
          <Box key={i} sx={{ display: 'flex', ml: 4, mb: 0.5 }}>
            <Typography sx={{ mr: 1, fontSize: '11pt', fontFamily: '"Times New Roman", serif' }}>•</Typography>
            <Typography sx={{ fontSize: '11pt', color: '#000', textAlign: 'justify', fontFamily: '"Times New Roman", serif' }}>{line.replace(/^[* -]+/, '')}</Typography>
          </Box>
        );
      }
      
      const parts = line.split(/(\*\*.*?\*\*)/);
      return (
        <Typography key={i} sx={{ fontSize: '11pt', color: '#000', mb: 1, textAlign: 'justify', fontFamily: '"Times New Roman", serif', minHeight: trimmedLine === '' ? '11pt' : 'auto' }}>
          {parts.map((part, j) => 
            part.startsWith('**') && part.endsWith('**') 
              ? <strong key={j} style={{ fontWeight: 700 }}>{part.slice(2, -2)}</strong> 
              : part
          )}
        </Typography>
      );
    });
  };

  return (
    <Box>
      <Box sx={{ 
        mb: 4, 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' }, 
        gap: 2,
        justifyContent: 'space-between', 
        alignItems: { xs: 'flex-start', sm: 'center' } 
      }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>Diagnóstico de Currículo</Typography>
          <Typography variant="body2" color="textSecondary">Resultados da análise via Gemini AI</Typography>
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: '100%', sm: 'auto' } }}>
          <Button 
            variant="contained" 
            startIcon={isExporting ? <CircularProgress size={20} color="inherit" /> : <PictureAsPdfIcon />}
            onClick={handleExportAnalysisPDF}
            disabled={isExporting}
            color="primary"
          >
            Exportar Análise Completa
          </Button>
          <Button variant="outlined" color="secondary" startIcon={<SaveIcon />} onClick={handleSave}>Salvar Análise</Button>
          <Button variant="outlined" startIcon={<ArrowBackIcon />} onClick={onReset}>Nova Análise</Button>
        </Stack>
      </Box>

      <Box ref={dashboardRef} sx={{ p: { xs: 0, md: 3 }, bgcolor: '#f4f6f8', borderRadius: 4 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Card sx={{ height: '100%', borderRadius: 4, display: 'flex', flexDirection: 'column', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="overline" color="textSecondary" sx={{ fontWeight: 700 }}>Score de Mercado</Typography>
                <Box sx={{ my: 3, display: 'flex', justifyContent: 'center', alignItems: 'baseline' }}>
                  <Typography variant="h2" sx={{ fontWeight: 900, color: getScoreColor(analysis.score) }}>{analysis.score}</Typography>
                  <Typography variant="h6" sx={{ color: 'text.disabled', ml: 1 }}>/100</Typography>
                </Box>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>"{analysis.summary}"</Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={8}>
            <Paper sx={{ p: 3, height: '100%', borderRadius: 4, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 2 }}>Força do Perfil (%)</Typography>
              <Box sx={{ width: '100%', height: 320 }}>
                <ResponsiveContainer>
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} />
                    <Radar dataKey="A" stroke={theme.palette.primary.main} fill={theme.palette.primary.main} fillOpacity={0.6} />
                    <RechartsTooltip content={<CustomTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 4, bgcolor: 'primary.50', display: 'flex', alignItems: 'center', gap: 3, border: '1px solid', borderColor: 'primary.100' }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56, boxShadow: 3 }}><PsychologyIcon fontSize="large" /></Avatar>
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main', textTransform: 'uppercase', letterSpacing: 1 }}>Resumo Executivo</Typography>
                <Typography variant="body1" sx={{ fontStyle: 'italic', fontWeight: 500, color: 'text.primary' }}>"{generateExecutiveDiagnosis()}"</Typography>
              </Box>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}><CheckCircleIcon color="success" /> Pontos Fortes</Typography>
              {analysis.strengths.map((s, i) => <Typography key={i} variant="body2" sx={{ mb: 1, display: 'flex', gap: 1 }}><span>•</span> {s}</Typography>)}
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}><ErrorIcon color="error" /> Áreas Críticas</Typography>
              {analysis.weaknesses.map((w, i) => <Typography key={i} variant="body2" sx={{ mb: 1, display: 'flex', gap: 1 }}><span>•</span> {w}</Typography>)}
            </Paper>
          </Grid>

          <Grid item xs={12}>
            <Box sx={{ p: 4, borderRadius: 4, background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`, color: 'white' }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 3, display: 'flex', alignItems: 'center', gap: 2 }}><LightbulbIcon /> Recomendações Estratégicas</Typography>
              <Grid container spacing={2}>
                {analysis.recommendations.map((rec, i) => (
                  <Grid item xs={12} md={6} key={i}>
                    <Paper sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>{rec}</Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* SEÇÃO CURRÍCULO OTIMIZADO */}
      <Box sx={{ mt: 8 }}>
        <Paper sx={{ p: { xs: 3, md: 6 }, borderRadius: 4, border: '2px dashed', borderColor: 'primary.light', bgcolor: '#fdfdfd' }}>
          <Stack direction={{ xs: 'column', lg: 'row' }} justifyContent="space-between" alignItems="center" spacing={3} sx={{ mb: 5 }}>
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 900, color: 'primary.main', display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <AutoFixHighIcon /> Novo Currículo (Otimizado para ATS)
              </Typography>
              <Typography variant="body2" color="textSecondary">Esta versão garante 100% de compatibilidade com sistemas de triagem digital.</Typography>
            </Box>
            <Stack direction="row" spacing={2} sx={{ width: { xs: '100%', sm: 'auto' } }}>
              <Button 
                variant="contained" 
                color="secondary"
                startIcon={isOptimizedExporting ? <CircularProgress size={20} color="inherit" /> : <DownloadIcon />} 
                onClick={handleExportOptimizedPDF}
                disabled={isOptimizedExporting}
                sx={{ flexGrow: 1 }}
              >
                Exportar para PDF
              </Button>
              <Button variant="outlined" startIcon={<ContentCopyIcon />} onClick={handleCopyOptimized} sx={{ flexGrow: 1 }}>Copiar Texto</Button>
            </Stack>
          </Stack>
          
          <Divider sx={{ mb: 5 }} />
          
          <Box sx={{ 
            bgcolor: 'white', 
            p: { xs: 2, md: 8 }, 
            borderRadius: 1, 
            boxShadow: '0 0 40px rgba(0,0,0,0.05)',
            maxWidth: '210mm',
            mx: 'auto',
            minHeight: '297mm',
            border: '1px solid #e2e8f0'
          }}>
            {formatOptimizedResume(analysis.optimizedResume)}
          </Box>
          
          <Typography variant="caption" sx={{ mt: 3, display: 'block', textAlign: 'center', color: 'text.secondary', fontStyle: 'italic' }}>
            * Nota: O documento gerado segue os padrões de formatação mais aceitos por recrutadores globais (Google, Meta, Amazon).
          </Typography>
        </Paper>
      </Box>

      {/* TEMPLATE OCULTO PARA EXPORTAÇÃO A4 PERFEITA */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
        <div 
          ref={optimizedResumeRef} 
          style={{ 
            width: '210mm', 
            minHeight: '297mm', 
            padding: '25.4mm', // Margem padrão 1 polegada
            backgroundColor: '#ffffff', 
            color: '#000000',
            fontFamily: '"Times New Roman", Times, serif',
            boxSizing: 'border-box'
          }}
        >
          {formatOptimizedResume(analysis.optimizedResume)}
        </div>
      </div>
      
      <Snackbar open={showSnackbar} autoHideDuration={4000} onClose={() => setShowSnackbar(false)}>
        <Alert severity="success" variant="filled" sx={{ width: '100%', borderRadius: 2 }}>{snackbarMessage}</Alert>
      </Snackbar>
    </Box>
  );
};

export default AnalysisDashboard;
