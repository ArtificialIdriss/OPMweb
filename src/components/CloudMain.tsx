'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

type CloudMainProps = React.HTMLAttributes<HTMLElement> & {
  as?: keyof JSX.IntrinsicElements;
  cloudColor?: string;
  outsideBg?: string;
  radius?: number;
  border?: number;
  baseFrequency?: number;
  numOctaves?: number;
  noiseSeed?: number;
  displacementScale?: number;
  shadowOpacity?: number;
  /** NEW: force a minimum height (e.g. '140vh' or 1100) */
  minHeight?: number | string;
  /** NEW: force an exact height (e.g. '100vh' or 900) */
  height?: number | string;
};

export default function CloudMain({
  children,
  as = 'main',
  className = '',
  cloudColor = '#ffffff',
  outsideBg = '#000000',
  radius = 40,
  border = 26,
  baseFrequency = 0.011,
  numOctaves = 4,
  noiseSeed = 2025,
  displacementScale = 34,
  shadowOpacity = 0.18,
  style,
  minHeight,
  height,
  ...rest
}: CloudMainProps) {
  const Tag = as as any;
  const hostRef = useRef<HTMLElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const norm = (v?: number | string) =>
    typeof v === 'number' ? `${v}px` : v;

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSize({ w: Math.ceil(r.width), h: Math.ceil(r.height) });
  }, []);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) {
        const cr = e.contentRect;
        setSize({ w: Math.ceil(cr.width), h: Math.ceil(cr.height) });
      }
    });
    ro.observe(el as Element);
    return () => ro.disconnect();
  }, []);

  const { w, h } = size;

  const maxStroke = border * 2.2;
  const maxBlur = 10;
  const pad = Math.max(border + displacementScale + maxStroke / 2 + maxBlur + 16, 60);

  return (
    <Tag
      ref={hostRef}
      className={`relative ${className}`}
      style={{
        background: 'transparent',
        ...(height ? { height: norm(height) } : {}),
        ...(minHeight ? { minHeight: norm(minHeight) } : {}),
        ...style,
      }}
      {...rest}
    >
      {/* Outside page/background */}
      <div className="absolute inset-0" style={{ background: outsideBg, zIndex: 0 }} />

      <svg
        className="absolute inset-0"
        width="100%"
        height="100%"
        viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`}
        preserveAspectRatio="none"
        style={{ zIndex: 1, pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter id="distort" x="-50%" y="-50%" width="200%" height="200%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={baseFrequency}
              numOctaves={numOctaves}
              seed={noiseSeed}
              stitchTiles="stitch"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale={displacementScale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>

          <filter id="cloudShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="blur" />
            <feOffset dx="0" dy="3" result="off" />
            <feComponentTransfer>
              <feFuncA type="linear" slope={shadowOpacity} />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="off" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <clipPath id="innerClip">
            <rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} />
          </clipPath>
        </defs>

        {/* fluffy perimeter */}
        <g filter="url(#cloudShadow)">
          <g filter="url(#distort)">
            <rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} fill="none" stroke={cloudColor} strokeWidth={maxStroke} opacity={0.18} />
          </g>
          <g filter="url(#distort)">
            <rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} fill="none" stroke={cloudColor} strokeWidth={border * 1.65} opacity={0.28} />
          </g>
          <g filter="url(#distort)">
            <rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} fill="none" stroke={cloudColor} strokeWidth={border * 1.25} opacity={0.44} />
          </g>
          <g filter="url(#distort)">
            <rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} fill="none" stroke={cloudColor} strokeWidth={border * 0.9} opacity={0.7} />
          </g>
          <g filter="url(#distort)">
            <rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} fill="none" stroke={cloudColor} strokeWidth={border * 0.6} opacity={0.95} />
          </g>
        </g>

        {/* clean interior */}
        <rect x={0} y={0} width={w} height={h} rx={radius} ry={radius} fill={cloudColor} clipPath="url(#innerClip)" />
      </svg>

      {/* Content */}
      <div className="relative z-[2]">{children}</div>
    </Tag>
  );
}
