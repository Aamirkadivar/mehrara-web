import { useEffect } from 'react';
import { X } from 'lucide-react';

interface LightboxProps {
  src: string;
  alt: string;
  caption?: string;
  onClose: () => void;
}

export function LightboxModal({ src, alt, caption, onClose }: LightboxProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '1rem' }}>
          <strong style={{ fontSize: '0.95rem' }}>{alt}</strong>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="plate-frame" style={{ padding: '1rem' }}>
          <img src={src} alt={alt} style={{ maxHeight: '72vh', width: 'auto' }} />
        </div>
        {caption && (
          <p style={{ margin: '0.85rem 0 0', fontSize: '0.9rem', lineHeight: 1.65, color: 'var(--ink-soft)' }}>
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
