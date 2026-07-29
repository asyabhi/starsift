import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { theme, fonts } from '../theme';

function todayIso(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}

function shiftIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function pretty(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

interface Props {
  value: string;
  onChange: (iso: string) => void;
  disabled?: boolean;
}

export function DateStepper({ value, onChange, disabled }: Props) {
  return (
    <View>
      <Text style={styles.label}>CHOOSE A DATE</Text>
      <View style={styles.row}>
        <Pressable
          style={({ pressed }) => [styles.chev, pressed && styles.pressed]}
          onPress={() => onChange(shiftIso(value, -1))}
          disabled={disabled}
          accessibilityLabel="Previous day"
        >
          <Text style={styles.chevText}>‹</Text>
        </Pressable>

        <Text style={styles.date}>{pretty(value)}</Text>

        <Pressable
          style={({ pressed }) => [styles.chev, pressed && styles.pressed]}
          onPress={() => onChange(shiftIso(value, 1))}
          disabled={disabled}
          accessibilityLabel="Next day"
        >
          <Text style={styles.chevText}>›</Text>
        </Pressable>
      </View>

      <Pressable onPress={() => onChange(todayIso())} disabled={disabled} hitSlop={8}>
        <Text style={styles.today}>Jump to today</Text>
      </Pressable>
    </View>
  );
}

export { todayIso };

const styles = StyleSheet.create({
  label: {
    color: theme.boneFaint,
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 10,
    fontFamily: fonts.mono,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.ink2,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  chev: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  pressed: { backgroundColor: theme.ink3 },
  chevText: { color: theme.brass, fontSize: 26, lineHeight: 28 },
  date: { color: theme.bone, fontSize: 16, flex: 1, textAlign: 'center', fontFamily: fonts.body },
  today: { color: theme.brass, fontSize: 13, marginTop: 12, fontFamily: fonts.body },
});
