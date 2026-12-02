import { Ornament } from '@/components/Ornament';

type SectionHeadingProps = {
  eyebrow?: string;
  title?: string;
  lede?: string;
  align?: 'start' | 'center';
  titleId: string;
  ornament?: 'line' | 'flower' | 'none';
  ornamentSrc?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = 'start',
  titleId,
  ornament = 'line',
  ornamentSrc,
}: SectionHeadingProps) {
  return (
    <div className={align === 'center' ? 'heading heading-center' : 'heading'}>
      {ornament === 'none' ? null : <Ornament variant={ornament} src={ornamentSrc} />}
      {eyebrow ? (
        <p className="eyebrow" id={title ? undefined : titleId}>
          {eyebrow}
        </p>
      ) : null}
      {title ? <h3 id={titleId}>{title}</h3> : null}
      {lede ? <p className="lede">{lede}</p> : null}
    </div>
  );
}
