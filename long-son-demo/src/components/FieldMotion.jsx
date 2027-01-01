import { useEffect } from 'react';

export default function FieldMotion() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('field-arrive');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.archive-frame-card, .trip-builder__stops li, .story-step__folio').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return null;
}
