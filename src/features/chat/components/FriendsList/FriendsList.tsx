import React, {useCallback, useEffect, useLayoutEffect, useState} from 'react';
import { View, FlatList, StyleSheet, LayoutAnimation, RefreshControl, Animated } from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import axios from 'axios';
import {useSelector} from 'react-redux';
import {SearchInput} from '@/shared/ui'; //
import {GetAllFriends} from '@/features/chat/api/friendship.api';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {FunctionWithParamsType} from '@/shared/types/common';
import useLatestMessagesHub from '@/features/chat/hooks/useLatestMessagesHub';
import {ChatListItem} from '@/features/chat/components/ChatListItem/ChatListItem';
import {styles} from '@/features/chat/components/FriendsList/FriendsList.styles';
import {BaseUrl_CHAT} from '@/shared/config/env';
import {FriendsListLoader} from '@/features/chat/components/FriendsList/components/FriendsListLoader/FriendsListLoader';
import {heightPercentage} from '@/shared/utils/dimensions';
import {translateKey} from '@/shared/i18n/TranslatedText/TranslatedText.service';
import useSelectedLanguage from '@/shared/hooks/useLanguage';
import {TranslatedText} from '@/shared/i18n/TranslatedText/TranslatedText';
import useRTLDirection from '@/shared/hooks/useRTL';
import { devLog } from '@/shared/utils/logger';

// Example user ID (replace with real data)

type PropsType = {
  onSelect: FunctionWithParamsType;
};

const FriendsList: React.FC<PropsType> = ({onSelect}) => {
  const {isLoading, latestMessages, messageCount}: any = useLatestMessagesHub();

  // ---- CROSSFADE Animated Values ----
  const [loaderOpacity] = useState(new Animated.Value(1));
  const [listOpacity] = useState(new Animated.Value(0));

  const currentUserToken: any = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.userId,
  );

  devLog(latestMessages, 'Latest Messages ?');

  const [timeTick, setTimeTick] = useState(0);
  const [isUsersLoading, setIsUsersLoading] = useState(true);
  const [hasFinishedMerging, setHasFinishedMerging] = useState(false);

  const [users, setUsers] = useState<any>([]);
  const [chats, setChats] = useState<any>([]);
  const [searchText, setSearchText] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  // Redux
  const latestMessagesSelector: any = useSelector(
    (state: SystemReducerStatesType) => state.PresenceHub.latestMessages,
  );
  const onlineUsers: any = useSelector(
    (state: SystemReducerStatesType) => state.PresenceHub.onlineUsers,
  );
  const SelectedLanguage: any = useSelectedLanguage();
  const isRTL = useRTLDirection();

  const [langKey, setLangKey] = useState(0);

  useLayoutEffect(() => {
    setLangKey(prev => prev + 1); // Re-render form on language change
  }, [SelectedLanguage]);

  // Refresh times every minute (to update "time ago" labels)imag
  useFocusEffect(
    useCallback(() => {
      const intervalId = setInterval(() => {
        setTimeTick(t => t + 1);
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      }, 60000);
      return () => clearInterval(intervalId);
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      fetchUsers();
      return () => {
        setIsUsersLoading(true);
        setUsers([]);
        setChats([]);
        setHasFinishedMerging(false);
      };
    }, []),
  );

  // Merge messages when data is ready
  useFocusEffect(
    useCallback(() => {
      if (isUsersLoading || isLoading) return;
      mergeMessages(latestMessages);
    }, [users, latestMessages]),
  );

  useFocusEffect(
    useCallback(() => {
      if (isUsersLoading || isLoading || !latestMessagesSelector?.length)
        return;
      mergeMessages(latestMessagesSelector);
    }, [latestMessagesSelector]),
  );

  // Fetch all accepted users
  const fetchUsers = async () => {
    try {
      setIsUsersLoading(true);
      const response: any = await GetAllFriends();
      devLog(response, 'REsponse .?');

      // const acceptedUsers = response?.data?.filter(
      //   (el: any) => el.status === 2,
      // );
      setUsers(response.data);
      setIsUsersLoading(false);
    } catch (error: any) {
      setIsUsersLoading(false);
      if (axios.isAxiosError(error)) {
        if (error.response) {
          devLog('Server error:', error.response);
        } else if (error.request) {
          devLog('No response:', error.request);
        } else {
          devLog('Axios error:', error.message);
        }
      } else {
        devLog('Unexpected error:', error);
      }
    }
  };

  // Merge user list with latest messages
  const mergeMessages = (messages = []) => {
    if (!users || users.length === 0) {
      setHasFinishedMerging(true);
      return;
    }

    const mergedChats = users.map((user: any) => {
      const latestMsg: any = messages.find(
        (msg: any) => msg.userFriendId === user.id,
      );
      const formattedMessage = latestMsg
        ? latestMsg.senderId === currentUserToken
          ? `You: ${latestMsg.content}`
          : latestMsg.content
        : '';

      return {
        id: user.id.toString(),
        name: user.fullName,
        avatar: user.image ? `${BaseUrl_CHAT}/${user.image}` : '',
        message: formattedMessage,
        unread: latestMsg ? latestMsg.countUnReadMassage : 0,
        messageSent: latestMsg?.messageSent || null,
      };
    });

    mergedChats.sort(
      (a: any, b: any) =>
        new Date(b.messageSent).getTime() - new Date(a.messageSent).getTime(),
    );

    setChats(mergedChats);
    setHasFinishedMerging(true);
  };

  // Relative time for last message
  const getRelativeTime = (dateString: string): string => {
    if (!dateString) return '';

    const messageDate = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor(
      (now.getTime() - messageDate.getTime()) / 1000,
    );
    const n = (v: number) => `${v}`; // English numerals only

    if (diffInSeconds < 60) {
      return isRTL ? 'الآن' : 'Just now';
    }

    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) {
      if (diffInMinutes === 1) {
        return isRTL ? 'قبل دقيقة' : '1 min ago';
      } else if (diffInMinutes === 2) {
        return isRTL ? 'قبل دقيقتين' : '2 mins ago';
      } else if (diffInMinutes >= 3 && diffInMinutes <= 10) {
        return isRTL
          ? `قبل ${n(diffInMinutes)} دقائق`
          : `${n(diffInMinutes)} mins ago`;
      } else {
        return isRTL
          ? `قبل ${n(diffInMinutes)} دقيقة`
          : `${n(diffInMinutes)} mins ago`;
      }
    }

    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) {
      if (diffInHours === 1) {
        return isRTL ? 'قبل ساعة' : '1 hour ago';
      } else if (diffInHours === 2) {
        return isRTL ? 'قبل ساعتين' : '2 hours ago';
      } else if (diffInHours >= 3 && diffInHours <= 10) {
        return isRTL
          ? `قبل ${n(diffInHours)} ساعات`
          : `${n(diffInHours)} hours ago`;
      } else {
        return isRTL
          ? `قبل ${n(diffInHours)} ساعة`
          : `${n(diffInHours)} hours ago`;
      }
    }

    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) {
      if (diffInDays === 1) {
        return isRTL ? 'قبل يوم' : '1 day ago';
      } else if (diffInDays === 2) {
        return isRTL ? 'قبل يومين' : '2 days ago';
      } else if (diffInDays >= 3 && diffInDays <= 10) {
        return isRTL
          ? `قبل ${n(diffInDays)} أيام`
          : `${n(diffInDays)} days ago`;
      } else {
        return isRTL ? `قبل ${n(diffInDays)} يوم` : `${n(diffInDays)} days ago`;
      }
    }

    return messageDate.toLocaleDateString('en-US');
  };

  // Navigate to chat details (or any other screen)
  const handleChatPress = (chat: any) => {
    devLog(chat, 'chat .................');

    onSelect(chat);
  };

  // Filter chats by search text
  const filteredChats = chats.filter((chat: any) =>
    chat.name.toLowerCase().includes(searchText.toLowerCase()),
  );

  // Pull-to-refresh handler
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchUsers();
    setRefreshing(false);
  };

  //"New Chat" action
  const handleNewChat = () => {
    devLog('Create new chat...');
  };

  devLog(hasFinishedMerging, 'Finish Messages');

  devLog(isUsersLoading, 'User Loading');
  devLog(filteredChats, ' Filter Chats ');

  // CROSSFADE effect
  useEffect(() => {
    if (!isUsersLoading && !isLoading) {
      Animated.parallel([
        Animated.timing(loaderOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(listOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      loaderOpacity.setValue(1);
      listOpacity.setValue(0);
    }
  }, [isUsersLoading, isLoading, loaderOpacity, listOpacity]);

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <SearchInput
          key={langKey}
          mode="input"
          placeholder={translateKey('Search by user name...')}
          value={searchText}
          onChangeText={setSearchText}
          searchSectionStyle={styles.searchSectionStyle}
          iconContainerStyle={styles.iconContainerStyle}
          searchInputTextStyle={styles.searchInputTextStyle}
        />
      </View>

      {/* Chat List */}
      <View style={{flex: 1, position: 'relative' , minHeight: heightPercentage(80)}}>
        <Animated.View
          style={[StyleSheet.absoluteFill, {opacity: loaderOpacity, zIndex: 2}]}
          pointerEvents="none" // <-- This ensures touches pass through
        >
          <FriendsListLoader />
        </Animated.View>

        <Animated.View
          style={[
            {
              flex: 1,
              opacity: listOpacity,
              zIndex: 1,
              paddingBottom: heightPercentage(5),
            },
          ]}>
          <FlatList
            data={filteredChats}
            keyExtractor={item => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            renderItem={({item}) => {
              item.isOnline = onlineUsers.includes(Number(item?.id));
              item.displayTime = getRelativeTime(item.messageSent);
              return (
                <ChatListItem
                  chat={item}
                  onPress={() => handleChatPress(item)}
                />
              );
            }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.listContainer]}
            ListEmptyComponent={
              hasFinishedMerging &&
              !isUsersLoading &&
              filteredChats.length == 0 ? (
                <View style={styles.emptyStateContainer}>
                  <TranslatedText style={styles.emptyStateText}>
                    {searchText
                      ? 'No matching chats found.'
                      : 'No chats available.'}
                  </TranslatedText>
                </View>
              ) : null
            }
          />
          {/* Floating Action Button for new chat */}
          {/* <TouchableOpacity style={styles.fab} onPress={handleNewChat}>
            <Text style={styles.fabIcon}>+</Text>
          </TouchableOpacity> */}
        </Animated.View>
      </View>
    </View>
  );
};

export default FriendsList;
