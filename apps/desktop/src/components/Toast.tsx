import { createPortal } from 'react-dom';
import './Toast.css';

interface ToastProps {
  message: string;
  visible: boolean;
}

export function Toast({ message, visible }: ToastProps) {
  return createPortal(
    <div className={`toast ${visible ? 'toast--visible' : ''}`}>
      {message}
    </div>,
    document.body
  );
}
