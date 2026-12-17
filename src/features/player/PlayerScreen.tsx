import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GestureResponderEvent, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BookCover, EmptyState, IconButton, ProgressBar, T } from '@/shared/sard-ui/components';
import Icon from '@/shared/sard-ui/Icon';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { catalog, formatClock } from '@/shared/data/catalog';
import { useLibrary } from '@/shared/data/hooks';
import { useAppDispatch } from '@/shared/store/store';
import { libraryActions } from '@/shared/store/slices';
import type { RootStackParams } from '@/shared/navigation/types';

// Playback is simulated with a timer: the project has no audio library yet.
// To play real files later, add e.g. react-native-track-player and drive
// `position` / `playing` from it instead of the interval below.

const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
const SLEEP = [0, 15, 30, 60]; // minutes, 0 = off
const SAMPLE_SEC = 300;

const PlayerScreen = ({ route, navigation }: NativeStackScreenProps<RootStackParams, 'Player'>) => {
  const book = catalog.get(route.params.bookId);
  const dispatch = useAppDispatch();
  const lib = useLibrary();
  const owned = lib.purchased.includes(route.params.bookId);
  const downloaded = lib.downloaded.includes(route.params.bookId);
  const saved = lib.progress[route.params.bookId];
  const chapters = book?.chapters.filter(c => c.durationSec) ?? [];

  const [chapter, setChapter] = useState(() =>
    owned && saved?.mode === 'audio' ? Math.min(saved.chapterIndex, Math.max(0, chapters.length - 1)) : 0,
  );
  const [position, setPosition] = useState(() => (owned && saved?.mode === 'audio' ? saved.positionSec : 0));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [sleep, setSleep] = useState(0);
  const [sleepLeft, setSleepLeft] = useState(0);
  const [showChapters, setShowChapters] = useState(false);
  const [barWidth, setBarWidth] = useState(1);

  const length = owned ? chapters[chapter]?.durationSec ?? 0 : Math.min(SAMPLE_SEC, chapters[0]?.durationSec ?? 0);
  const state = useRef({ chapter, position });
  state.current = { chapter, position };

  const totalSec = chapters.reduce((s, c) => s + (c.durationSec ?? 0), 0);
  const doneSec = chapters.slice(0, chapter).reduce((s, c) => s + (c.durationSec ?? 0), 0) + position;
  const percent = totalSec ? Math.round((doneSec / totalSec) * 100) : 0;

  const percentRef = useRef(percent);
  percentRef.current = percent;
  const persist = useCallback(() => {
    if (book && owned) {
      dispatch(
        libraryActions.saveProgress({
          bookId: book.id,
          mode: 'audio',
          chapterIndex: state.current.chapter,
          positionSec: Math.floor(state.current.position),
          percent: Math.min(100, Math.max(1, percentRef.current)),
        }),
      );
    }
  }, [book, owned, dispatch]);

  // Tick once a second while playing.
  useEffect(() => {
    if (!playing) {
      return;
    }
    const id = setInterval(() => {
      setPosition(p => p + SPEEDS[speed]);
      if (sleep) {
        setSleepLeft(s => {
          if (s <= 1) {
            setPlaying(false);
            setSleep(0);
            return 0;
          }
          return s - 1;
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [playing, speed, sleep]);

  // End of chapter: move on, or stop at the end of the book / sample.
  useEffect(() => {
    if (position < length) {
      return;
    }
    if (owned && chapter + 1 < chapters.length) {
      setChapter(c => c + 1);
      setPosition(0);
    } else {
      setPosition(length);
      setPlaying(false);
    }
  }, [position, length, owned, chapter, chapters.length]);

  // Save when pausing and when leaving.
  useEffect(() => {
    if (!playing) {
      persist();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, chapter]);
  useEffect(() => () => persist(), [persist]);

  if (!book || !chapters.length) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState icon="headphones" title="No audio edition" body="This title is available to read only." action="Go back" onAction={navigation.goBack} />
      </SafeAreaView>
    );
  }

  const seek = (sec: number) => setPosition(Math.max(0, Math.min(length - 0.5, sec)));
  const onBar = (e: GestureResponderEvent) => seek((e.nativeEvent.locationX / barWidth) * length);
  const cycleSleep = () => {
    const next = (sleep + 1) % SLEEP.length;
    setSleep(next);
    setSleepLeft(SLEEP[next] * 60);
  };
  const ch = chapters[chapter];
  const chNumber = book.chapters.indexOf(ch) + 1;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.top}>
        <IconButton icon="chevron_down" label="Minimize player" onPress={navigation.goBack} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <T v="labelSm" color={colors.onSurfaceVariant}>
            {owned ? 'Playing from My Library' : 'Free sample · 5 minutes'}
          </T>
          {playing && (
            <T v="labelSm" color={colors.secondary}>
              Background audio active
            </T>
          )}
        </View>
        <IconButton
          icon={downloaded ? 'check_circle' : 'cloud_download'}
          label={downloaded ? 'Downloaded for offline listening' : 'Available to stream'}
          color={downloaded ? colors.success : colors.onSurfaceVariant}
          onPress={() => navigation.navigate('BookDetails', { bookId: book.id })}
        />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <BookCover book={book} width={220} style={{ alignSelf: 'center' }} />

        <View style={{ alignItems: 'center', gap: 4 }}>
          <T v="headlineLgMobile" style={styles.center}>
            {book.title}
          </T>
          <T v="bodyMd" color={colors.onSurfaceVariant} style={styles.center}>
            {book.author}
            {book.narrator ? ` · Narrated by ${book.narrator}` : ''}
          </T>
          <T v="labelMd" color={colors.secondary} style={{ marginTop: spacing.sm }}>
            Chapter {chNumber}: {ch.title}
          </T>
        </View>

        <View style={{ gap: spacing.sm }}>
          <Pressable
            onPress={onBar}
            onLayout={e => setBarWidth(e.nativeEvent.layout.width || 1)}
            hitSlop={{ top: 12, bottom: 12 }}
            accessibilityRole="adjustable"
            accessibilityLabel="Playback position"
            accessibilityValue={{ text: `${formatClock(position)} of ${formatClock(length)}` }}
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
            onAccessibilityAction={e => seek(position + (e.nativeEvent.actionName === 'increment' ? 30 : -10))}
          >
            <ProgressBar value={length ? (position / length) * 100 : 0} height={6} />
          </Pressable>
          <View style={styles.rowBetween}>
            <T v="monoSm" color={colors.onSurfaceVariant}>
              {formatClock(position)}
            </T>
            <T v="monoSm" color={colors.onSurfaceVariant}>
              -{formatClock(length - position)}
            </T>
          </View>
        </View>

        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Skip back 10 seconds" onPress={() => seek(position - 10)} style={styles.skip}>
            <Icon name="rewind" size={30} color={colors.onSurface} />
            <T v="monoSm" style={styles.skipLabel}>10</T>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing ? 'Pause audiobook' : 'Play audiobook'}
            onPress={() => {
              if (position >= length - 0.5) {
                setPosition(0);
              }
              setPlaying(p => !p);
            }}
            style={({ pressed }) => [styles.play, pressed && { opacity: 0.85 }]}
          >
            <Icon name={playing ? 'pause' : 'play'} size={30} color={colors.onPrimary} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Skip forward 30 seconds" onPress={() => seek(position + 30)} style={styles.skip}>
            <Icon name="forward" size={30} color={colors.onSurface} />
            <T v="monoSm" style={styles.skipLabel}>30</T>
          </Pressable>
        </View>

        <View style={styles.tools}>
          <Tool icon="gauge" value={`${SPEEDS[speed]}x`} label="Speed" onPress={() => setSpeed(s => (s + 1) % SPEEDS.length)} />
          <Tool
            icon="timer"
            value={sleep ? (playing ? formatClock(sleepLeft) : `${SLEEP[sleep]}m`) : 'Off'}
            label="Sleep Timer"
            active={!!sleep}
            onPress={cycleSleep}
          />
          <Tool icon="list" value={`${chapters.length}`} label="Chapters" onPress={() => setShowChapters(true)} />
        </View>
      </ScrollView>

      <Modal visible={showChapters} transparent animationType="slide" onRequestClose={() => setShowChapters(false)}>
        <Pressable style={styles.scrim} onPress={() => setShowChapters(false)} accessibilityLabel="Close chapters" />
        <View style={styles.sheet}>
          <View style={styles.rowBetween}>
            <T v="headlineMd">Chapters ({chapters.length})</T>
            <IconButton icon="close" label="Close chapters" onPress={() => setShowChapters(false)} />
          </View>
          {chapters.map((c, i) => {
            const locked = !owned && i > 0;
            const active = i === chapter;
            return (
              <Pressable
                key={c.id}
                disabled={locked}
                accessibilityRole="button"
                accessibilityState={{ selected: active, disabled: locked }}
                onPress={() => {
                  setChapter(i);
                  setPosition(0);
                  setShowChapters(false);
                }}
                style={[styles.chapterRow, active && { backgroundColor: colors.secondaryContainer }]}
              >
                <T v="titleSm" color={locked ? colors.outline : colors.onSurface} style={{ flex: 1 }}>
                  Ch. {book.chapters.indexOf(c) + 1} · {c.title}
                </T>
                {locked ? <Icon name="lock" size={16} color={colors.outline} /> : (
                  <T v="monoSm" color={colors.onSurfaceVariant}>{formatClock(c.durationSec ?? 0)}</T>
                )}
              </Pressable>
            );
          })}
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const Tool = ({ icon, value, label, onPress, active }: { icon: any; value: string; label: string; onPress: () => void; active?: boolean }) => (
  <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}`} onPress={onPress} style={styles.tool}>
    <Icon name={icon} size={20} color={active ? colors.secondary : colors.onSurface} />
    <T v="monoMd" color={active ? colors.secondary : colors.onSurface}>
      {value}
    </T>
    <T v="labelSm" color={colors.onSurfaceVariant}>
      {label}
    </T>
  </Pressable>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  top: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md },
  body: { paddingHorizontal: spacing.page, paddingTop: spacing.lg, paddingBottom: spacing.section, gap: spacing.xl },
  center: { textAlign: 'center' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.section },
  skip: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  skipLabel: { position: 'absolute', fontSize: 9 },
  play: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tools: { flexDirection: 'row', backgroundColor: colors.surfaceContainerLow, borderRadius: radius.lg, paddingVertical: spacing.md },
  tool: { flex: 1, alignItems: 'center', gap: 4 },
  scrim: { flex: 1, backgroundColor: 'rgba(5,14,28,0.35)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.page,
    paddingBottom: spacing.section,
    gap: spacing.sm,
  },
  chapterRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md },
});

export default PlayerScreen;
