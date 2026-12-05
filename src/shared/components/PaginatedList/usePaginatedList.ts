import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { devLog } from '@/shared/utils/logger';

import {
  PaginatedListControlState,
  UsePaginatedListStoreActionParams,
} from '@/shared/components/PaginatedList/PaginatedList.types';
import {
  startLoadingList,
  stopLoadingList,
  updateListItems,
  initPaginatedList,
  resetList,
} from '@/shared/store/actions/PaginatedListActions';

export function usePaginatedListStoreAction<T>({
  listKey,
  action,
  dataKey,
  totalKey,
  basePayload,
  options = {},
  shouldReset = false,
  pageNumberKey,
  pageSizeKey,
}: UsePaginatedListStoreActionParams<T>) {
  const dispatch: any = useDispatch();
  const state: PaginatedListControlState = useSelector(
    (store: SystemReducerStatesType) => store.PaginatedList[listKey],
  );
  const {
    pageSize = 10,
    scrollThreshold = 0.15,
    contentBuffer = 24,
    pageNo = 1,
  } = options;

  const paginationMetaRef = useRef({
    listHeight: 0,
    contentHeight: 0,
    hasScrolled: false,
    momentumScrollInProgress: false,
  });

  // ------------------------------
  // BUILD PAYLOAD
  // ------------------------------
  const buildPayload = (page: number) => ({
    ...basePayload,
    [pageNumberKey || 'pageNo']: page,
    [pageSizeKey || 'pageSize']: pageSize,
  });

  // ------------------------------
  // FETCH DATA
  // ------------------------------
  const loadData = async (
    mode: 'initial' | 'refresh' | 'loadMore',
    cached: boolean = false,
  ) => {
    await dispatch(startLoadingList({ listKey, mode }));

    if (cached) {
      await dispatch(stopLoadingList(listKey));
      return;
    }
    const nextPage = mode === 'loadMore' ? state.pageNo + 1 : pageNo;

    try {
      const payload = buildPayload(nextPage);

      // Fetch data
      const res: any = await action(payload);
      
      devLog(res, 'On Fetch ...');

      await dispatch(
        updateListItems({
          listKey: listKey,
          items: dataKey ? res[dataKey] : res,
          mode: mode,
          totalCount: res[totalKey],
          requestedPage:nextPage
        }),
      );
    } catch (error) {
      devLog('Pagination Error:', error);
    } finally {
      await dispatch(stopLoadingList(listKey));
    }
  };

  // ------------------------------
  // SYNC CACHED LIST (Redux updates)
  // ------------------------------

  // for testing state puroses
  // useEffect(() => {
  //   console.log(listKey,' - ', state, 'UPDATED STORE');
  // }, [state]);

  useEffect(() => {
    if (state) {
      loadData('initial', true);
      return;
    }

    dispatch(
      initPaginatedList({
        listKey,
        pageSize: pageSize,
        list: [],
        totalCount: 0,
        pageNo: 0,
      }),
    );

    loadData('initial');

    if (shouldReset)
      return () => {
        dispatch(resetList(listKey));
      };
  }, [JSON.stringify(basePayload)]);

  // ------------------------------
  // HANDLERS
  // ------------------------------
  const handleRefresh = () => {
    paginationMetaRef.current.hasScrolled = false;
    paginationMetaRef.current.momentumScrollInProgress = true;
    loadData('refresh');
  };

  const handleLoadMore = () => {
    const canLoad =
      state?.hasMore &&
      !state?.loading.initial &&
      !state?.loading.refreshing &&
      !state?.loading.loadMore &&
      paginationMetaRef.current.contentHeight >
        paginationMetaRef.current.listHeight + contentBuffer &&
      paginationMetaRef.current.hasScrolled &&
      !paginationMetaRef.current.momentumScrollInProgress;

    if (canLoad) {
      paginationMetaRef.current.momentumScrollInProgress = true;
      loadData('loadMore');
    }
  };

  const handleMomentumScrollBegin = () => {
    paginationMetaRef.current.hasScrolled = true;
    paginationMetaRef.current.momentumScrollInProgress = false;
  };

  const handleLayout = (height: number) => {
    paginationMetaRef.current.listHeight = height;
  };

  const handleContentSizeChange = (height: number) => {
    paginationMetaRef.current.contentHeight = height;
  };

  const onScrollBeginDrag = () => {
    paginationMetaRef.current.hasScrolled = true;
  };

  return {
    list: state?.list || [],
    hasMore: state?.hasMore,
    loadingInitial: state?.loading.initial,
    loadingMore: state?.loading.loadMore,
    refreshing: state?.loading.refreshing,
    handleRefresh,
    handleLoadMore,
    handleMomentumScrollBegin,
    handleLayout,
    handleContentSizeChange,
    scrollThreshold,
    onScrollBeginDrag,
  };
}
