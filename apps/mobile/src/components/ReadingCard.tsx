import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Reading } from '../api/types';
import { theme, fonts } from '../theme';

interface Props {
  reading: Reading;
  /** When set (e.g. "Pisces"), renders the "your sign" framing instead of theme. */
  subject?: string;
  onPickAnother: () => void;
  onStartOver: () => void;
}

export function ReadingCard({ reading, subject, onPickAnother, onStartOver }: Props) {
  const signCount = reading.signsRepresented.length;
  const sourceCount = reading.sourcesRepresented.length;
  const isSign = !!subject;

  const chips = isSign ? reading.sourcesRepresented : reading.signsRepresented;

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>
        {isSign ? `YOUR ${subject!.toUpperCase()} HOROSCOPE` : 'YOUR READING FOR THE DAY'}
      </Text>
      <Text style={styles.title}>{reading.title}</Text>
      <Text style={styles.body}>{reading.body}</Text>

      <View style={styles.curtain}>
        <Text style={styles.curtainHead}>BEHIND THE CURTAIN</Text>
        {isSign ? (
          <Text style={styles.curtainText}>
            {sourceCount} {sourceCount === 1 ? 'source' : 'sources'} published a horoscope for{' '}
            {subject} on this day. This reading blends them — and they did not all agree. Same sign,
            same day, different futures.
          </Text>
        ) : (
          <Text style={styles.curtainText}>
            This single theme was stitched together from {signCount}{' '}
            {signCount === 1 ? 'sign' : 'different signs'} across {sourceCount}{' '}
            {sourceCount === 1 ? 'source' : 'sources'}. The stars did not pick it for you — you did.
            That is rather the point.
          </Text>
        )}
        <View style={styles.chips}>
          {chips.map((label) => (
            <Text key={label} style={styles.chip}>
              {label}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
          onPress={onPickAnother}
        >
          <Text style={styles.btnText}>{isSign ? 'Explore the day’s themes' : 'Pick another theme'}</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [styles.btnGhost, pressed && styles.ghostPressed]}
          onPress={onStartOver}
        >
          <Text style={styles.btnGhostText}>Start over</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.ink2,
    borderWidth: 1,
    borderColor: theme.brassSoft,
    borderRadius: theme.radius,
    padding: 24,
  },
  kicker: { color: theme.rose, fontSize: 11, letterSpacing: 2, marginBottom: 12, fontFamily: fonts.mono },
  title: { color: theme.bone, fontSize: 32, marginBottom: 16, fontFamily: fonts.displayItalic },
  body: { color: theme.bone, fontSize: 17, lineHeight: 27, marginBottom: 24, fontFamily: fonts.body },
  curtain: { borderTopWidth: 1, borderTopColor: theme.line, paddingTop: 20, marginBottom: 24 },
  curtainHead: { color: theme.boneFaint, fontSize: 11, letterSpacing: 2, marginBottom: 10, fontFamily: fonts.mono },
  curtainText: { color: theme.boneDim, fontSize: 14, lineHeight: 21, marginBottom: 14, fontFamily: fonts.body },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    color: theme.boneDim,
    fontSize: 11,
    textTransform: 'capitalize',
    backgroundColor: theme.ink,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    overflow: 'hidden',
    fontFamily: fonts.mono,
  },
  actions: { gap: 12 },
  btn: { backgroundColor: theme.brass, borderRadius: 10, paddingVertical: 14, alignItems: 'center' },
  btnPressed: { opacity: 0.85 },
  btnText: { color: theme.ink, fontSize: 15, fontFamily: fonts.bodyMedium },
  btnGhost: {
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ghostPressed: { borderColor: theme.brassSoft },
  btnGhostText: { color: theme.bone, fontSize: 15, fontFamily: fonts.body },
});
