import React, { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BookCover, Button, EmptyState, IconButton, ProgressBar, Rating, SectionHeader, T } from '@/shared/sard-ui/components';
import Icon from '@/shared/sard-ui/Icon';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { catalog, formatDate, formatDuration, formatMonthYear, formatPrice } from '@/shared/data/catalog';
import { useIsFavorite, useLibrary } from '@/shared/data/hooks';
import { useAppDispatch } from '@/shared/store/store';
import { libraryActions } from '@/shared/store/slices';
import type { RootStackParams } from '@/shared/navigation/types';

const BookDetailsScreen = ({ route, navigation }: NativeStackScreenProps<RootStackParams, 'BookDetails'>) => {
  const book = catalog.get(route.params.bookId);
  const dispatch = useAppDispatch();
  const lib = useLibrary();
  const isFav = useIsFavorite(route.params.bookId);
  const [download, setDownload] = useState<number | null>(null);
  const [allReviews, setAllReviews] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    if (timer.current) {
      clearInterval(timer.current);
    }
  }, []);

  if (!book) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState icon="book" title="This book is not on the shelf" body="It may have been removed from the catalog." action="Go back" onAction={navigation.goBack} />
      </SafeAreaView>
    );
  }

  const owned = lib.purchased.includes(book.id);
  const downloaded = lib.downloaded.includes(book.id);
  const hasText = book.formats.includes('ebook');
  const hasAudio = book.formats.includes('audio');

  // Simulated offline download, as in the design.
  const startDownload = () => {
    setDownload(0);
    timer.current = setInterval(() => {
      setDownload(p => {
        const next = Math.min(100, (p ?? 0) + 8 + Math.random() * 10);
        if (next >= 100 && timer.current) {
          clearInterval(timer.current);
          timer.current = null;
          dispatch(libraryActions.markDownloaded(book.id));
          setTimeout(() => setDownload(null), 400);
        }
        return next;
      });
    }, 220);
  };

  const buy = () =>
    Alert.alert(`Buy ${book.title}?`, `${formatPrice(book.price)} · demo purchase, no payment is taken.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Buy', onPress: () => dispatch(libraryActions.purchase({ bookId: book.id, price: book.price })) },
    ]);

  const reviews = allReviews ? book.reviews : book.reviews.slice(0, 2);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.topBar}>
        <IconButton icon="arrow_left" label="Back" onPress={navigation.goBack} />
        <IconButton
          icon="heart"
          filled={isFav}
          color={isFav ? colors.secondary : colors.onSurface}
          label={isFav ? 'Remove from Favorites' : 'Save to Favorites'}
          onPress={() => dispatch(libraryActions.toggleFavorite(book.id))}
        />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <BookCover book={book} width={168} />
          <View style={styles.genre}>
            <T v="labelSm" color={colors.onSecondaryContainer}>
              {book.genre}
            </T>
          </View>
          <T v="displayMobile" style={styles.center}>
            {book.title}
          </T>
          <T v="titleMd" color={colors.onSurfaceVariant}>
            {book.author}
          </T>
          <View style={styles.row}>
            <Rating value={book.rating} />
            <T v="bodySm" color={colors.onSurfaceVariant}>
              ({book.reviewsCount.toLocaleString('en-US')} reviews)
            </T>
          </View>
        </View>

        <View style={{ gap: spacing.md }}>
          <View style={styles.row}>
            {hasText && (
              <Button
                style={{ flex: 1 }}
                icon="book_open"
                label={owned ? 'Start Reading' : 'Preview Book'}
                onPress={() => navigation.navigate('Reader', { bookId: book.id })}
              />
            )}
            {hasAudio && (
              <Button
                style={{ flex: 1 }}
                variant={hasText ? 'outline' : 'primary'}
                icon="headphones"
                label={owned ? 'Listen' : 'Sample'}
                onPress={() => navigation.navigate('Player', { bookId: book.id })}
              />
            )}
          </View>
          {!owned ? (
            <Button variant="accent" icon="sparkle" label={`Buy · ${formatPrice(book.price)}`} onPress={buy} />
          ) : downloaded ? (
            <Button
              variant="tonal"
              icon="check_circle"
              label="Downloaded for offline"
              onPress={() =>
                Alert.alert('Remove download?', 'The book stays in your library.', [
                  { text: 'Keep', style: 'cancel' },
                  { text: 'Remove', style: 'destructive', onPress: () => dispatch(libraryActions.removeDownload(book.id)) },
                ])
              }
            />
          ) : download === null ? (
            <Button variant="outline" icon="download" label="Download Offline" onPress={startDownload} />
          ) : (
            <View style={styles.downloadBox} accessibilityLiveRegion="polite">
              <View style={styles.rowBetween}>
                <T v="labelMd">Downloading for offline reading...</T>
                <T v="monoSm" color={colors.secondary}>
                  {Math.round(download)}%
                </T>
              </View>
              <ProgressBar value={download} />
            </View>
          )}
        </View>

        <View style={styles.meta}>
          <Meta label="Pages" value={book.pages ? `${book.pages} pp` : '—'} />
          <View style={styles.metaDivider} />
          <Meta label="Audio" value={book.audioDurationSec ? formatDuration(book.audioDurationSec) : '—'} />
          <View style={styles.metaDivider} />
          <Meta label="Language" value={book.language} />
        </View>

        <View style={{ gap: spacing.md }}>
          <T v="headlineMd">Synopsis</T>
          <T v="bodyLg" style={{ fontSize: 17, lineHeight: 27 }}>
            {book.synopsis}
          </T>
          <T v="bodySm" color={colors.onSurfaceVariant}>
            Published by {book.publisher} · {formatMonthYear(book.publishedAt)} · ISBN {book.isbn}
          </T>
          {book.narrator && (
            <T v="bodySm" color={colors.onSurfaceVariant}>
              Narrated by {book.narrator}
            </T>
          )}
        </View>

        <View>
          <SectionHeader
            title="Reader Reviews"
            action={book.reviews.length > 2 ? (allReviews ? 'Show fewer' : 'View All Reviews') : undefined}
            onAction={() => setAllReviews(a => !a)}
          />
          {book.reviews.length === 0 ? (
            <T color={colors.onSurfaceVariant}>No reviews yet. Be the first to share your thoughts.</T>
          ) : (
            <View style={{ gap: spacing.md }}>
              {reviews.map(r => (
                <View key={r.user + r.date} style={styles.review}>
                  <View style={styles.rowBetween}>
                    <View>
                      <T v="titleSm">{r.user}</T>
                      <T v="monoSm" color={colors.onSurfaceVariant}>
                        {formatDate(r.date)}
                      </T>
                    </View>
                    <Rating value={r.rating} />
                  </View>
                  <T v="bodyMd" color={colors.onSurfaceVariant}>
                    "{r.text}"
                  </T>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const Meta = ({ label, value }: { label: string; value: string }) => (
  <View style={{ flex: 1, alignItems: 'center', gap: 4 }}>
    <T v="labelSm" color={colors.onSurfaceVariant}>
      {label}
    </T>
    <T v="monoMd" numberOfLines={1}>
      {value}
    </T>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  topBar: { height: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  content: { paddingHorizontal: spacing.page, paddingBottom: spacing.section * 1.5, gap: spacing.xl },
  hero: { alignItems: 'center', gap: spacing.sm, paddingTop: spacing.sm },
  center: { textAlign: 'center' },
  genre: {
    marginTop: spacing.md,
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  downloadBox: { gap: spacing.sm, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surfaceContainerLow },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLow,
  },
  metaDivider: { width: StyleSheet.hairlineWidth, alignSelf: 'stretch', backgroundColor: colors.outlineVariant },
  review: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.outlineVariant,
  },
});

export default BookDetailsScreen;
