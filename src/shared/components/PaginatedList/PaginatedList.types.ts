import { StyleProp, ViewStyle } from 'react-native';

export type PaginatedFlashListProps<T> = {
  pagination: {
    list: T[];
    loadingInitial: boolean;
    loadingMore: boolean;
    refreshing: boolean;
    handleRefresh: () => void;
    handleLoadMore: () => void;
    handleMomentumScrollBegin: () => void;
    handleLayout: (h: number) => void;
    handleContentSizeChange: (h: number) => void;
    onScrollBeginDrag: () => void;
  };
  renderItem: any;
  keyExtractor: (item: T, index: number) => string;

  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollThreshold?: number;
  estimatedItemSize?: number;
  emptyText?: string;
  padding?: number;
  SkeletonLoader?: React.ReactNode;
  emptyComponent?: React.ReactNode;
  numColumns?: number;
  footerHeight?: number;
};

export type PaginatedListControlState<T = any> = {
  list: T[];
  pageNo: number;
  pageSize: number;
  totalCount: number;
  loading: {
    initial: boolean;
    refreshing: boolean;
    loadMore: boolean;
  };
  hasMore: boolean;
};

export type PaginatedListsScopedState = {
  [listKey: string]: PaginatedListControlState;
};

export interface PaginatedOptions {
  pageSize?: number;
  pageNo?: number;
  scrollThreshold?: number;
  contentBuffer?: number;
}

export type UsePaginatedListStoreActionParams<T> = {
  listKey: string;
  action: (payload: any) => any;
  dataKey: string;
  totalKey: string;
  basePayload: any;
  options?: PaginatedOptions;
  shouldReset?: boolean;
  pageNumberKey?: string;
  pageSizeKey?: string;
};
