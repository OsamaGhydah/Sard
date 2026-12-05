export const INIT_PAGINATED_LIST = 'PaginatedList/INIT_PAGINATED_LIST';
export const START_LOADING_LIST = 'PaginatedList/START_LOADING_LIST';
export const STOP_LOADING_LIST = 'PaginatedList/STOP_LOADING_LIST';
export const UPDATE_LIST_ITEMS = 'PaginatedList/UPDATE_LIST_ITEMS';
export const RESET_LIST = 'PaginatedList/RESET_LIST';


// ----------------------------
// Action Creators
// ----------------------------
export const initPaginatedList = (payload: {
  listKey: string;
  list?: any[];
  totalCount?: number;
  pageSize?: number;
  pageNo?: number;
}) => ({
  type: INIT_PAGINATED_LIST,
  payload,
});

export const startLoadingList = (payload: {
  listKey: string;
  mode: 'initial' | 'refresh' | 'loadMore';
}) => ({
  type: START_LOADING_LIST,
  payload,
});

export const stopLoadingList = (listKey: string) => ({
  type: STOP_LOADING_LIST,
  payload: { listKey },
});

export const updateListItems = (payload: {
  listKey: string;
  items: any[];
  mode?: 'initial' | 'refresh' | 'loadMore';
  totalCount: number | undefined;
  requestedPage:number
}) => ({
  type: UPDATE_LIST_ITEMS,
  payload,
});

export const resetList = (listKey: string) => ({
  type: RESET_LIST,
  payload: { listKey },
});
