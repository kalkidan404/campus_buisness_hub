import { BrowserRouter } from 'react-router-dom';
import { AppHeader, Footer } from './components/Shell';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AppRoutes } from './routes';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="cbh-app-shell">
              <a href="#main-content" className="cbh-skip-link">
                Skip to content
              </a>
              <AppHeader />
              <main id="main-content" className="cbh-main">
                <AppRoutes />
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
