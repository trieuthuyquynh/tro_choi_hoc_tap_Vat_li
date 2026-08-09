import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface FormulaProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const Formula: React.FC<FormulaProps> = ({ math, block = false, className = '' }) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      try {
        // Làm sạch chuỗi math nếu có chứa $ bao quanh
        const cleanMath = math.replace(/^\$+|\$+$/g, '').trim();
        katex.render(cleanMath, containerRef.current, {
          displayMode: block,
          throwOnError: false,
        });
      } catch (err) {
        if (containerRef.current) {
          containerRef.current.innerText = math;
        }
      }
    }
  }, [math, block]);

  return <span ref={containerRef} className={`inline-block select-none ${className}`} />;
};

// Component tiện ích để tự động phát hiện và render các đoạn text có chứa công thức $...$
export const PhysicsText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  if (!text) return null;

  // Tách text bởi dấu $...$
  const parts = text.split(/(\$[^$]+\$)/g);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith('$') && part.endsWith('$')) {
          const math = part.slice(1, -1);
          return <Formula key={index} math={math} />;
        }
        return <span key={index}>{part}</span>;
      })}
    </span>
  );
};
