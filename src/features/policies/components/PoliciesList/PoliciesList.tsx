import React, { useCallback, useEffect, useState } from 'react';
import { Text } from 'react-native';
import { useSelector } from 'react-redux';
import PolicyCard from '@/features/policies/components/PoliciesCard/PoliciesCard';
import {
  getTodayAndPastDateByYears,
  getUserOptionValue,
} from '@/shared/utils/helpers';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { PoliciesTabs } from '@/shared/constants/PoliciesTabsEnum';
import { custmerPortalVariables } from '@/shared/config/env';
import { heightPercentage } from '@/shared/utils/dimensions';
import { IPolicyItem } from '@/features/policies/types/IPolicies';
import { loadDocuments } from '@/shared/api/apiMapper';
import { usePaginatedListStoreAction } from '@/shared/components/PaginatedList/usePaginatedList';
import { PaginatedFlashList } from '@/shared/components/PaginatedList/PaginatedList';
import PoliciesListSkeleton from '@/features/policies/components/PoliciesList/components/PoliciesListSkeleton/PoliciesListSkeleton';
import { Loader } from '@/shared/ui';
import { devLog } from '@/shared/utils/logger';

type PropsType = {
  policyType: number;
};

export default function PoliciesList(props: PropsType) {
  // const pageSize = 10;
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [showPageLoader, setShowPageLoader] = useState(false);

  // const [page, setPage] = useState(1);
  // const [refreshing, setRefreshing] = useState(false);
  // const [initialLoading, setInitialLoading] = useState(true);
  // const [loadingMore, setLoadingMore] = useState(false);
  // const [hasMore, setHasMore] = useState(true);

  // Guards for onEndReached
  // const onEndReachedCalledDuringMomentum = useRef(false);
  // const userHasScrolled = useRef(false);

  // Track sizes to know if there’s actually scrollable content
  // const [listHeight, setListHeight] = useState(0);
  // const [contentHeight, setContentHeight] = useState(0);
  // const hasEnoughContent = contentHeight > listHeight + 24; // small buffer

  // const dispatch = useDispatch<AppDispatch>();

  // const policyList = useSelector(
  //   (state: SystemReducerStatesType) =>
  //     state.Policies.policiesByType[props.policyType] || [],
  // );

  // const userOptions = useSelector(
  //   (state: SystemReducerStatesType) => state.UserAccount.userOptions,
  // );

  // const customerId = getUserOptionValue(userOptions, 'CustomerId');
  // const { today, pastDate } = getTodayAndPastDateByYears(5);

  // const fetchPolicies = async (
  //   pageNo = 1,
  //   mode: 'initial' | 'refresh' | 'loadMore' = 'initial',
  // ) => {
  //   if (!customerId) {
  //     setInitialLoading(false);
  //     return;
  //   }

  //   if (mode === 'refresh') setRefreshing(true);
  //   else if (mode === 'loadMore') setLoadingMore(true);
  //   else setInitialLoading(true);
  //   const payload: IGetPoliciesPayload = {
  //     intCustomerId: customerId,
  //     intInsuranceClass:
  //       props.policyType == PoliciesTabs.Travel
  //         ? custmerPortalVariables.intInsuranceClass
  //         : null,
  //     dtmFromIssueDate: pastDate.toISOString(),
  //     dtmToIssueDate: today.toISOString(),
  //     pageSize,
  //     pageNo,
  //     culture: 'ar-sa',
  //   };

  //   try {
  //     const result: any =
  //       mode === 'initial' && policyList.length // use cache, avoid refetch
  //         ? policyList
  //         : await dispatch(getPolicies(payload, props.policyType));

  //     // 🔧 IMPORTANT: handle both array (cache) and {payload} (thunk result)
  //     const returnedData = Array.isArray(result)
  //       ? result
  //       : (result?.payload ?? []);

  //     if (mode === 'loadMore') {
  //       if (returnedData.length < pageSize) setHasMore(false);
  //     } else {
  //       setHasMore(returnedData.length >= pageSize);
  //     }
  //   } finally {
  //     setInitialLoading(false);
  //     setRefreshing(false);
  //     setLoadingMore(false);
  //   }
  // };

  // // Reset when tab/policyType changes
  useEffect(() => {
    setSelectedId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.policyType]);

  // const onRefresh = () => {
  //   setPage(1);
  //   setHasMore(true);
  //   // also block endReached until the user scrolls again
  //   onEndReachedCalledDuringMomentum.current = true;
  //   userHasScrolled.current = false;
  //   fetchPolicies(1, 'refresh');
  // };

  // const tryLoadMore = () => {
  //   console.log('List Reached End..');
  //   if (
  //     !loadingMore &&
  //     hasMore &&
  //     !initialLoading &&
  //     !refreshing &&
  //     hasEnoughContent &&
  //     userHasScrolled.current &&
  //     !onEndReachedCalledDuringMomentum.current
  //   ) {
  //     onEndReachedCalledDuringMomentum.current = true; // prevent repeat during same momentum
  //     const nextPage = page + 1;
  //     setPage(nextPage);
  //     fetchPolicies(nextPage, 'loadMore');
  //   }
  // };

  const userOptions = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userOptions,
  );

  const customerId = getUserOptionValue(userOptions, 'CustomerId');

  const payloadRef = React.useRef<any>(null);

  if (!payloadRef.current && customerId) {
    const { today, pastDate } = getTodayAndPastDateByYears(5);

    payloadRef.current = {
      intCustomerId: customerId,
      intInsuranceClass:
        props.policyType === PoliciesTabs.Travel
          ? custmerPortalVariables.intInsuranceClass
          : null,
      dtmFromIssueDate: pastDate.toISOString(),
      dtmToIssueDate: today.toISOString(),
      culture: 'ar-sa',
    };
  }

  const loadDocumentsByType = useCallback(
    async (payload: any) => {
      const result = await loadDocuments(payload, props.policyType);
      devLog('loadDocumentsByType', payload, props.policyType);
      devLog('result', result);
      return result;
    },
    [props.policyType],
  );

  const pagination = usePaginatedListStoreAction({
    // Redux store cache key
    listKey: `policies-${props.policyType}`,

    // API action used for pagination
    action: loadDocumentsByType,

    // Response key containing the list items
    dataKey: 'data',

    // Response key containing total records count
    totalKey: 'totalRecords',

    // Static payload sent with every request (initialized once)
    basePayload: payloadRef.current!,

    // Pagination configuration
    options: { pageSize: 10, pageNo: 1 },

    // Whether to clear cached data on init
    shouldReset: true,
  });

  const renderItem = ({ item, index }: any) => (
    <PolicyCard
      key={item.ID}
      status={item?.status}
      policyNumber={item.SEGMENT_CODE || 'N/A'}
      validFrom={new Date(item.EFFECTIVE_DATE).toLocaleDateString()}
      validTo={new Date(item.EXPIRY_DATE).toLocaleDateString()}
      policyTypeId={item?.policY_TYPE_ID}
      policyId={item?.ID}
      index={index}
      selectedId={selectedId}
      setSelectedId={setSelectedId}
      setShowPageLoader={setShowPageLoader}
    />
  );

  const keyExtractor = useCallback(
    (item: IPolicyItem) => item.ID.toString(),
    [],
  );

  const renderEmpty = (
    <Text style={{ textAlign: 'center', marginTop: 32 }}>
      No policies found.
    </Text>
  );

  // // === Render ===
  // if (initialLoading) {
  //   return <ActivityIndicator size="large" style={{ marginTop: 32 }} />;
  // }

  // const showEmpty = !refreshing && !loadingMore && policyList.length === 0;

  return (
    <>
      <PaginatedFlashList
        pagination={pagination}
        keyExtractor={keyExtractor}
        footerHeight={heightPercentage(8)}
        renderItem={renderItem}
        emptyText=" No policies found."
        emptyComponent={renderEmpty}
        SkeletonLoader={<PoliciesListSkeleton></PoliciesListSkeleton>}
      />
      <Loader loading={showPageLoader} opacity={0.2} />
    </>
  );
}
