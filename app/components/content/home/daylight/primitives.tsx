import {
  type ElementType,
  type ReactNode,
  type CSSProperties,
  Fragment,
} from 'react';

type RevealProps = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** step-settle direction */
  effect?: 'rise' | 'left' | 'right' | 'clip';
  /** stagger index (multiplied into the CSS delay) */
  i?: number;
  style?: CSSProperties;
};

/** Rises into a fixed reading frame once in view (class toggled by Scene). */
export function Reveal({ as, children, className = '', effect = 'rise', i, style }: RevealProps) {
  const Tag = (as ?? 'div') as ElementType;
  const mod =
    effect === 'left' ? ' dl-reveal--left' : effect === 'right' ? ' dl-reveal--right' : effect === 'clip' ? ' dl-reveal--clip' : '';
  return (
    <Tag
      data-reveal=""
      className={`dl-reveal${mod} ${className}`}
      style={i != null ? ({ ...style, ['--i' as string]: i } as CSSProperties) : style}
    >
      {children}
    </Tag>
  );
}

/**
 * A tabular figure that settles like a split-flap board when it enters view.
 * Each glyph rolls up on a short stagger. Purely presentational; the trigger is
 * the ancestor gaining `.is-in` (added by Scene when the figure's Reveal enters).
 */
export function Figure({ value, className = '' }: { value: string; className?: string }) {
  const chars = Array.from(value);
  return (
    <span className={`dl-flip ${className}`} aria-label={value} role="text">
      {chars.map((ch, idx) => (
        <Fragment key={idx}>
          <span aria-hidden="true" style={{ ['--d' as string]: idx } as CSSProperties}>
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        </Fragment>
      ))}
    </span>
  );
}

/** Dashed leader-line annotation label. */
export function Leader({ children, node = false, className = '' }: { children: ReactNode; node?: boolean; className?: string }) {
  return <span className={`dl-leader${node ? ' dl-leader--node' : ''} ${className}`}>{children}</span>;
}
