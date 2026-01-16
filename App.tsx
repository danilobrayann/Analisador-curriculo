
import React, { useState, useMemo, useEffect } from 'react';
import { 
  ThemeProvider, 
  createTheme, 
  CssBaseline, 
  Container, 
  Box, 
  Typography, 
  Paper, 
  TextField, 
  Button, 
  AppBar, 
  Toolbar, 
  CircularProgress,
  Alert,
  Fade,
  Stack,
  useMediaQuery,
  Tab,
  Tabs,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Divider
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import InfoIcon from '@mui/icons-material/Info';
import HistoryIcon from '@mui/icons-material/History';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { AppState, ResumeAnalysis, AppView, SavedAnalysis } from './types';
import { analyzeResume } from './services/geminiService';
import AnalysisDashboard from './components/AnalysisDashboard';
import AboutPage from './components/AboutPage';
import * as mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Configuração do Worker do PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.0.379/build/pdf.worker.mjs`;

const App: React.FC = () => {
  const isSmallScreen = useMediaQuery('(max-width:600px)');
  
  const theme = useMemo(() => createTheme({
    palette: {
      mode: 'light',
      primary: { main: '#4f46e5' },
      secondary: { main: '#10b981' },
      background: { default: '#f8fafc', paper: '#ffffff' },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h3: { fontWeight: 900 },
      h4: { fontWeight: 800, letterSpacing: '-0.5px' },
      button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: { borderRadius: 12 },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 10, padding: '10px 24px' },
          containedPrimary: { boxShadow: '0 4px 14px 0 rgba(79, 70, 229, 0.39)' },
        }
      },
      MuiPaper: {
        styleOverrides: {
          root: { boxShadow: '0px 2px 8px rgba(0,0,0,0.05)' }
        }
      }
    }
  }), []);

  const [currentView, setCurrentView] = useState<AppView>('analyzer');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysis[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('resume_analyses');
    if (saved) {
      setSavedAnalyses(JSON.parse(saved));
    }
  }, [currentView]);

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
      setError('Ocorreu um erro ao processar sua análise. Verifique sua conexão e tente novamente.');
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
        extractedText = await file.text();
      } else {
        throw new Error('Formato não suportado. Use PDF, DOCX ou TXT.');
      }
      if (!extractedText.trim()) throw new Error('Documento vazio ou sem texto legível.');
      setResumeText(extractedText);
    } catch (err: any) {
      setError(err.message || 'Erro ao ler arquivo.');
    } finally {
      setIsExtracting(false);
      e.target.value = '';
    }
  };

  const deleteSaved = (id: string) => {
    const updated = savedAnalyses.filter(a => a.id !== id);
    localStorage.setItem('resume_analyses', JSON.stringify(updated));
    setSavedAnalyses(updated);
  };

  const loadSaved = (item: SavedAnalysis) => {
    setAnalysis(item.analysis);
    setAppState(AppState.RESULT);
    setCurrentView('analyzer');
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <AppBar position="sticky" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', color: 'text.primary' }}>
          <Toolbar sx={{ justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => setCurrentView('analyzer')}>
              <AnalyticsIcon sx={{ mr: 2, color: 'primary.main' }} />
              <Typography variant="h6" component="div" sx={{ fontWeight: 700 }}>
                Resume Analyzer <Box component="span" sx={{ color: 'primary.main' }}>Pro</Box>
              </Typography>
            </Box>
            
            <Tabs 
              value={currentView} 
              onChange={(_, val) => setCurrentView(val)}
              textColor="primary"
              indicatorColor="primary"
              sx={{ display: { xs: 'none', md: 'block' } }}
            >
              <Tab value="analyzer" label="Analisador" icon={<AnalyticsIcon fontSize="small" />} iconPosition="start" />
              <Tab value="history" label="Histórico" icon={<HistoryIcon fontSize="small" />} iconPosition="start" />
              <Tab value="about" label="Como Funciona" icon={<InfoIcon fontSize="small" />} iconPosition="start" />
            </Tabs>

            <Box sx={{ display: { xs: 'block', md: 'none' } }}>
              <IconButton onClick={() => setCurrentView('history')} color={currentView === 'history' ? 'primary' : 'inherit'}>
                <HistoryIcon />
              </IconButton>
              <IconButton onClick={() => setCurrentView('analyzer')} color={currentView === 'analyzer' ? 'primary' : 'inherit'}>
                <AnalyticsIcon />
              </IconButton>
              <IconButton onClick={() => setCurrentView('about')} color={currentView === 'about' ? 'primary' : 'inherit'}>
                <InfoIcon />
              </IconButton>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ flexGrow: 1 }}>
          {currentView === 'about' ? (
            <Fade in>
              <Box>
                <AboutPage onStart={() => setCurrentView('analyzer')} />
              </Box>
            </Fade>
          ) : currentView === 'history' ? (
            <Container maxWidth="md" sx={{ py: 6 }}>
               <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', mb: 4 }}>Meu Histórico</Typography>
               {savedAnalyses.length === 0 ? (
                 <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 4 }}>
                    <HistoryIcon sx={{ fontSize: 60, color: 'text.disabled', mb: 2 }} />
                    <Typography variant="h6" color="textSecondary">Nenhuma análise salva ainda.</Typography>
                    <Button sx={{ mt: 2 }} variant="outlined" onClick={() => setCurrentView('analyzer')}>Começar uma nova</Button>
                 </Paper>
               ) : (
                 <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
                    <List disablePadding>
                      {savedAnalyses.map((item, idx) => (
                        <React.Fragment key={item.id}>
                          <ListItem sx={{ py: 2 }}>
                            <ListItemText 
                              primary={item.label} 
                              secondary={`${item.date} • Score: ${item.analysis.score}/100`}
                              primaryTypographyProps={{ fontWeight: 700 }}
                            />
                            <ListItemSecondaryAction>
                              <IconButton edge="end" color="primary" onClick={() => loadSaved(item)} sx={{ mr: 1 }}>
                                <VisibilityIcon />
                              </IconButton>
                              <IconButton edge="end" color="error" onClick={() => deleteSaved(item.id)}>
                                <DeleteIcon />
                              </IconButton>
                            </ListItemSecondaryAction>
                          </ListItem>
                          {idx < savedAnalyses.length - 1 && <Divider />}
                        </React.Fragment>
                      ))}
                    </List>
                 </Paper>
               )}
            </Container>
          ) : (
            <Container maxWidth="lg" sx={{ py: 6 }}>
              {appState === AppState.RESULT && analysis ? (
                <Fade in>
                  <Box>
                    <AnalysisDashboard analysis={analysis} onReset={() => setAppState(AppState.IDLE)} />
                  </Box>
                </Fade>
              ) : (
                <Box sx={{ maxWidth: 800, mx: 'auto' }}>
                  <Box sx={{ textAlign: 'center', mb: 6 }}>
                    <Typography variant="h4" gutterBottom color="textPrimary">
                      Analise seu currículo com <Box component="span" sx={{ color: 'primary.main' }}>IA de Elite</Box>
                    </Typography>
                    <Typography variant="body1" color="textSecondary" sx={{ maxWidth: 600, mx: 'auto' }}>
                      Obtenha feedback instantâneo e otimize seu perfil para vencer os filtros ATS das empresas.
                    </Typography>
                  </Box>

                  <Paper sx={{ p: { xs: 2, sm: 4 }, borderRadius: 4 }}>
                    <Stack spacing={4}>
                      {error && <Alert severity="error">{error}</Alert>}
                      
                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Texto do seu Currículo</Typography>
                          {isExtracting && <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><CircularProgress size={14} /><Typography variant="caption" color="primary">Lendo arquivo...</Typography></Box>}
                        </Box>
                        <TextField
                          fullWidth
                          multiline
                          rows={8}
                          variant="outlined"
                          placeholder="Cole aqui ou carregue um arquivo..."
                          value={resumeText}
                          onChange={(e) => setResumeText(e.target.value)}
                          sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.default' } }}
                        />
                        <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'flex-end' }}>
                          <Button
                            component="label"
                            variant="outlined"
                            startIcon={<CloudUploadIcon />}
                            disabled={isExtracting}
                            size="small"
                          >
                            Carregar PDF / Word
                            <input type="file" hidden accept=".pdf,.docx,.txt" onChange={handleFileUpload} />
                          </Button>
                        </Box>
                      </Box>

                      <Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>Descrição da Vaga (Opcional)</Typography>
                        <TextField
                          fullWidth
                          multiline
                          rows={3}
                          variant="outlined"
                          placeholder="Cole a descrição da vaga para uma análise personalizada e match técnico..."
                          value={jobDescription}
                          onChange={(e) => setJobDescription(e.target.value)}
                          sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.default' } }}
                        />
                      </Box>

                      <Button
                        fullWidth
                        variant="contained"
                        size="large"
                        startIcon={appState === AppState.LOADING ? <CircularProgress size={20} color="inherit" /> : <AutoFixHighIcon />}
                        disabled={appState === AppState.LOADING || isExtracting}
                        onClick={handleAnalyze}
                        sx={{ py: 2 }}
                      >
                        {appState === AppState.LOADING ? 'Analisando perfil...' : 'Gerar Diagnóstico Completo'}
                      </Button>
                    </Stack>
                  </Paper>
                </Box>
              )}
            </Container>
          )}
        </Box>

        <Box component="footer" sx={{ py: 4, bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider', mt: 'auto' }}>
          <Container maxWidth="lg">
            <Typography variant="body2" color="textSecondary" align="center">
              © 2024 AI Resume Analyzer Pro | Desenvolvido com Google Gemini
            </Typography>
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default App;
