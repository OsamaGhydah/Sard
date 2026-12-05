import React from 'react';
import {Image, View, Text, TouchableOpacity} from 'react-native';
import {styles} from '@/features/chat/components/ChatListItem/ChatListItem.styles';
import {translateKey} from '@/shared/i18n/TranslatedText/TranslatedText.service';
import {CustomColumnView, CustomRowView, CustomText} from '@/shared/ui';
import useRTLDirection from '@/shared/hooks/useRTL';
import {marginFor} from '@/shared/utils/direction';

export const ChatListItem = ({chat, onPress}: any) => {
  const isRTL = useRTLDirection();

  // Fallback: if no avatar, show user initials
  const getInitials = (fullName: string) => {
    if (!fullName) return '';
    const names = fullName.trim().split(' ');
    const initials =
      names[0][0] + (names.length > 1 ? names[names.length - 1][0] : '');
    return initials.toUpperCase();
  };

  const renderAvatarOrInitials = () => {
    if (chat.avatar) {
      return <Image source={{uri: chat.avatar}} style={styles.avatar} />;
    } else {
      const initials = getInitials(chat.name);
      return (
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      );
    }
  };

  return (
    <TouchableOpacity style={[styles.chatItem]} onPress={onPress}>
      <CustomRowView style={styles.chatItemContent}>
        <CustomColumnView
          style={[styles.avatarContainer, marginFor('right', 12, isRTL)]}>
          {renderAvatarOrInitials()}
          {chat?.isOnline && <View style={styles.onlineIndicator} />}
        </CustomColumnView>

        <CustomColumnView style={styles.infoContainer}>
          <CustomRowView
            style={{justifyContent: 'space-between', width: '100%'}}>
            <Text style={[styles.name]} numberOfLines={1}>
              {chat.name}
            </Text>

            <CustomText style={[styles.time, marginFor('left', 8, isRTL)]}>
              {chat.displayTime}
            </CustomText>
          </CustomRowView>

          <CustomRowView style={styles.messageRow}>
            <CustomText
              style={[styles.message, marginFor('right', 8, isRTL)]}
              numberOfLines={1}>
              {chat.message
                ? chat.message
                : translateKey('No conversations yet. Tap to start chatting!')}
            </CustomText>

            {chat.unread > 0 && (
              <View
                style={[
                  styles.unreadBadge,
                  // {marginLeft: isRTL ? 0 : 8, marginRight: isRTL ? 8 : 0},
                  marginFor('horizontal', 8, isRTL),
                ]}>
                <CustomText style={styles.unreadText}>{chat.unread}</CustomText>
              </View>
            )}
          </CustomRowView>
        </CustomColumnView>
      </CustomRowView>
    </TouchableOpacity>
  );
};
