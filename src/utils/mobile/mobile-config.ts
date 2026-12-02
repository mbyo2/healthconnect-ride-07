
/**
 * Utility functions for mobile app specific configurations
 */

import { Capacitor } from '@capacitor/core';

// Check if the app is running in a native mobile environment
export const isNativeMobile = () => {
  return Capacitor.isNativePlatform();
};

// Check the platform (iOS, Android, or web)
export const getPlatform = () => {
  return Capacitor.getPlatform();
};

// Get device info
export const getDeviceInfo = async () => {
  if (isNativeMobile()) {
    const { Device } = await import('@capacitor/device');
    return Device.getInfo();
  }
  return null;
};

// Check if running on iOS
export const isIOS = () => {
  return Capacitor.getPlatform() === 'ios';
};

// Check if running on Android
export const isAndroid = () => {
  return Capacitor.getPlatform() === 'android';
};

// Initialize mobile-specific features
export const initializeMobileFeatures = async () => {
  if (!isNativeMobile()) return;
  
  try {
    // Initialize splash screen with fade
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide({
      fadeOutDuration: 500
    });

    // Conditionally initialize status bar if the dependency exists
    try {
      if (window.StatusBar || (window as any).cordova?.plugins?.statusbar) {
        // Set background color using native StatusBar if available
        const StatusBar = window.StatusBar || (window as any).cordova?.plugins?.statusbar;
        if (StatusBar) {
          StatusBar.backgroundColorByHexString('#ffffff');
          StatusBar.styleDefault();
        }
      } else {
        // Try to use Capacitor Status Bar if available
        const statusBarModule = await import('@capacitor/status-bar').catch(() => null);
        if (statusBarModule) {
          const { StatusBar } = statusBarModule;
          await StatusBar.setBackgroundColor({ color: '#ffffff' });
          await StatusBar.setStyle({ style: 'dark' });
        }
      }
    } catch (statusBarError) {
      console.warn('Status bar plugin not available:', statusBarError);
    }

    // Deep links: route https://doc0clock.online links (Android App Links /
    // iOS Universal Links) and dococlockzm:// OAuth returns into the SPA
    // instead of leaving the WebView on its previous screen.
    try {
      const { App } = await import('@capacitor/app');
      await App.addListener('appUrlOpen', ({ url }) => {
        try {
          const parsed = new URL(url);
          const isWebLink = parsed.protocol === 'https:' &&
            (parsed.hostname === 'doc0clock.online' || parsed.hostname === 'www.doc0clock.online');
          const isSchemeLink = parsed.protocol === 'dococlockzm:';
          if (isWebLink || isSchemeLink) {
            const target = `${parsed.pathname}${parsed.search}${parsed.hash}`;
            window.history.pushState({}, '', target);
            window.dispatchEvent(new PopStateEvent('popstate'));
          }
        } catch {
          // Ignore malformed deep-link URLs
        }
      });
    } catch (appError) {
      console.warn('App plugin not available:', appError);
    }
  } catch (error) {
    console.error('Error initializing mobile features:', error);
  }
};

// Add global typings for StatusBar for Cordova compatibility
declare global {
  interface Window {
    StatusBar?: {
      backgroundColorByHexString: (color: string) => void;
      styleDefault: () => void;
      styleLightContent: () => void;
    };
  }
}
