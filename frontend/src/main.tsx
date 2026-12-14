import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AnalysisProvider } from './hooks/useAnalysis';
import './index.css';
createRoot(document.getElementById('root')!).render(<BrowserRouter><AnalysisProvider><App /></AnalysisProvider></BrowserRouter>);
