import React from 'react';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { PageHeader } from '@/shared/ui';
import QuoteRetrievalForm from '@/features/quotes/components/QuoteRetrievalForm/QuoteRetrievalForm';

export default function QuoteRetrievalScreen() {
  return (
    <CustomLayout background="white" Header={<PageHeader title="Quote retrieval" />}>
      <QuoteRetrievalForm />
    </CustomLayout>
  );
}
