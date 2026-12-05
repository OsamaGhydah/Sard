import React from 'react';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { PageHeader } from '@/shared/ui';
import ChangePassword from '@/features/profile/components/ChangePassword/ChangePassword';

export default function ChangePasswordScreen() {
  return (
    <CustomLayout background="white" Header={<PageHeader title="Change password" />}>
      <ChangePassword />
    </CustomLayout>
  );
}
