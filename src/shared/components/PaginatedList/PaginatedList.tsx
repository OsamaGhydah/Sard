import React, { useMemo } from 'react';
import { RefreshControl, ActivityIndicator, View, FlatList } from 'react-native';
import { heightPercentage } from '@/shared/utils/dimensions';
import { PaginatedFlashListProps } from '@/shared/components/PaginatedList/PaginatedList.types';
import { createStyles } from '@/shared/components/PaginatedList/PaginatedList.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';

export function PaginatedFlashList<T>({
  pagination,
  renderItem,
  keyExtractor,
  scrollThreshold = 0.15,
  emptyText = 'No items found.',
  SkeletonLoader,
  emptyComponent,
  numColumns = 1,
  footerHeight = heightPercentage(10),
  contentContainerStyle,
}: PaginatedFlashListProps<T>) {
  const styles = useMemo(() => createStyles(), []);

  if (pagination.loadingInitial || pagination.loadingInitial === undefined) {
    return SkeletonLoader ? (
      SkeletonLoader
    ) : (
      <ActivityIndicator size="large" style={{ marginTop: 40 }} />
    );
  }

  const renderEmpty = () => {
    return emptyComponent ? (
      emptyComponent
    ) : (
      <TranslatedText style={styles.emptyContainer}>{emptyText}</TranslatedText>
    );
  };

  const renderFooter = () => {
    return pagination?.list?.length > 0 && pagination?.loadingMore ? (
      <ActivityIndicator size="large" style={{ marginVertical: 20 }} />
    ) : (
      <View style={{ paddingBottom: footerHeight }} />
    );
  };

  return (
    <FlatList
      style={{ flex: 1 }}
      data={pagination.list}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      contentContainerStyle={[
        styles.contentContainerStyle,
        contentContainerStyle,
      ]}
      onEndReached={pagination.handleLoadMore}
      onEndReachedThreshold={scrollThreshold}
      onMomentumScrollBegin={pagination.handleMomentumScrollBegin}
      onLayout={e => pagination.handleLayout(e.nativeEvent.layout.height)}
      onContentSizeChange={(w, h) => pagination.handleContentSizeChange(h)}
      refreshControl={
        <RefreshControl
          refreshing={pagination.refreshing}
          onRefresh={pagination.handleRefresh}
        />
      }
      ListEmptyComponent={renderEmpty}
      ListFooterComponent={renderFooter}
      numColumns={numColumns}
      onScrollBeginDrag={pagination.onScrollBeginDrag}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    />
  );
}
