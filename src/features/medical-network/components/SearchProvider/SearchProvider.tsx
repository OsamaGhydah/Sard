import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { outsideMargin } from '@/shared/theme/globalStyles';
import SearchProviderCard from '@/features/medical-network/components/SearchProviderCard/SearchProviderCard';
import { View } from 'react-native';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { PaginatedFlashList } from '@/shared/components/PaginatedList/PaginatedList';
import { usePaginatedListStoreAction } from '@/shared/components/PaginatedList/usePaginatedList';
import { InvokeAPI } from '@/shared/api/apiInvoker';
import { DataSourcesIds } from '@/shared/config/env';
import { ProviderFilterParams } from '@/features/medical-network/components/SearchProvider/SearchProvider.types';
import useRTLDirection from '@/shared/hooks/useRTL';
import SearchProvidersListSkeleton from '@/features/medical-network/components/SearchProvider/components/SearchProvidersListSkeleton/SearchProvidersListSkeleton';
import { devLog } from '@/shared/utils/logger';

const SearchProvider = () => {
  const isRTL = useRTLDirection();

  const FormValues = useSelector(
    (state: SystemReducerStatesType) =>
      state.Integration.searchProviderFormValue,
  );

  const payloadRef = React.useRef<ProviderFilterParams>(null);

  payloadRef.current = {
    ProviderType: FormValues?.ProviderType || null,
    ProviderName: FormValues?.ProviderName || '',
    Specialty: FormValues?.ProviderSpecialty,
    CityCode: FormValues?.CityCode,
    AreaCode: FormValues?.AreaCode,
    lang: isRTL ? '2' : '1',
  };

  useEffect(() => {}, []);

  const getProviderData = async (payload: ProviderFilterParams) => {
    devLog(payload, 'Payload ?.');
    devLog(payloadRef.current, 'Current ..');

    return await InvokeAPI(DataSourcesIds.dtSearchProviderByNetwork, payload);
  };

  // ===================================================================================

  const pagination = usePaginatedListStoreAction({
    // Redux store cache key
    listKey: `Providers`,

    // API action used for pagination
    action: getProviderData,

    // Response key containing the list items
    dataKey: '',

    // Response key containing total records count
    totalKey: 'totalRecords',

    // Static payload sent with every request (initialized once)
    basePayload: payloadRef.current!,

    // Custom Pagination Keys
    pageSizeKey: 'PageSize',
    pageNumberKey: 'PageNumber',

    // Whether to clear cached data on init
    shouldReset: true,
  });

  const renderProviders = ({ item }: any) => {
    return <SearchProviderCard data={item} />;
  };

  return (
    <View style={{ flex: 1, marginVertical: outsideMargin }}>
      <PaginatedFlashList
        pagination={pagination}
        renderItem={renderProviders}
        keyExtractor={(item, index) => String(item?.ID ?? index)}
        SkeletonLoader={<SearchProvidersListSkeleton />}
      />
    </View>
  );
};
export default SearchProvider;
