type OrnamentProps = {
  variant?: 'line' | 'flower';
  src?: string;
};

export function Ornament({ variant = 'line', src = '/images/elementos/flor1.svg' }: OrnamentProps) {
  if (variant === 'flower') {
    return (
      <img
        className="ornament ornament-flower"
        src={src}
        alt=""
        aria-hidden="true"
        decoding="async"
        loading="lazy"
      />
    );
  }

  return (
    <div className="ornament" aria-hidden="true">
      <span />
    </div>
  );
}
