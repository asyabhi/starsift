import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Category } from '../api/types';
import { hashString, makeRng } from '../random';
import { theme, fonts } from '../theme';

interface Point {
  x: number;
  y: number;
  r: number;
}

function buildPoints(category: Category): Point[] {
  const rng = makeRng(hashString(category.id));
  const count = Math.max(3, Math.min(9, Math.round(category.memberIds.length / 6) + 3));
  const pad = 10;
  return Array.from({ length: count }, () => ({
    x: pad + rng() * (100 - pad * 2),
    y: pad + rng() * (52 - pad * 2),
    r: 1.4 + rng() * 1.6,
  }));
}

function linkPath(points: Point[]): string {
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
}

interface Props {
  category: Category;
  onSelect: (category: Category) => void;
}

export function CategoryConstellation({ category, onSelect }: Props) {
  const points = buildPoints(category);
  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={() => onSelect(category)}
    >
      <View style={styles.svgWrap}>
        <Svg width="100%" height="100%" viewBox="0 0 100 52">
          <Path d={linkPath(points)} stroke={theme.brassSoft} strokeWidth={1} fill="none" />
          {points.map((p, i) => (
            <Circle key={i} cx={p.x} cy={p.y} r={p.r} fill={i === 0 ? theme.brass : theme.bone} />
          ))}
        </Svg>
      </View>
      <Text style={styles.headline}>{category.headline}</Text>
      <Text style={styles.tagline}>{category.tagline}</Text>
      <Text style={styles.counts}>
        {category.signCount} {category.signCount === 1 ? 'sign' : 'signs'} · {category.sourceCount}{' '}
        {category.sourceCount === 1 ? 'source' : 'sources'} · {category.memberIds.length} readings
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.ink2,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: theme.radius,
    padding: 18,
    marginBottom: 14,
  },
  pressed: { borderColor: theme.brassSoft, backgroundColor: theme.ink3 },
  svgWrap: { height: 86, marginBottom: 12 },
  headline: { color: theme.bone, fontSize: 22, marginBottom: 6, fontFamily: fonts.display },
  tagline: { color: theme.boneDim, fontSize: 14, lineHeight: 20, marginBottom: 12, fontFamily: fonts.body },
  counts: { color: theme.boneFaint, fontSize: 11, letterSpacing: 0.5, fontFamily: fonts.mono },
});
