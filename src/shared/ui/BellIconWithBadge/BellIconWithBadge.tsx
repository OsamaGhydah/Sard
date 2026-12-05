import React, { useLayoutEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import { textSize } from '@/shared/theme/globalStyles';
import BellIcon from '@/assets/SVGs/BellIcon';
import useNotificationCount from '@/shared/hooks/useNotificationCount';

export type PropsType = {
  color: any;
  size: any;
  fillIcon?: boolean;
};

const BellIconWithBadge = (props: PropsType) => {
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  const count: number = useNotificationCount();

  const handleCartPress = () => {
    setUnreadNotificationCount(count);
  };

  useLayoutEffect(() => {
    setUnreadNotificationCount(count);
  }, [count]);

  return (
    <View style={[styles.cartContainer]}>
      <BellIcon
        size={props.size}
        color={props.color}
        fillIcon={props.fillIcon}
      />
      {unreadNotificationCount > 0 && (
        <View
          style={[
            styles.notificationBadge,
            { width: props.size * 0.4, height: props.size * 0.4 },
          ]}></View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cartContainer: {
    width: '12%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 0,
    right: -10,
    backgroundColor: Colors.red,
    borderRadius: 10,
    width: 5,
    height: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationText: {
    color: 'white',
    fontSize: textSize * 0.65,
  },
});

export default BellIconWithBadge;
