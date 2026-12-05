import React from 'react';
import { useRoute } from '@react-navigation/native';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { PageHeader } from '@/shared/ui';
import RetrievedQuotes from '@/features/quotes/components/RetrievedQuotes/RetrievedQuotes';
import { QuoteApi } from '@/features/quotes/components/RetrievedQuotes/RetrievedQuotes.types';

export default function RetrievedQuotesScreen() {
  const route = useRoute();
  const quotes = ((route.params as { quotes?: QuoteApi[] } | undefined)?.quotes ?? []) as QuoteApi[];

  return (
    <CustomLayout background="tinted" Header={<PageHeader title="Your quotes" />}>
      <RetrievedQuotes quotes={quotes} />
    </CustomLayout>
  );
}
