import React from 'react';
import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import Home from '@/features/home/components/Home/Home';
import HomeSkeleton from '@/features/home/components/HomeSkeleton/HomeSkeleton';

export default function HomeScreen() {
  const bannerSettled = useSelector(
    (state: SystemReducerStatesType) => state.Settings.bannerSettled,
  );

  // Gated here so the skeleton replaces the whole screen, header included.
  if (!bannerSettled) {
    return <HomeSkeleton />;
  }

  return <Home />;
}
