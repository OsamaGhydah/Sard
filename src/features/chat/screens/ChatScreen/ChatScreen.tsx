import { heightPercentage } from '@/shared/utils/dimensions';
import MainLayout from '@/shared/layout/MainLayout/MainLayout';
import React, { useEffect, useState } from 'react';
import { View, StyleSheet, BackHandler } from 'react-native';
import ChatConversation from '@/features/chat/components/ChatConversation/ChatConversation';
import FriendsList from '@/features/chat/components/FriendsList/FriendsList';
import { devLog } from '@/shared/utils/logger';

const ChatScreen = (props: any) => {
  const navigation = props.navigation;
  const [userId, setUserId] = useState(null);
  const [userImage, setUserImage] = useState(null);
  const [name, setName] = useState('');

  // Set userId ONCE from route only on first load
  useEffect(() => {
    const initialUser = props?.route?.params?.user;
    devLog(initialUser, 'Initial User');

    if (initialUser?.userId) {
      setUserId(initialUser.userId);
      setUserImage(initialUser.avatar || null);
      setName(initialUser.fullName || '');
    }
  }, [props?.route]); // only on first mount

  const handleBackButtonPress = (): boolean => {
    if (userId) {
      onConversationEnd();
    } else {
      navigation.goBack();
    }
    return true;
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      handleBackButtonPress,
    );

    return () => backHandler.remove(); // ✅ modern cleanup
  }, [userId]);

  const onUserSelect = (info: any) => {
    setUserId(info?.id);
    setUserImage(info.avatar);
    setName(info?.name);
  };

  const onConversationEnd = () => {
    setUserId(null);
    setUserImage(null);
    setName('');
  };

  return (
    <MainLayout
      screenContentStyle={styles.container}
      headerText={'Inbox'}
      showHeaderAfterScroll={false}
      hideBackButton={true}
      stopScrolling={userId ? true : false}
    >
      <View style={styles.mainStyle}>
        {userId ? (
          <ChatConversation
            onBack={onConversationEnd}
            recipientId={userId}
            recipientAvatar={userImage}
            recipientName={name}
          />
        ) : (
          <FriendsList onSelect={onUserSelect} />
        )}
      </View>
    </MainLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: '100%',
  },
  mainStyle: {
    marginTop: heightPercentage(8),
    // minHeight: '100%',
    flex: 1,
  },
});

export default ChatScreen;
