import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { TabScreen } from '@/shared/sard-ui/layout';
import { BookCover, EmptyState, IconButton, T } from '@/shared/sard-ui/components';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { catalog, formatLabel, formatPrice } from '@/shared/data/catalog';
import { useLibrary, useRootNav } from '@/shared/data/hooks';
import { useAppDispatch } from '@/shared/store/store';
import { libraryActions } from '@/shared/store/slices';

const FavoritesScreen = () => {
  const nav = useRootNav();
  const tabs = useNavigation<any>();
  const dispatch = useAppDispatch();
  const books = catalog.many(useLibrary().favorites);

  return (
    <TabScreen>
      <View style={{ gap: 4 }}>
        <T v="headlineLgMobile">Favorites</T>
        <T v="bodyMd" color={colors.onSurfaceVariant}>
          Curated for your next quiet hour
        </T>
      </View>

      {books.length === 0 ? (
        <EmptyState
          icon="heart"
          title="Your saved shelf is quiet"
          body="Tap the heart on any book or audiobook to keep it here for later."
          action="Discover New Titles"
          onAction={() => tabs.navigate('Explore')}
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {books.map(b => (
            <Pressable
              key={b.id}
              accessibilityRole="button"
              onPress={() => nav.navigate('BookDetails', { bookId: b.id })}
              style={styles.card}
            >
              <BookCover book={b} width={76} />
              <View style={{ flex: 1, gap: 4 }}>
                <T v="headlineSm" numberOfLines={2}>
                  {b.title}
                </T>
                <T v="bodySm" color={colors.onSurfaceVariant}>
                  {b.author} · {formatLabel(b)}
                </T>
                <T v="monoMd" color={colors.secondary} style={{ marginTop: spacing.sm }}>
                  {formatPrice(b.price)}
                </T>
              </View>
              <IconButton
                icon="heart"
                filled
                color={colors.secondary}
                label={`Remove ${b.title} from Favorites`}
                onPress={() => dispatch(libraryActions.toggleFavorite(b.id))}
              />
            </Pressable>
          ))}
        </View>
      )}
    </TabScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.outlineVariant,
  },
});

export default FavoritesScreen;
