import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible native <dialog> modal following modern HTML top-layer semantics.
 */
export function InfoModal({ isOpen, title, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  return (
    <dialog ref={dialogRef} aria-labelledby={titleId}>
      <div style={{ padding: '1.35rem 1.5rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '0.85rem',
          }}
        >
          <h1 id={titleId} style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>
            {title}
          </h1>
          <button
            type="button"
            className="btn btn-outline btn-compact"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </dialog>
  );
}
