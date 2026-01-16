
import React from 'react';
import { 
  Box, 
  Container, 
  Typography, 
  Grid, 
  Paper, 
  Button, 
  Stack, 
  Avatar,
  Divider
} from '@mui/material';
import PsychologyIcon from '@mui/icons-material/Psychology';
import SpeedIcon from '@mui/icons-material/Speed';
import SecurityIcon from '@mui/icons-material/Security';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

interface AboutPageProps {
  onStart: () => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ onStart }) => {
  return (
    <Box sx={{ pb: 10 }}>
      {/* Hero Section Description */}
      <Box sx={{ 
        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', 
        color: 'white', 
        py: { xs: 8, md: 12 }, 
        borderRadius: { xs: 0, md: 4 },
        mb: 8,
        textAlign: 'center'
      }}>
        <Container maxWidth="md">
          <Typography variant="h3" sx={{ fontWeight: 900, mb: 2, letterSpacing: '-1px' }}>
            Sua porta de entrada para o próximo nível profissional
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400, mb: 4 }}>
            Entenda como nossa tecnologia de Inteligência Artificial transforma currículos comuns em currículos magnéticos para recrutadores.
          </Typography>
          <Button 
            variant="contained" 
            size="large" 
            onClick={onStart}
            sx={{ 
              bgcolor: 'white', 
              color: 'primary.main', 
              '&:hover': { bgcolor: '#f8fafc' },
              px: 6,
              py: 1.5,
              fontSize: '1.1rem'
            }}
          >
            Começar Agora Grátis
          </Button>
        </Container>
      </Box>

      <Container maxWidth="lg">
        {/* Como Funciona */}
        <Box sx={{ mb: 10 }}>
          <Typography variant="h4" align="center" sx={{ fontWeight: 800, mb: 6 }}>
            Como Funciona o Processo?
          </Typography>
          <Grid container spacing={4}>
            {[
              { 
                icon: <AssignmentTurnedInIcon sx={{ fontSize: 40 }} />, 
                title: "1. Envio do Documento", 
                desc: "Aceitamos PDF, Word ou Texto simples. Nossa engine extrai cada detalhe da sua trajetória." 
              },
              { 
                icon: <PsychologyIcon sx={{ fontSize: 40 }} />, 
                title: "2. Análise Cognitiva IA", 
                desc: "O Gemini Pro analisa a semântica, o tom de voz e a relevância técnica das suas conquistas." 
              },
              { 
                icon: <SpeedIcon sx={{ fontSize: 40 }} />, 
                title: "3. Score ATS", 
                desc: "Calculamos a probabilidade de você passar pelos filtros automáticos das grandes empresas." 
              }
            ].map((step, idx) => (
              <Grid item xs={12} md={4} key={idx}>
                <Paper sx={{ p: 4, height: '100%', textAlign: 'center', transition: '0.3s', '&:hover': { transform: 'translateY(-5px)' } }}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 70, height: 70, mx: 'auto', mb: 3 }}>
                    {step.icon}
                  </Avatar>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>{step.title}</Typography>
                  <Typography variant="body2" color="textSecondary">{step.desc}</Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* O que é ATS Section */}
        <Grid container spacing={6} alignItems="center" sx={{ mb: 10 }}>
          <Grid item xs={12} md={6}>
            <Box component="img" 
              src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&q=80&w=800" 
              sx={{ width: '100%', borderRadius: 4, boxShadow: '0 20px 40px rgba(0,0,0,0.1)' }} 
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="h4" sx={{ fontWeight: 800, mb: 3 }}>O que é um Sistema ATS?</Typography>
            <Typography variant="body1" paragraph color="textSecondary">
              ATS (Applicant Tracking System) é o software que 99% das empresas da Fortune 500 utilizam para filtrar candidatos antes mesmo de um humano ver o currículo.
            </Typography>
            <Typography variant="body1" paragraph color="textSecondary">
              Muitos candidatos excelentes são descartados porque seus currículos não possuem as palavras-chave corretas ou formatação legível para essas máquinas. **Nossa ferramenta resolve exatamente isso.**
            </Typography>
            <Stack spacing={2} sx={{ mt: 3 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <CheckCircleIcon color="primary" />
                <Typography variant="body2">Otimização de palavras-chave baseada na descrição da vaga.</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <CheckCircleIcon color="primary" />
                <Typography variant="body2">Dicas de formatação para leitura digital.</Typography>
              </Box>
            </Stack>
          </Grid>
        </Grid>

        {/* FAQ/Privacy */}
        <Paper sx={{ p: 6, bgcolor: 'grey.50', borderRadius: 4 }}>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: 2 }}>
            <HelpOutlineIcon color="primary" /> Perguntas Frequentes
          </Typography>
          <Divider sx={{ my: 3 }} />
          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>Meus dados estão seguros?</Typography>
              <Typography variant="body2" color="textSecondary">
                Sim. Não armazenamos o texto do seu currículo em nenhum banco de dados permanente. O processamento é feito em tempo real via API do Google Gemini.
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>A análise é gratuita?</Typography>
              <Typography variant="body2" color="textSecondary">
                Sim, este projeto utiliza o modelo Gemini-3-Flash para fornecer análises rápidas e precisas sem custo para o usuário final.
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
};

const CheckCircleIcon = ({ color }: { color: string }) => (
  <Box component="svg" sx={{ width: 24, height: 24, color: `${color}.main` }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </Box>
);

export default AboutPage;
