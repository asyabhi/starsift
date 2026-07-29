import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { makeRng } from '../random';
import { theme } from '../theme';

// Deterministic star field drawn once. Static (no twinkle) to stay dependency
// free; add react-native-reanimated later if you want animation.
const STARS = (() => {
  const rng = makeRng(0x5ee7);
  return Array.from({ length: 70 }, (_, i) => ({
    key: i,
    cx: rng() * 100,
    cy: rng() * 100,
    r: 0.25 + rng() * 0.8,
    opacity: 0.2 + rng() * 0.6,
  }));
})();

export function Stars() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <RadialGradient id="glow" cx="72%" cy="8%" r="70%">
            <Stop offset="0%" stopColor={theme.brass} stopOpacity={0.16} />
            <Stop offset="60%" stopColor={theme.ink} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill={theme.ink} />
        <Rect x="0" y="0" width="100" height="100" fill="url(#glow)" />
        {STARS.map((s) => (
          <Circle key={s.key} cx={s.cx} cy={s.cy} r={s.r} fill={theme.bone} opacity={s.opacity} />
        ))}
      </Svg>
    </View>
  );
}
