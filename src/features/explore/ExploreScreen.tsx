import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { TabScreen } from '@/shared/sard-ui/layout';
import { BookCover, Chip, EmptyState, IconButton, SectionHeader, T } from '@/shared/sard-ui/components';
import Icon, { IconName } from '@/shared/sard-ui/Icon';
import { colors, radius, spacing, type } from '@/shared/sard-ui/theme';
import { catalog, formatLabel, formatPrice } from '@/shared/data/catalog';
import { useRootNav } from '@/shared/data/hooks';
import type { TabParams } from '@/shared/navigation/types';

const FORMATS = [
  { id: 'all', label: 'All Formats' },
  { id: 'ebook', label: 'E-Books' },
  { id: 'audio', label: 'Audiobooks' },
  { id: 'bilingual', label: 'Bilingual' },
] as const;
type FormatFilter = (typeof FORMATS)[number]['id'];

const ExploreScreen = ({ route }: BottomTabScreenProps<TabParams, 'Explore'>) => {
  const nav = useRootNav();
  const [query, setQuery] = useState('');
  const [format, setFormat] = useState<FormatFilter>('all');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(true);

  useEffect(() => {
    if (route.params?.categoryId !== undefined) {
      setCategoryId(route.params.categoryId);
    }
    if (route.params?.query !== undefined) {
      setQuery(route.params.query);
    }
  }, [route.params]);

  const results = useMemo(() => catalog.search(query, { format, categoryId }), [query, format, categoryId]);
  const categories = catalog.categories();

  return (
    <TabScreen keyboardShouldPersistTaps="handled">
      <View style={{ gap: spacing.lg }}>
        <T v="headlineLgMobile">Explore the Catalog</T>
        <View style={styles.searchRow}>
          <View style={styles.search}>
            <Icon name="search" size={18} color={colors.onSurfaceVariant} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Title, author, narrator, or ISBN"
              placeholderTextColor={colors.outline}
              style={styles.input}
              returnKeyType="search"
              accessibilityLabel="Search the catalog"
              autoCorrect={false}
            />
            {!!query && <IconButton icon="close" label="Clear search" size={16} color={colors.onSurfaceVariant} onPress={() => setQuery('')} />}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Toggle filters"
            accessibilityState={{ expanded: showFilters }}
            onPress={() => setShowFilters(s => !s)}
            style={[styles.filterBtn, showFilters && { backgroundColor: colors.primary }]}
          >
            <Icon name="sliders" size={20} color={showFilters ? colors.onPrimary : colors.onSurface} />
          </Pressable>
        </View>
        {showFilters && (
          <View style={styles.chips}>
            {FORMATS.map(f => (
              <Chip key={f.id} label={f.label} active={format === f.id} onPress={() => setFormat(f.id)} />
            ))}
          </View>
        )}
      </View>

      {!query && (
        <View>
          <SectionHeader title="Trending Searches" />
          <View style={styles.chips}>
            {catalog.trendingSearches().map(t => (
              <Chip key={t} icon="trending" label={t} onPress={() => setQuery(t)} />
            ))}
          </View>
        </View>
      )}

      <View>
        <SectionHeader title="Categories & Genres" />
        <View style={styles.grid}>
          {categories.map(c => {
            const active = categoryId === c.id;
            return (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setCategoryId(active ? null : c.id)}
                style={[styles.category, active && styles.categoryActive]}
              >
                <Icon name={c.icon as IconName} size={22} color={active ? colors.onPrimary : colors.secondary} />
                <T v="titleSm" color={active ? colors.onPrimary : colors.onSurface}>
                  {c.name}
                </T>
                <T v="monoSm" color={active ? colors.onPrimaryContainer : colors.onSurfaceVariant}>
                  {c.count} {c.count === 1 ? 'title' : 'titles'}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View>
        <SectionHeader title="Catalog Results" meta={`${results.length} ${results.length === 1 ? 'book' : 'books'}`} />
        {results.length === 0 ? (
          <EmptyState
            icon="search"
            title="No books match yet"
            body="Try a different title or author, or clear the filters."
            action="Clear filters"
            onAction={() => {
              setQuery('');
              setFormat('all');
              setCategoryId(null);
            }}
          />
        ) : (
          <View style={{ gap: spacing.md }}>
            {results.map(b => (
              <Pressable
                key={b.id}
                accessibilityRole="button"
                onPress={() => nav.navigate('BookDetails', { bookId: b.id })}
                style={styles.result}
              >
                <BookCover book={b} width={52} />
                <View style={{ flex: 1, gap: 2 }}>
                  <T v="titleMd" numberOfLines={1}>
                    {b.title}
                  </T>
                  <T v="bodySm" color={colors.onSurfaceVariant} numberOfLines={1}>
                    {b.author} · {formatLabel(b)}
                  </T>
                </View>
                <T v="monoMd" color={colors.secondary}>
                  {formatPrice(b.price)}
                </T>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </TabScreen>
  );
};

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', gap: spacing.sm },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  input: { flex: 1, ...type.bodyMd, color: colors.onSurface, paddingVertical: spacing.sm },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceContainerHigh,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  category: {
    width: '46%',
    flexGrow: 1,
    padding: spacing.lg,
    gap: 6,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLow,
  },
  categoryActive: { backgroundColor: colors.primary },
  result: {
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

export default ExploreScreen;
