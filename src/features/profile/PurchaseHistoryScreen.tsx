import React from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BookCover, EmptyState, IconButton, T } from '@/shared/sard-ui/components';
import { colors, radius, spacing } from '@/shared/sard-ui/theme';
import { catalog, formatDate, formatPrice } from '@/shared/data/catalog';
import { useLibrary } from '@/shared/data/hooks';
import type { RootStackParams } from '@/shared/navigation/types';

const PurchaseHistoryScreen = ({ navigation }: NativeStackScreenProps<RootStackParams, 'PurchaseHistory'>) => {
  const purchases = useLibrary().purchases;
  const total = purchases.reduce((s, p) => s + p.price, 0);

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.top}>
        <IconButton icon="arrow_left" label="Back" onPress={navigation.goBack} />
        <T v="titleLg">Purchase History</T>
      </View>
      <FlatList
        data={purchases}
        keyExtractor={p => p.bookId + p.date}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          purchases.length ? (
            <T v="monoMd" color={colors.onSurfaceVariant} style={{ marginBottom: spacing.sm }}>
              {purchases.length} purchases · {formatPrice(total)} total
            </T>
          ) : undefined
        }
        ListEmptyComponent={<EmptyState icon="receipt" title="No purchases yet" body="Books you buy will be listed here with their receipts." />}
        renderItem={({ item }) => {
          const book = catalog.get(item.bookId);
          if (!book) {
            return null;
          }
          return (
            <Pressable style={styles.row} onPress={() => navigation.navigate('BookDetails', { bookId: book.id })} accessibilityRole="button">
              <BookCover book={book} width={44} />
              <View style={{ flex: 1 }}>
                <T v="titleSm" numberOfLines={1}>
                  {book.title}
                </T>
                <T v="monoSm" color={colors.onSurfaceVariant}>
                  {formatDate(item.date)}
                </T>
              </View>
              <T v="monoMd">{formatPrice(item.price)}</T>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  top: { height: 56, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  list: { padding: spacing.page, gap: spacing.md },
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

export default PurchaseHistoryScreen;
