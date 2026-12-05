import React from 'react';
import CustomLayout from '@/shared/layout/CustomLayout/CustomLayout';
import { BellIconWithBadge, HeaderIconButton } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { Routes } from '@/shared/navigation/routes';
import { widthPercentage } from '@/shared/utils/dimensions';
import Profile from '@/features/profile/components/Profile/Profile';

// White header (logo + bell) that continues into the identity block.
export default function ProfileScreen({ navigation }: any) {
  const Colors = useColors();
  return (
    <CustomLayout
      background="white"
      hideBackgroundImage
      hideBackButton
      leftComponent={
        <HeaderIconButton
          onPress={() => navigation.navigate(Routes.Notification)}
          accessibilityLabel="Notifications"
        >
          <BellIconWithBadge size={widthPercentage(5)} color={Colors.primary} />
        </HeaderIconButton>
      }
    >
      <Profile />
    </CustomLayout>
  );
}
