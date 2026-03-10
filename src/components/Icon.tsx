import React from 'react';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
}

/**
 * Custom SVG icon set for ComicVerse.
 * Replaces Ionicons with unique, comic/crypto-themed icons.
 */
export default function Icon({ name, size = 24, color = '#fff' }: IconProps) {
  const s = size;
  const props = { width: s, height: s, viewBox: '0 0 24 24', fill: 'none' };

  switch (name) {
    // ── Navigation ──
    case 'book':
    case 'book-outline':
      return (
        <Svg {...props}>
          <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke={color} strokeWidth={name === 'book' ? 0 : 2} strokeLinecap="round" fill={name === 'book' ? color : 'none'} />
          <Path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke={color} strokeWidth={2} strokeLinecap="round" fill={name === 'book' ? color + '20' : 'none'} />
          <Path d="M8 7h8M8 11h5" stroke={name === 'book' ? '#000' : color} strokeWidth={1.5} strokeLinecap="round" opacity={name === 'book' ? 0.7 : 0.5} />
        </Svg>
      );

    case 'diamond':
    case 'diamond-outline': {
      const filled = name === 'diamond';
      return (
        <Svg {...props}>
          <Path d="M6 3h12l4 6-10 12L2 9l4-6z" fill={filled ? color : 'none'} stroke={color} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M2 9h20" stroke={filled ? '#000' : color} strokeWidth={1.5} opacity={filled ? 0.3 : 0.5} />
          <Path d="M12 21L8 9l4-6 4 6-4 12z" stroke={filled ? '#000' : color} strokeWidth={1} opacity={filled ? 0.2 : 0.3} />
        </Svg>
      );
    }

    case 'person':
    case 'person-outline': {
      const filled = name === 'person';
      return (
        <Svg {...props}>
          <Circle cx={12} cy={8} r={4} fill={filled ? color : 'none'} stroke={color} strokeWidth={2} />
          <Path d="M4 21v-1c0-3.3 2.7-6 6-6h4c3.3 0 6 2.7 6 6v1" fill={filled ? color + '30' : 'none'} stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    }

    case 'wallet':
    case 'wallet-outline': {
      const filled = name === 'wallet';
      return (
        <Svg {...props}>
          <Rect x={2} y={6} width={20} height={14} rx={3} fill={filled ? color + '20' : 'none'} stroke={color} strokeWidth={2} />
          <Path d="M2 10h20" stroke={color} strokeWidth={1.5} opacity={0.4} />
          <Circle cx={17} cy={14} r={1.5} fill={color} />
          <Path d="M6 6V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" stroke={color} strokeWidth={1.5} />
        </Svg>
      );
    }

    // ── Actions ──
    case 'play':
      return (
        <Svg {...props}>
          <Path d="M6 4l14 8-14 8V4z" fill={color} />
        </Svg>
      );

    case 'chevron-back':
      return (
        <Svg {...props}>
          <Path d="M15 19l-7-7 7-7" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-forward':
      return (
        <Svg {...props}>
          <Path d="M9 5l7 7-7 7" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-up':
      return (
        <Svg {...props}>
          <Path d="M6 15l6-6 6 6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'chevron-down':
      return (
        <Svg {...props}>
          <Path d="M6 9l6 6 6-6" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-forward':
      return (
        <Svg {...props}>
          <Path d="M5 12h14m-6-6l6 6-6 6" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'close':
      return (
        <Svg {...props}>
          <Path d="M18 6L6 18M6 6l12 12" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>
      );

    case 'checkmark':
      return (
        <Svg {...props}>
          <Path d="M5 13l4 4L19 7" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'checkmark-circle':
      return (
        <Svg {...props}>
          <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} fill={color + '15'} />
          <Path d="M7 12.5l3.5 3.5L17 9" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'arrow-up-circle':
      return (
        <Svg {...props}>
          <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} fill={color + '10'} />
          <Path d="M12 16V8m-4 4l4-4 4 4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    // ── Crypto/SKR themed ──
    case 'trophy':
      return (
        <Svg {...props}>
          <Path d="M6 9H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3M18 9h3a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Path d="M6 4h12v6a6 6 0 0 1-12 0V4z" fill={color + '20'} stroke={color} strokeWidth={2} />
          <Path d="M9 20h6M12 16v4" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Path d="M12 8v2m0 0l-1.5 1.5M12 10l1.5 1.5" stroke={color} strokeWidth={1.5} strokeLinecap="round" opacity={0.6} />
        </Svg>
      );

    case 'lock-closed':
      return (
        <Svg {...props}>
          <Rect x={5} y={11} width={14} height={10} rx={2} fill={color + '20'} stroke={color} strokeWidth={2} />
          <Path d="M8 11V7a4 4 0 0 1 8 0v4" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={12} cy={16} r={1.5} fill={color} />
        </Svg>
      );

    case 'lock-open':
      return (
        <Svg {...props}>
          <Rect x={5} y={11} width={14} height={10} rx={2} fill={color + '20'} stroke={color} strokeWidth={2} />
          <Path d="M8 11V7a4 4 0 0 1 7.8-1" stroke={color} strokeWidth={2} strokeLinecap="round" />
          <Circle cx={12} cy={16} r={1.5} fill={color} />
        </Svg>
      );

    case 'flash':
      return (
        <Svg {...props}>
          <Path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill={color} />
        </Svg>
      );

    case 'shield-checkmark':
      return (
        <Svg {...props}>
          <Path d="M12 2l8 4v5c0 5.5-3.8 9.7-8 11-4.2-1.3-8-5.5-8-11V6l8-4z" fill={color + '15'} stroke={color} strokeWidth={2} strokeLinejoin="round" />
          <Path d="M8.5 12.5l2.5 2.5 4.5-5" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      );

    case 'paper-plane':
      return (
        <Svg {...props}>
          <Path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" fill={color + '10'} />
        </Svg>
      );

    case 'heart':
      return (
        <Svg {...props}>
          <Path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" fill={color} />
        </Svg>
      );

    case 'time-outline':
      return (
        <Svg {...props}>
          <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} />
          <Path d="M12 6v6l4 2" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );

    // ── Fallback — simple circle ──
    default:
      return (
        <Svg {...props}>
          <Circle cx={12} cy={12} r={10} stroke={color} strokeWidth={2} />
          <Path d="M12 8v4m0 4h.01" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
  }
}
