import React from 'react';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { PageHeader } from '@/shared/ui';
import PersonalInfoForm from '@/features/profile/components/PersonalInfoForm/PersonalInfoForm';

export default function PersonalInformationScreen() {
  return (
    <CustomLayout background="white" Header={<PageHeader title="Personal information" />}>
      <PersonalInfoForm />
    </CustomLayout>
  );
}
