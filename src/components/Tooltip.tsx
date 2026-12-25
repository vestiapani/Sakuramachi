import { useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function Tooltip({
  label,
  position = 'top',
  children,
}: {
  label: string;
  position?: 'top' | 'bottom' | 'left';
  children: ReactNode;
}) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  const show = () => {
    if (!triggerRef.current || !label) return;
    const rect = triggerRef.current.getBoundingClientRect();
    let x = rect.left + rect.width / 2;
    let y = rect.top - 8;
    if (position === 'bottom') {
      y = rect.bottom + 8;
    } else if (position === 'left') {
      x = rect.left - 8;
      y = rect.top + rect.height / 2;
    }
    // Keep safely within viewport edges
    x = Math.max(84, Math.min(window.innerWidth - 84, x));
    setCoords({ x, y });
  };

  const hide = () => setCoords(null);

  const transform =
    position === 'bottom'
      ? 'translate(-50%, 0)'
      : position === 'left'
        ? 'translate(-100%, -50%)'
        : 'translate(-50%, -100%)';

  return (
    <span
      ref={triggerRef}
      className="inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onPointerDown={hide}
    >
      {children}
      {coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <span
            role="tooltip"
            style={{ left: coords.x, top: coords.y, transform }}
            className="pointer-events-none hidden sm:block fixed z-[9999] whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#16111E] border border-[#FFB7C5]/55 text-[11px] font-medium text-[#F8F6FA] shadow-2xl"
          >
            {label}
          </span>,
          document.body
        )}
    </span>
  );
}
