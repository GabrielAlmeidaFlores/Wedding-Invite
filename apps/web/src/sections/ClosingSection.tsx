import { useWeddingSite } from '@/hooks/use-wedding-site';
import { useReveal } from '@/hooks/use-reveal';

export function ClosingSection() {
  const wedding = useWeddingSite();
  const ref = useReveal<HTMLElement>();

  return (
    <section className="closing" aria-labelledby="closing-title" ref={ref}>
      <div className="closing-letter">
        <img
          className="closing-letter-frame"
          src="/images/elementos/carta-moldura.jpg"
          alt=""
          decoding="async"
          loading="lazy"
        />
        <div className="closing-letter-body">
          <p id="closing-title" className="closing-letter-text">
            {wedding.closing.line1}
          </p>
          <p className="closing-letter-signoff">Com amor,</p>
          <p className="closing-letter-names">
            {wedding.bride} & {wedding.groom}
          </p>
        </div>
      </div>
    </section>
  );
}
