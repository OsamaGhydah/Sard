import { createSlice } from '@reduxjs/toolkit';

import { PaginatedListsScopedState } from '@/shared/components/PaginatedList/PaginatedList.types';
import { devLog } from '@/shared/utils/logger';
import {
  INIT_PAGINATED_LIST,
  START_LOADING_LIST,
  STOP_LOADING_LIST,
  UPDATE_LIST_ITEMS,
  RESET_LIST,
} from '@/shared/store/actions/PaginatedListActions';

const initialState: PaginatedListsScopedState = {};

export const PaginatedListReducer = createSlice({
  name: 'PaginatedList',
  initialState,
  reducers: {},
  extraReducers: builder => {
    // Initialize a new paginated list
    builder.addCase(INIT_PAGINATED_LIST, (state, action: any) => {
      const {
        listKey,
        list = [],
        totalCount = 0,
        pageSize = 10,
        pageNo = 0,
      } = action.payload;
      state[listKey] = {
        list,
        pageNo: pageNo,
        pageSize,
        totalCount,
        loading: { initial: false, refreshing: false, loadMore: false },
        hasMore: false,
      };
    });

    // Start loading (initial, refresh, or loadMore)
    builder.addCase(START_LOADING_LIST, (state, action: any) => {
      const { listKey, mode } = action.payload; // mode = 'initial' | 'refresh' | 'loadMore'
      if (!state[listKey]) return;
      state[listKey].loading = {
        initial: mode === 'initial',
        refreshing: mode === 'refresh',
        loadMore: mode === 'loadMore',
      };
      devLog(listKey, ' - ', state[listKey].loading, 'loadingggg');
    });

    // Stop all loading
    builder.addCase(STOP_LOADING_LIST, (state, action: any) => {
      const { listKey } = action.payload;
      if (!state[listKey]) return;
      state[listKey].loading = {
        initial: false,
        refreshing: false,
        loadMore: false,
      };

      devLog(listKey, ' - ', 'stopped');
    });

    // Update list items (initial load or load more)
    builder.addCase(UPDATE_LIST_ITEMS, (state, action: any) => {
      const { listKey, items, mode = 'initial', totalCount ,  requestedPage } = action.payload;
      if (!state[listKey]) return;
      const current = state[listKey];

      devLog(current, 'Current ');

      const safeItems = Array.isArray(items) ? items : [];
      const safeCurrentList = Array.isArray(current.list) ? current.list : [];

      let newList =
        mode === 'loadMore' ? [...safeCurrentList, ...safeItems] : safeItems;

      if (mode === 'refresh') newList = [...safeItems];

      // For Casses that not have total count in API
      const lastBatchSize = safeItems.length;

      const hasMore =
        typeof totalCount === 'number'
          ? newList.length < totalCount
          : lastBatchSize === (current.pageSize ?? 10);

      state[listKey] = {
        ...current,
        list: newList,
        pageNo: requestedPage,
        totalCount,
        hasMore: hasMore,
      };
      devLog(listKey, ' - ', state[listKey].loading, 'loadingggg');
    });

    // Reset list completely
    builder.addCase(RESET_LIST, (state, action: any) => {
      const { listKey } = action.payload;
      delete state[listKey];
    });
  },
}).reducer;
