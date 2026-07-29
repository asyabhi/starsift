import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Fraunces_400Regular_Italic } from '@expo-google-fonts/fraunces/400Regular_Italic';
import { SpaceMono_400Regular } from '@expo-google-fonts/space-mono/400Regular';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Stars } from './src/components/Stars';
import { DateStepper, todayIso } from './src/components/DateStepper';
import { BirthdayPicker } from './src/components/BirthdayPicker';
import { CategoryConstellation } from './src/components/CategoryConstellation';
import { ReadingCard } from './src/components/ReadingCard';
import { fetchHoroscopes, fetchReading, fetchSignReading } from './src/api/client';
import type { AnalysisResult, Category, Reading } from './src/api/types';
import { zodiacForDate, signLabel } from './src/api/types';
import { theme, fonts } from './src/theme';

type Stage = 'idle' | 'loadingCategories' | 'categories' | 'loadingSign' | 'loadingReading' | 'reading';

SplashScreen.preventAutoHideAsync().catch(() => {});

const TOP_INSET = Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 24) + 16 : 64;
const now = new Date();

function methodLabel(method: AnalysisResult['method']): string {
  if (method === 'llm') return 'clustered by Claude';
  if (method === 'vector') return 'clustered by similarity';
  return 'clustered offline';
}

function prettyDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Fraunces_600SemiBold,
    Fraunces_400Regular_Italic,
    SpaceMono_400Regular,
    Inter_400Regular,
    Inter_600SemiBold,
  });

  const [stage, setStage] = useState<Stage>('idle');
  const [date, setDate] = useState<string>(todayIso());
  const [birthMonth, setBirthMonth] = useState<number>(now.getMonth() + 1);
  const [birthDay, setBirthDay] = useState<number>(now.getDate());
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [readingSubject, setReadingSubject] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded]);

  const busy = stage === 'loadingCategories' || stage === 'loadingSign' || stage === 'loadingReading';
  const mySign = zodiacForDate(birthMonth, birthDay);

  async function ensureResult(): Promise<AnalysisResult> {
    if (result && result.date === date) return result;
    const data = await fetchHoroscopes(date);
    setResult(data);
    return data;
  }

  async function runAnalysis() {
    setError(null);
    setReadingSubject(null);
    setStage('loadingCategories');
    try {
      const data = await fetchHoroscopes(date);
      setResult(data);
      setStage('categories');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
      setStage('idle');
    }
  }

  async function seeMySign() {
    setError(null);
    setStage('loadingSign');
    try {
      const data = await ensureResult();
      const r = await fetchSignReading(date, mySign, data.entries);
      setReading(r);
      setReadingSubject(signLabel(mySign));
      setStage('reading');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read your sign.');
      setStage('idle');
    }
  }

  async function selectCategory(category: Category) {
    if (!result) return;
    setError(null);
    setStage('loadingReading');
    try {
      const data = await fetchReading(result.date, category, result.entries);
      setReading(data);
      setReadingSubject(null);
      setStage('reading');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not write the reading.');
      setStage('categories');
    }
  }

  function startOver() {
    setReading(null);
    setReadingSubject(null);
    setResult(null);
    setStage('idle');
  }

  async function onRefresh() {
    if (!result) return;
    setRefreshing(true);
    try {
      const data = await fetchHoroscopes(date, { refresh: true });
      setResult(data);
      if (stage === 'reading' && readingSubject) {
        const r = await fetchSignReading(date, mySign, data.entries, { refresh: true });
        setReading(r);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Refresh failed.');
    } finally {
      setRefreshing(false);
    }
  }

  if (!fontsLoaded) return null; // native splash stays up until fonts are ready

  const showEntry = stage === 'idle' || stage === 'loadingCategories' || stage === 'loadingSign';
  const showCategories = stage === 'categories' || stage === 'loadingReading';

  return (
    <View style={styles.root}>
      <Stars />
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: TOP_INSET }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.brass}
            colors={[theme.brass]}
            progressBackgroundColor={theme.ink2}
          />
        }
      >
        <Text style={styles.eyebrow}>STARSIFT</Text>
        <Text style={styles.title}>Read the sky for one day.</Text>
        <Text style={styles.sub}>
          Every sign’s horoscope from across the web, sorted by what it actually says. Pick the day
          you want — or read your own sign.
        </Text>

        {showEntry && (
          <>
            <View style={styles.block}>
              <DateStepper value={date} onChange={setDate} disabled={busy} />
            </View>

            <Pressable
              style={({ pressed }) => [styles.cta, (pressed || busy) && styles.ctaPressed]}
              onPress={runAnalysis}
              disabled={busy}
            >
              <Text style={styles.ctaText}>
                {stage === 'loadingCategories' ? 'Reading the sky…' : 'Read the sky'}
              </Text>
            </Pressable>

            <View style={styles.divider}>
              <View style={styles.rule} />
              <Text style={styles.dividerText}>or read your own sign</Text>
              <View style={styles.rule} />
            </View>

            <View style={styles.signBlock}>
              <BirthdayPicker
                month={birthMonth}
                day={birthDay}
                onChange={(m, d) => {
                  setBirthMonth(m);
                  setBirthDay(d);
                }}
                disabled={busy}
              />
              <Pressable
                style={({ pressed }) => [styles.ctaGhost, (pressed || busy) && styles.ctaPressed]}
                onPress={seeMySign}
                disabled={busy}
              >
                <Text style={styles.ctaGhostText}>
                  {stage === 'loadingSign' ? 'Reading your sign…' : `See my ${signLabel(mySign)} horoscope`}
                </Text>
              </Pressable>
            </View>

            {busy && <ActivityIndicator color={theme.brass} style={{ marginTop: 22 }} />}
            {error && <Text style={styles.error}>{error}</Text>}
          </>
        )}

        {showCategories && result && (
          <View style={styles.block}>
            <Text style={styles.resultTitle}>{prettyDate(result.date)}</Text>
            <Text style={styles.resultMeta}>
              {result.entryCount} readings · {result.sourceCount} sources ·{' '}
              {result.categories.length} themes · {methodLabel(result.method)}
            </Text>
            <View style={styles.grid}>
              {result.categories.map((category) => (
                <CategoryConstellation key={category.id} category={category} onSelect={selectCategory} />
              ))}
            </View>
            {stage === 'loadingReading' && <ActivityIndicator color={theme.brass} style={{ marginTop: 8 }} />}
            {error && <Text style={styles.error}>{error}</Text>}
          </View>
        )}

        {stage === 'reading' && reading && (
          <View style={styles.block}>
            <ReadingCard
              reading={reading}
              subject={readingSubject ?? undefined}
              onPickAnother={() => setStage(result ? 'categories' : 'idle')}
              onStartOver={startOver}
            />
          </View>
        )}

        <Text style={styles.foot}>
          A small study in the Forer effect: when dozens of “personalized” predictions collapse into
          a few vague themes, the personalization was never the point. Pull down to refresh today.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.ink },
  content: { paddingHorizontal: 22, paddingBottom: 72 },
  eyebrow: { color: theme.brass, fontSize: 12, letterSpacing: 4, marginBottom: 16, fontFamily: fonts.mono },
  title: { color: theme.bone, fontSize: 40, lineHeight: 46, marginBottom: 14, fontFamily: fonts.display },
  sub: { color: theme.boneDim, fontSize: 16, lineHeight: 24, fontFamily: fonts.body },
  block: { marginTop: 28 },
  cta: { marginTop: 20, backgroundColor: theme.brass, borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  ctaPressed: { opacity: 0.7 },
  ctaText: { color: theme.ink, fontSize: 16, fontFamily: fonts.bodyMedium },
  divider: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 30 },
  rule: { flex: 1, height: 1, backgroundColor: theme.line },
  dividerText: { color: theme.boneFaint, fontSize: 12, fontFamily: fonts.mono, letterSpacing: 1 },
  signBlock: { marginTop: 26 },
  ctaGhost: {
    marginTop: 22,
    borderWidth: 1,
    borderColor: theme.brassSoft,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
  },
  ctaGhostText: { color: theme.brass, fontSize: 16, fontFamily: fonts.bodyMedium },
  error: { color: theme.rose, fontSize: 14, marginTop: 16, fontFamily: fonts.body },
  resultTitle: { color: theme.bone, fontSize: 27, marginBottom: 6, fontFamily: fonts.display },
  resultMeta: { color: theme.boneFaint, fontSize: 12, marginBottom: 20, fontFamily: fonts.mono },
  grid: { marginTop: 2 },
  foot: { color: theme.boneFaint, fontSize: 13, lineHeight: 20, marginTop: 44, fontFamily: fonts.body },
});
