// Chi dang ky service worker o ban build (npm run build). Luc dev khong dang ky de tranh cache trang cu.
export function registerServiceWorker() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Không đăng ký được Service Worker:', error);
    });
  });
}
