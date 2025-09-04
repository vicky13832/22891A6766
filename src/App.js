import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, AppBar, Toolbar, Typography, Button, Container } from '@mui/material';

import { URLShortenerPage } from './components/URLShortenerPage';
import { StatisticsPage } from './components/StatisticsPage';
import { RedirectHandler } from './components/RedirectHandler';
import { URLService } from './services/urlService';
import { Logger } from './middleware/logger';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
  },
});

const logger = new Logger();
const urlService = new URLService(logger);

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              URL Shortener
            </Typography>
            <Button color="inherit" component={Link} to="/">
              Home
            </Button>
            <Button color="inherit" component={Link} to="/stats">
              Statistics
            </Button>
          </Toolbar>
        </AppBar>
        
        <Container sx={{ mt: 3 }}>
          <Routes>
            <Route 
              path="/" 
              element={<URLShortenerPage urlService={urlService} logger={logger} />} 
            />
            <Route 
              path="/stats" 
              element={<StatisticsPage urlService={urlService} logger={logger} />} 
            />
            <Route 
              path="/:shortCode" 
              element={<RedirectHandler urlService={urlService} logger={logger} />} 
            />
          </Routes>
        </Container>
      </Router>
    </ThemeProvider>
  );
}

export default App;