import { type ReactNode, useEffect, useRef } from 'react';

interface ModalFrameProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

/** Native modality supplies keyboard containment and excludes background content from AT. */
export function ModalFrame({ label, onClose, children, className = '' }: ModalFrameProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      requestAnimationFrame(() => {
        if (!dialog.open && opener instanceof HTMLElement && opener.isConnected) opener.focus();
      });
    };
  }, []);

  return (
    <dialog ref={ref} aria-label={label} className={`modal-frame ${className}`}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      {children}
    </dialog>
  );
}
