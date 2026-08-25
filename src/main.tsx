import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { validateDataConsistency } from './data/validation';

// Run system data consistency check
const consistencyReport = validateDataConsistency();
if (!consistencyReport.passed) {
  console.error('[PAIP NRW DATA VALIDATION FAILED]', consistencyReport.errors);
} else {
  console.log('[PAIP NRW DATA VALIDATION PASSED]', consistencyReport);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
