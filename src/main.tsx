
import * as React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './index.css';
import { Toaster } from 'sonner';
import { AppFeedbackProvider } from '@/components/feedback/AppFeedback';
import { ThemeProvider } from './hooks/use-theme';
import { LanguageProvider } from './i18n/LanguageContext';
import { LoadingScreen } from './components/LoadingScreen';
import { ErrorBoundary } from './components/ui/error-boundary';
import { safeLocalClear, safeSessionClear } from './utils/storage';
import { registerServiceWorker } from './utils/service-worker';
import { applyLegacyFixes } from './utils/legacy-compat';
import { initializeMobileFeatures } from './utils/mobile/mobile-config';

// Apply fixes for older Android/WebView compatibility
applyLegacyFixes();

// Native shell bootstrap (Capacitor): splash, status bar, deep links.
// No-op on the web — initializeMobileFeatures returns early off-native.
initializeMobileFeatures();

// Extend Window interface to include our custom properties
declare global {
  interface Window {
    appLoaded?: boolean;
  }
}

// Add a global error handler for uncaught exceptions
window.addEventListener('error', (event) => {
  if (import.meta.env.DEV) {
    console.error('Uncaught error:', event.error);
  }

  const rootElement = document.getElementById('root');
  // Only render fallback if nothing has been rendered yet
  if (rootElement && !rootElement.hasChildNodes() && !window.appLoaded) {
    renderErrorFallback(rootElement, event.error);
  }
});

// Helper to render error fallback
function renderErrorFallback(rootElement: HTMLElement, error?: Error) {
  // Clear root element first
  rootElement.innerHTML = '';

  const errorDiv = document.createElement('div');
  errorDiv.style.padding = '20px';
  errorDiv.style.maxWidth = '600px';
  errorDiv.style.margin = '100px auto';
  errorDiv.style.textAlign = 'center';
  errorDiv.style.fontFamily = 'system-ui, sans-serif';

  errorDiv.innerHTML = `
    <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; background: white; padding: 32px; border-radius: 12px; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">
      <div style="width: 48px; height: 48px; background: #3B82F6; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;">D0C</div>
      <h2 style="margin: 0; color: #002070;">Doc' O Clock</h2>
      <p style="margin: 0; color: #e11d48; font-weight: 600;">System Initialization Failed</p>
      <p style="margin: 0; color: #4b5563;">We encountered a problem while loading the application. This might be due to a temporary connection issue.</p>

      <div style="display: flex; gap: 12px; width: 100%; margin-top: 8px;">
        <button id="refresh-btn" style="flex: 1; background: #3B82F6; color: white; border: none; padding: 10px 16px; border-radius: 6px; cursor: pointer; font-weight: 600;">
          Try Again
        </button>
        <button id="clear-btn" style="flex: 1; background: #f3f4f6; color: #4b5563; border: 1px solid #d1d5db; padding: 10px 16px; border-radius: 6px; cursor: pointer; font-weight: 500;">
          Clear Cache
        </button>
      </div>
    </div>
  `;
  // Never inject raw error messages into innerHTML — could be attacker-controlled and lead to XSS.
  // Log full details to the console for developers instead.
  if (error) {
    // eslint-disable-next-line no-console
    console.error('System initialization failed:', error);
  }

  rootElement.appendChild(errorDiv);

  document.getElementById('refresh-btn')?.addEventListener('click', () => {
    window.location.reload();
  });

  document.getElementById('clear-btn')?.addEventListener('click', () => {
    safeLocalClear();
    safeSessionClear();
    window.location.reload();
  });
}

// Create an instance of the query client with optimized settings
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      gcTime: 1000 * 60 * 10, // 10 minutes
    },
  },
});

// Initialize service worker using the consolidated utility
if (import.meta.env.PROD) {
  registerServiceWorker();
}

// Add offline/online event listeners
window.addEventListener('online', () => {
  if (import.meta.env.DEV) {
    console.log('App is online');
  }
  document.dispatchEvent(new CustomEvent('app:online'));
});

window.addEventListener('offline', () => {
  if (import.meta.env.DEV) {
    console.log('App is offline');
  }
  document.dispatchEvent(new CustomEvent('app:offline'));
});

// Track render state globally to avoid re-rendering issues
let hasRendered = false;

// Simplified function to render the app
function renderApp() {
  try {
    if (hasRendered) return;

    const rootElement = document.getElementById('root');
    if (!rootElement) {
      console.error("Root element not found!");
      return;
    }

    // Clear any existing content
    rootElement.innerHTML = '';

    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <ErrorBoundary>
          <React.Suspense fallback={<LoadingScreen message="Loading Doc' O Clock..." />}>
            <QueryClientProvider client={queryClient}>
              <ThemeProvider defaultTheme="light" storageKey="doc-oclock-theme">
                <LanguageProvider>
                <AppFeedbackProvider>
                  <App />
                </AppFeedbackProvider>
                {/* Legacy Sonner toasts kept for existing call sites; new code
                    should use useAppFeedback() for app-native icon feedback. */}
                <Toaster
                  position="bottom-center"
                  toastOptions={{
                    style: {
                      zIndex: 9998,
                      borderRadius: '16px',
                      border: '1px solid #f0f0f0',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                    },
                  }}
                />
                </LanguageProvider>
              </ThemeProvider>
            </QueryClientProvider>
          </React.Suspense>
        </ErrorBoundary>
      </React.StrictMode>
    );

    hasRendered = true;
    if (import.meta.env.DEV) {
      console.log("Doc' O Clock rendered successfully");
    }
    window.appLoaded = true;
    clearTimeout(loadTimeoutId);
  } catch (error) {
    console.error("Failed to render app:", error);
    const rootElement = document.getElementById('root');
    if (rootElement) renderErrorFallback(rootElement);
  }
}

// Set a timeout to show error if app doesn't load
const loadTimeoutId = setTimeout(() => {
  if (!hasRendered && !window.appLoaded) {
    console.warn('App took too long to load');
    const rootElement = document.getElementById('root');
    if (rootElement && !rootElement.hasChildNodes()) {
      renderErrorFallback(rootElement, new Error('App initialization timeout - module loading took too long'));
    }
  }
}, 15000); // 15 second timeout

// Render immediately if the DOM is ready, otherwise wait for it
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderApp);
} else {
  renderApp();
}
