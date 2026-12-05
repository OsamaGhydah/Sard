import React from 'react';
import { useSelector } from 'react-redux';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { Loader, PageHeader } from '@/shared/ui';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import SOAForm from '@/features/policies/components/SOAForm/SOAForm';

// Tinted page with the lace, white page header.
const SOAFilterScreen = () => {
  const isLoading = useSelector((state: SystemReducerStatesType) => state.SOA.isLoading);
  return (
    <CustomLayout background="tinted" Header={<PageHeader title="Statement of account" />}>
      <SOAForm />
      <Loader loading={isLoading} opacity={0.2} />
    </CustomLayout>
  );
};

export default SOAFilterScreen;
