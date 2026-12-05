import React from 'react';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { PageHeader } from '@/shared/ui';
import Feedback from '@/features/contact-us/components/Feedback/Feedback';

export default function FeedbackScreen() {
  return (
    <CustomLayout background="white" Header={<PageHeader title="Contact us" />}>
      <Feedback />
    </CustomLayout>
  );
}
