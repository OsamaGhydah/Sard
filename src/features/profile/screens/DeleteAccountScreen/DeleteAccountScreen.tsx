import React from 'react';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { PageHeader } from '@/shared/ui';
import DeleteAcount from '@/features/profile/components/DeleteAccount/DeleteAccount';

export default function DeleteAcountScreen() {
  return (
    <CustomLayout background="white" Header={<PageHeader title="Delete account" />}>
      <DeleteAcount />
    </CustomLayout>
  );
}
