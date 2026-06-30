import React from 'react';
import Svg, { Path, Circle, Line, Polyline, Rect, G } from 'react-native-svg';

interface IconProps {
  name: keyof typeof ICONS;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

// Lucide icon paths — stroke-based, 24x24 viewBox
const ICONS = {
  search: (
    <>
      <Circle cx="11" cy="11" r="8" />
      <Path d="m21 21-4.35-4.35" />
    </>
  ),
  x: (
    <>
      <Path d="M18 6 6 18" />
      <Path d="m6 6 12 12" />
    </>
  ),
  arrowLeft: (
    <>
      <Path d="m12 19-7-7 7-7" />
      <Path d="M19 12H5" />
    </>
  ),
  arrowRight: (
    <>
      <Path d="m5 12 7-7 7 7" />
      <Path d="M12 19V5" />
    </>
  ),
  externalLink: (
    <>
      <Path d="M15 3h6v6" />
      <Path d="M10 14 21 3" />
      <Path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </>
  ),
  clock: (
    <>
      <Circle cx="12" cy="12" r="10" />
      <Path d="M12 6v6l4 2" />
    </>
  ),
  trendingUp: (
    <>
      <Polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <Polyline points="16 7 22 7 22 13" />
    </>
  ),
  cpu: (
    <>
      <Rect x="4" y="4" width="16" height="16" rx="2" />
      <Rect x="9" y="9" width="6" height="6" />
      <Path d="M15 2v2M9 2v2M2 15h2M2 9h2M15 22v-2M9 22v-2M22 15h-2M22 9h-2" />
    </>
  ),
  code: (
    <>
      <Polyline points="16 18 22 12 16 6" />
      <Polyline points="8 6 2 12 8 18" />
    </>
  ),
  building: (
    <>
      <Path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
      <Path d="M6 12H4a2 2 0 0 0-2 2v8h4" />
      <Path d="M18 9h2a2 2 0 0 1 2 2v11h-4" />
      <Path d="M10 6h4M10 10h4M10 14h4M10 18h4" />
    </>
  ),
  bitcoin: (
    <>
      <Path d="M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 5.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727" />
    </>
  ),
  rocket: (
    <>
      <Path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <Path d="m3.29 15 1.23.912" />
      <Path d="M15 4.5C15 3 16 2 17.5 2S20 3 20 4.5C20 7 18 9 15 11c-3-2-5-4-5-6.5C10 3 11 2 12.5 2S15 3 15 4.5z" />
      <Path d="m13 12 2 2" />
    </>
  ),
  flask: (
    <>
      <Path d="M9 3h6l1 7H8L9 3z" />
      <Path d="M8 10 5.37 18.37A1 1 0 0 0 6.32 20h11.36a1 1 0 0 0 .95-1.63L16 10" />
      <Path d="M9 3v4M15 3v4" />
    </>
  ),
  newspaper: (
    <>
      <Path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 0-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
      <Path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6z" />
    </>
  ),
  chevronRight: (
    <Path d="m9 18 6-6-6-6" />
  ),
  refresh: (
    <>
      <Path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <Path d="M21 3v5h-5" />
      <Path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <Path d="M8 16H3v5" />
    </>
  ),
  sun: (
    <>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  moon: (
    <Path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  ),
  swipeLeft: (
    <>
      <Path d="M11 15l-3-3 3-3" />
      <Path d="M8 12h8" />
    </>
  ),
} as const;

export function Icon({ name, size = 20, color = '#151616', strokeWidth = 1.75 }: IconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </Svg>
  );
}
