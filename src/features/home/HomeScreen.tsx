import React from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TabScreen } from '@/shared/sard-ui/layout';
import { BookCover, Button, ProgressBar, Rating, SectionHeader, T } from '@/shared/sard-ui/components';
import Icon from '@/shared/sard-ui/Icon';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { catalog, formatDuration, formatLabel, formatPrice, timeLeft } from '@/shared/data/catalog';
import { useInProgress, useRootNav } from '@/shared/data/hooks';
import { useAppSelector } from '@/shared/store/store';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

const HomeScreen = () => {
  const nav = useRootNav();
  const { width } = useWindowDimensions();
  const recCover = Math.min(140, (width - spacing.page * 2 - spacing.md) / 2 - spacing.md * 2);
  const tabs = useNavigation<any>();
  const user = useAppSelector(s => s.session.user)!;
  const inProgress = useInProgress();
  const current = inProgress[0];
  const featured = catalog.featured();
  const featuredBooks = catalog.many(featured.bookIds);
  const recommended = catalog.withTag('recommended');
  const trending = [...catalog.withTag('trending'), ...catalog.withTag('new')]
    .filter((b, i, a) => a.findIndex(x => x.id === b.id) === i)
    .slice(0, 4);

  const open = (bookId: string) => nav.navigate('BookDetails', { bookId });

  return (
    <TabScreen>
      {/* Greeting + continue */}
      <View style={{ gap: spacing.lg }}>
        <View style={styles.rowBetween}>
          <T v="headlineLgMobile" style={{ flex: 1 }}>
            {greeting()}, {user.fullName.split(' ')[0]}
          </T>
          {inProgress.length > 0 && (
            <View style={styles.pill}>
              <T v="labelSm" color={colors.onSecondaryContainer}>
                {inProgress.length} active
              </T>
            </View>
          )}
        </View>

        {current ? (
          <View style={styles.continueCard}>
            <View style={styles.row}>
              <BookCover book={current.book} width={72} />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.row}>
                  <Icon name={current.progress.mode === 'audio' ? 'headphones' : 'book_open'} size={14} color={colors.secondary} />
                  <T v="labelSm" color={colors.secondary}>
                    {current.progress.mode === 'audio' ? 'Audiobook' : 'E-Book'} · Chapter{' '}
                    {current.progress.chapterIndex + 1}
                  </T>
                </View>
                <T v="headlineSm" numberOfLines={2}>
                  {current.book.title}
                </T>
                <T v="bodySm" color={colors.onSurfaceVariant}>
                  {current.book.author}
                </T>
                <View style={{ gap: 6, marginTop: 4 }}>
                  <ProgressBar value={current.progress.percent} />
                  <T v="monoSm" color={colors.onSurfaceVariant}>
                    {current.progress.percent}% · {timeLeft(current.book, current.progress.percent)} left
                  </T>
                </View>
              </View>
            </View>
            <View style={styles.row}>
              <Button
                compact
                style={{ flex: 1 }}
                icon="play"
                label={current.progress.mode === 'audio' ? 'Resume Listening' : 'Resume Reading'}
                onPress={() =>
                  nav.navigate(current.progress.mode === 'audio' ? 'Player' : 'Reader', { bookId: current.book.id })
                }
              />
              {current.book.formats.length === 2 && (
                <Button
                  compact
                  variant="outline"
                  style={{ flex: 1 }}
                  icon={current.progress.mode === 'audio' ? 'book_open' : 'headphones'}
                  label={current.progress.mode === 'audio' ? 'Switch to Text' : 'Switch to Audio'}
                  onPress={() =>
                    nav.navigate(current.progress.mode === 'audio' ? 'Reader' : 'Player', { bookId: current.book.id })
                  }
                />
              )}
            </View>
          </View>
        ) : (
          <View style={styles.continueCard}>
            <T v="headlineSm">Begin a new story</T>
            <T v="bodyMd" color={colors.onSurfaceVariant}>
              Pick a book or audiobook and it will wait for you here.
            </T>
            <Button compact label="Explore the catalog" onPress={() => tabs.navigate('Explore')} />
          </View>
        )}
      </View>

      {/* Featured collection */}
      <View>
        <SectionHeader title="Featured Collection" action="View all" onAction={() => tabs.navigate('Explore')} />
        <View style={styles.featured}>
          <T v="labelSm" color={colors.secondaryContainer}>
            {featured.label} · {featured.bookIds.length} Titles
          </T>
          <T v="headlineMd" color={colors.onPrimary}>
            {featured.title}
          </T>
          <T v="bodyMd" color={colors.onPrimaryContainer}>
            {featured.description}
          </T>
          <View style={[styles.rowBetween, { marginTop: spacing.md }]}>
            <Button compact variant="accent" label="Explore Shelf" onPress={() => tabs.navigate('Explore')} />
            <View style={styles.stack}>
              {featuredBooks.slice(0, 3).map((b, i) => (
                <BookCover key={b.id} book={b} width={44} style={{ marginLeft: i ? -18 : 0, transform: [{ rotate: `${(i - 1) * 6}deg` }] }} />
              ))}
            </View>
          </View>
        </View>
      </View>

      {/* Recommended */}
      <View>
        <SectionHeader title="Recommended for You" meta="Based on your shelf" />
        <View style={styles.row}>
          {recommended.slice(0, 2).map(b => (
            <Pressable key={b.id} style={styles.recCard} onPress={() => open(b.id)} accessibilityRole="button">
              <BookCover book={b} width={recCover} style={{ alignSelf: 'center' }} />
              <T v="titleSm" numberOfLines={1}>
                {b.title}
              </T>
              <T v="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
                {b.author}
              </T>
              <View style={styles.rowBetween}>
                <View style={styles.row}>
                  <Icon name={b.formats.includes('audio') ? 'headphones' : 'book_open'} size={13} color={colors.onSurfaceVariant} />
                  <T v="monoSm" color={colors.onSurfaceVariant}>
                    {b.formats.includes('audio') ? formatDuration(b.audioDurationSec) : `${b.pages} pp`}
                  </T>
                </View>
                <T v="monoSm" color={colors.secondary}>
                  {formatPrice(b.price)}
                </T>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Trending & new */}
      <View>
        <SectionHeader title="Trending & New" action="See list" onAction={() => tabs.navigate('Explore')} />
        <View style={{ gap: spacing.md }}>
          {trending.map(b => (
            <Pressable key={b.id} style={styles.listRow} onPress={() => open(b.id)} accessibilityRole="button">
              <BookCover book={b} width={56} />
              <View style={{ flex: 1, gap: 2 }}>
                {b.badge && (
                  <T v="labelSm" color={colors.secondary}>
                    {b.badge}
                  </T>
                )}
                <T v="titleMd" numberOfLines={1}>
                  {b.title}
                </T>
                <T v="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
                  {b.author} · {b.pages && !b.formats.includes('audio') ? `${b.pages} pages` : formatLabel(b)}
                </T>
              </View>
              <Rating value={b.rating} />
            </Pressable>
          ))}
        </View>
      </View>
    </TabScreen>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: {
    backgroundColor: colors.secondaryContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  continueCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.outlineVariant,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  featured: {
    backgroundColor: colors.primaryContainer,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  stack: { flexDirection: 'row', alignItems: 'flex-end', paddingRight: spacing.sm },
  recCard: {
    flex: 1,
    gap: 6,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.outlineVariant,
  },
});

export default HomeScreen;
