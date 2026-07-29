import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { zodiacForDate, signLabel, ZODIAC_SYMBOL, ZODIAC_DATE_RANGE } from '../api/types';
import { theme, fonts } from '../theme';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// Days per month, ignoring year (Feb allows 29 so leap-day birthdays work).
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

interface Props {
  month: number; // 1-12
  day: number; // 1-31
  onChange: (month: number, day: number) => void;
  disabled?: boolean;
}

export function BirthdayPicker({ month, day, onChange, disabled }: Props) {
  const maxDay = DAYS_IN_MONTH[month - 1];
  const clampedDay = Math.min(day, maxDay);
  const sign = zodiacForDate(month, clampedDay);

  function setMonth(m: number) {
    const max = DAYS_IN_MONTH[m - 1];
    onChange(m, Math.min(day, max));
  }
  function stepDay(delta: number) {
    let next = clampedDay + delta;
    if (next < 1) next = maxDay;
    if (next > maxDay) next = 1;
    onChange(month, next);
  }

  return (
    <View>
      <Text style={styles.label}>YOUR BIRTHDAY</Text>

      <View style={styles.months}>
        {MONTHS.map((name, i) => {
          const m = i + 1;
          const active = m === month;
          return (
            <Pressable
              key={name}
              onPress={() => setMonth(m)}
              disabled={disabled}
              style={[styles.monthPill, active && styles.monthPillActive]}
            >
              <Text style={[styles.monthText, active && styles.monthTextActive]}>{name}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.dayRow}>
        <Pressable
          style={({ pressed }) => [styles.chev, pressed && styles.pressed]}
          onPress={() => stepDay(-1)}
          disabled={disabled}
          accessibilityLabel="Previous day"
        >
          <Text style={styles.chevText}>‹</Text>
        </Pressable>
        <Text style={styles.dayText}>{clampedDay}</Text>
        <Pressable
          style={({ pressed }) => [styles.chev, pressed && styles.pressed]}
          onPress={() => stepDay(1)}
          disabled={disabled}
          accessibilityLabel="Next day"
        >
          <Text style={styles.chevText}>›</Text>
        </Pressable>
      </View>

      <View style={styles.signRow}>
        <Text style={styles.signSymbol}>{ZODIAC_SYMBOL[sign]}</Text>
        <View>
          <Text style={styles.signName}>{signLabel(sign)}</Text>
          <Text style={styles.signRange}>{ZODIAC_DATE_RANGE[sign]}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: theme.boneFaint, fontSize: 11, letterSpacing: 2, marginBottom: 12, fontFamily: fonts.mono },
  months: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  monthPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.line,
    backgroundColor: theme.ink2,
  },
  monthPillActive: { borderColor: theme.brass, backgroundColor: theme.ink3 },
  monthText: { color: theme.boneDim, fontSize: 13, fontFamily: fonts.body },
  monthTextActive: { color: theme.brass },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    backgroundColor: theme.ink2,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chev: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  pressed: { backgroundColor: theme.ink3 },
  chevText: { color: theme.brass, fontSize: 26, lineHeight: 28 },
  dayText: { color: theme.bone, fontSize: 18, flex: 1, textAlign: 'center', fontFamily: fonts.body },
  signRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 18 },
  signSymbol: { color: theme.brass, fontSize: 40 },
  signName: { color: theme.bone, fontSize: 22, fontFamily: fonts.display },
  signRange: { color: theme.boneFaint, fontSize: 12, fontFamily: fonts.mono, marginTop: 2 },
});
