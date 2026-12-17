import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, EmptyState, IconButton, ProgressBar, T } from '@/shared/sard-ui/components';
import { darkColors, fonts, lightColors, radius, spacing } from '@/shared/sard-ui/theme';
import { catalog, formatPrice, timeLeft } from '@/shared/data/catalog';
import { useLibrary } from '@/shared/data/hooks';
import { useAppDispatch } from '@/shared/store/store';
import { libraryActions } from '@/shared/store/slices';
import type { RootStackParams } from '@/shared/navigation/types';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
const MIN_FONT = 15;
const MAX_FONT = 27;

const ReaderScreen = ({ route, navigation }: NativeStackScreenProps<RootStackParams, 'Reader'>) => {
  const book = catalog.get(route.params.bookId);
  const dispatch = useAppDispatch();
  const lib = useLibrary();
  const saved = lib.progress[route.params.bookId];
  const owned = lib.purchased.includes(route.params.bookId);

  const [dark, setDark] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [fontSize, setFontSize] = useState(19);
  const [chapter, setChapter] = useState(() => {
    const count = book?.chapters.filter(x => x.paragraphs.length).length ?? 0;
    return owned && saved?.mode === 'ebook' ? Math.min(saved.chapterIndex, Math.max(0, count - 1)) : 0;
  });
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const chapters = book?.chapters.filter(c => c.paragraphs.length) ?? [];
  const limit = owned ? chapters.length : Math.min(1, chapters.length); // preview: first chapter

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (book && owned && chapters.length) {
      const percent = Math.max(saved?.percent ?? 0, Math.round(((chapter + 1) / chapters.length) * 100));
      dispatch(libraryActions.saveProgress({ bookId: book.id, mode: 'ebook', chapterIndex: chapter, percent }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter]);

  const c = dark ? darkColors : lightColors;

  if (!book || !chapters.length) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.surface }}>
        <EmptyState icon="book_open" title="No text edition" body="This title is available as audio only." action="Go back" onAction={navigation.goBack} />
      </SafeAreaView>
    );
  }

  const ch = chapters[chapter];
  const percent = Math.round(((chapter + 1) / chapters.length) * 100);
  const page = book.pages ? Math.max(1, Math.round((book.pages * (chapter + 0.5)) / chapters.length)) : null;
  const marked = bookmarks.includes(chapter);
  const original = book.chapters.indexOf(ch);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: c.surface }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      <View style={[styles.top, { borderBottomColor: c.outlineVariant }]}>
        <IconButton icon="arrow_left" label="Close reader" color={c.onSurface} onPress={navigation.goBack} />
        <T v="labelMd" color={c.onSurfaceVariant} numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>
          Chapter {original + 1} · {ch.title}
        </T>
        <IconButton icon={dark ? 'sun' : 'moon'} label="Toggle reading theme" color={c.onSurface} onPress={() => setDark(d => !d)} />
        <IconButton icon="type" label="Reading settings" color={showSettings ? c.secondary : c.onSurface} onPress={() => setShowSettings(s => !s)} />
        <IconButton
          icon="bookmark"
          filled={marked}
          label={marked ? 'Remove bookmark' : 'Bookmark page'}
          color={marked ? c.secondary : c.onSurface}
          onPress={() => setBookmarks(b => (marked ? b.filter(x => x !== chapter) : [...b, chapter]))}
        />
      </View>

      {showSettings && (
        <View style={[styles.settings, { backgroundColor: c.surfaceContainerHigh }]}>
          <T v="labelMd" color={c.onSurface}>
            Text Size
          </T>
          <View style={styles.sizeRow}>
            <Button compact variant="outline" label="A-" disabled={fontSize <= MIN_FONT} onPress={() => setFontSize(f => f - 2)} />
            <T v="monoMd" color={c.onSurface} style={{ minWidth: 44, textAlign: 'center' }}>
              {fontSize}px
            </T>
            <Button compact variant="outline" label="A+" disabled={fontSize >= MAX_FONT} onPress={() => setFontSize(f => f + 2)} />
          </View>
        </View>
      )}

      <ScrollView ref={scroll} contentContainerStyle={styles.body}>
        <T v="labelMd" color={c.secondary} style={styles.center}>
          Chapter {ROMAN[original] ?? original + 1}
        </T>
        <T v="headlineLgMobile" color={c.onSurface} style={[styles.center, { marginBottom: spacing.xl }]}>
          {ch.title}
        </T>
        {ch.paragraphs.map((p, i) => (
          <T
            key={i}
            selectable
            style={{
              fontFamily: fonts.serif,
              fontSize,
              lineHeight: Math.round(fontSize * 1.6),
              color: c.onSurface,
              marginBottom: spacing.lg,
            }}
          >
            {p}
          </T>
        ))}

        <View style={styles.nav}>
          <Button compact variant="outline" label="Previous" disabled={chapter === 0} onPress={() => setChapter(x => x - 1)} />
          {chapter + 1 < limit ? (
            <Button compact label="Next chapter" onPress={() => setChapter(x => x + 1)} />
          ) : !owned && chapters.length > 1 ? null : (
            <T v="labelMd" color={c.onSurfaceVariant}>
              The end
            </T>
          )}
        </View>

        {!owned && (
          <View style={[styles.previewEnd, { backgroundColor: c.surfaceContainerLow }]}>
            <T v="headlineSm" color={c.onSurface}>
              End of the free sample
            </T>
            <T v="bodyMd" color={c.onSurfaceVariant}>
              Buy the book to keep reading from where you stopped.
            </T>
            <Button
              variant="accent"
              label={`Buy · ${formatPrice(book.price)}`}
              onPress={() => dispatch(libraryActions.purchase({ bookId: book.id, price: book.price }))}
            />
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: c.outlineVariant }]}>
        <ProgressBar value={percent} color={c.secondary} track={c.surfaceContainerHighest} />
        <View style={styles.footerRow}>
          <T v="monoSm" color={c.onSurfaceVariant}>
            {page ? `Page ${page} of ${book.pages}` : `Chapter ${chapter + 1} of ${chapters.length}`}
          </T>
          <T v="monoSm" color={c.onSurfaceVariant}>
            {percent}% · {timeLeft(book, percent)} left
          </T>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  top: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  settings: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.page,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  sizeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.section, paddingBottom: spacing.section },
  center: { textAlign: 'center' },
  nav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.lg },
  previewEnd: { marginTop: spacing.xl, padding: spacing.xl, borderRadius: radius.lg, gap: spacing.md },
  footer: { paddingHorizontal: spacing.page, paddingVertical: spacing.md, gap: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between' },
});

export default ReaderScreen;
