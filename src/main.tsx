import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { FirebaseProvider } from './context/FirebaseContext.tsx';
import './index.css';

if (localStorage.getItem('did_clear_v2') !== 'true') {
  localStorage.clear();
  localStorage.setItem('did_clear_v2', 'true');
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FirebaseProvider>
      <App />
    </FirebaseProvider>
  </StrictMode>,
);
