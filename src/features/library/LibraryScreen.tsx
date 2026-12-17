import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TabScreen } from '@/shared/sard-ui/layout';
import { BookCover, EmptyState, ProgressBar, SectionHeader, T } from '@/shared/sard-ui/components';
import Icon from '@/shared/sard-ui/Icon';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { catalog, formatDate, timeLeft } from '@/shared/data/catalog';
import { useInProgress, useLibrary, useRootNav } from '@/shared/data/hooks';
import type { Book, Progress } from '@/shared/data/types';

const TABS = ['Purchased', 'Downloaded', 'History'] as const;
type Tab = (typeof TABS)[number];

const status = (p?: Progress) => (!p || p.percent === 0 ? 'Not started' : p.percent >= 100 ? 'Finished' : `${p.percent}% read`);

const LibraryScreen = () => {
  const nav = useRootNav();
  const tabs = useNavigation<any>();
  const lib = useLibrary();
  const [tab, setTab] = useState<Tab>('Purchased');
  const current = useInProgress()[0];

  const list: Book[] = useMemo(() => {
    if (tab === 'Purchased') {
      return catalog.many(lib.purchased);
    }
    if (tab === 'Downloaded') {
      return catalog.many(lib.downloaded);
    }
    return catalog.many(
      Object.entries(lib.progress)
        .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))
        .map(([id]) => id),
    );
  }, [tab, lib]);

  const resume = (b: Book, p?: Progress) =>
    nav.navigate(p?.mode === 'audio' || !b.formats.includes('ebook') ? 'Player' : 'Reader', { bookId: b.id });

  return (
    <TabScreen>
      <View style={{ gap: spacing.lg }}>
        <T v="headlineLgMobile">My Library</T>
        <View style={styles.tabs} accessibilityRole="tablist">
          {TABS.map(t => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === t }}
              onPress={() => setTab(t)}
              style={[styles.tab, tab === t && styles.tabActive]}
            >
              <T v="labelLg" color={tab === t ? colors.onPrimary : colors.onSurfaceVariant}>
                {t}
              </T>
            </Pressable>
          ))}
        </View>
      </View>

      {lib.purchased.length === 0 ? (
        <EmptyState
          icon="library"
          title="Your shelf is waiting"
          body="Books and audiobooks you purchase or download for offline listening will appear here."
          action="Explore Curated Books"
          onAction={() => tabs.navigate('Explore')}
        />
      ) : (
        <>
          {tab === 'Purchased' && current && (
            <View>
              <SectionHeader title="Continue Where You Left Off" />
              <Pressable style={styles.continue} onPress={() => resume(current.book, current.progress)} accessibilityRole="button">
                <BookCover book={current.book} width={60} />
                <View style={{ flex: 1, gap: 4 }}>
                  <T v="labelSm" color={colors.secondaryContainer}>
                    {current.progress.mode === 'audio' ? 'Audiobook' : 'E-Book'}
                    {lib.downloaded.includes(current.book.id) ? ' · Downloaded' : ''}
                  </T>
                  <T v="headlineSm" color={colors.onPrimary} numberOfLines={1}>
                    {current.book.title}
                  </T>
                  <ProgressBar value={current.progress.percent} color={colors.secondaryContainer} track="rgba(255,255,255,0.15)" />
                  <T v="monoSm" color={colors.onPrimaryContainer}>
                    {current.progress.percent}% · {timeLeft(current.book, current.progress.percent)} left
                  </T>
                </View>
                <View style={styles.playBtn}>
                  <Icon name="play" size={20} color={colors.primary} />
                </View>
              </Pressable>
            </View>
          )}

          <View>
            <SectionHeader
              title={tab === 'Purchased' ? 'All Owned Titles' : tab === 'Downloaded' ? 'Available Offline' : 'Recently Opened'}
              meta={`${list.length}`}
            />
            {list.length === 0 ? (
              <EmptyState
                icon={tab === 'Downloaded' ? 'download' : 'timer'}
                title={tab === 'Downloaded' ? 'Nothing downloaded yet' : 'No reading history yet'}
                body={
                  tab === 'Downloaded'
                    ? 'Open a book you own and tap Download Offline to keep it on this device.'
                    : 'Books you open will be listed here.'
                }
              />
            ) : (
              <View style={{ gap: spacing.md }}>
                {list.map(b => {
                  const p = lib.progress[b.id];
                  const offline = lib.downloaded.includes(b.id);
                  return (
                    <Pressable
                      key={b.id}
                      accessibilityRole="button"
                      onPress={() => nav.navigate('BookDetails', { bookId: b.id })}
                      style={styles.row}
                    >
                      <BookCover book={b} width={52} />
                      <View style={{ flex: 1, gap: 4 }}>
                        <T v="titleMd" numberOfLines={1}>
                          {b.title}
                        </T>
                        <T v="bodySm" color={colors.onSurfaceVariant}>
                          {b.author} · {tab === 'History' && p ? formatDate(p.updatedAt) : status(p)}
                        </T>
                        {!!p && p.percent > 0 && p.percent < 100 && <ProgressBar value={p.percent} height={3} />}
                      </View>
                      <View accessible accessibilityLabel={offline ? 'Downloaded offline' : 'Cloud only'}>
                        <Icon
                          name={offline ? 'check_circle' : 'cloud_download'}
                          size={20}
                          color={offline ? colors.success : colors.onSurfaceVariant}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </>
      )}
    </TabScreen>
  );
};

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: colors.surfaceContainerHigh, borderRadius: radius.full, padding: 4 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.full },
  tabActive: { backgroundColor: colors.primary },
  continue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.primaryContainer,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.outlineVariant,
  },
});

export default LibraryScreen;
