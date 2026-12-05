import React, {useCallback, useEffect, useMemo, useState} from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform, Animated, InteractionManager, KeyboardAvoidingView } from 'react-native';
import { GiftedChat, IMessage, Bubble, Composer, Send } from 'react-native-gifted-chat';
import * as SignalR from '@microsoft/signalr';


import {useFocusEffect} from '@react-navigation/native';


import {FunctionWithParamsType} from '@/shared/types/common';
import { BaseUrl_CHAT, SiteId } from '@/shared/config/env';
import {heightPercentage, widthPercentage} from '@/shared/utils/dimensions';
import {useSelector} from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import SendAltIcon from '@/assets/SVGs/SendAltIcon';
import {ChatConversationLoader} from '@/features/chat/components/ChatConversation/components/ChatConversationLoader/ChatConversationLoader';
import {Colors} from '@/shared/theme/colors';
import NoDataFoundIcon from '@/assets/SVGs/NoDataFoundIcon';
import {TranslatedText} from '@/shared/i18n/TranslatedText/TranslatedText';
import ChevronRight from '@/assets/SVGs/ChevronRight';
import {CustomColumnView, CustomFlippedView, CustomRowView} from '@/shared/ui';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import signalRConnectionManager from '@/shared/lib/signalr/SignalRConnectionManager';
import useRTLDirection from '@/shared/hooks/useRTL';
import {marginFor, paddingFor} from '@/shared/utils/direction';
import {translateKey} from '@/shared/i18n/TranslatedText/TranslatedText.service';
import useKeyboardStatus from '@/shared/hooks/useKeyboardStatus';
import { devLog } from '@/shared/utils/logger';


// Map your SignalR messages to GiftedChat format
const mapSignalRToGiftedChatMessage = (
 signalRMessage: any,
 avatar: any,
): IMessage => ({
 _id: signalRMessage.id || Date.now(),
 text: signalRMessage.content || '',
 createdAt: new Date(signalRMessage.messageSent),
 user: {
   _id: signalRMessage.senderId,
   name: signalRMessage.senderFullName,
   avatar: avatar || undefined,
 },
});


// Props for the chat screen
type PropsType = {
 onBack: FunctionWithParamsType;
 recipientName?: string | null; //
 recipientAvatar?: string | null; //
 recipientId: string;
};


const ChatConversation: React.FC<PropsType> = ({
 onBack,
 recipientName = 'User Name',
 recipientAvatar,
 recipientId,
}) => {
 devLog(recipientAvatar, 'Avatar ...');


 const [chatKey, setChatKey] = useState(0);


 const insets = useSafeAreaInsets();
 devLog(insets.bottom, 'Buttm Int');
 const isRTL = useRTLDirection();


 // NEW: Animated values for crossfade
 const [skeletonOpacity] = useState(new Animated.Value(1));
 const [chatOpacity] = useState(new Animated.Value(0));


 const [connection, setConnection] = useState<any>(null);


 const [isMessagesLoading, setIsMessagesLoading] = useState(true);


 const onlineUsers: any = useSelector(
   (state: SystemReducerStatesType) => state.PresenceHub.onlineUsers,
 );
 const isRecipientOnline = onlineUsers.includes(+recipientId);


 const userToken: any = useSelector(
   (state: SystemReducerStatesType) => state.Auth.UserTokens?.token,
 );


 const currentUserToken: any = useSelector(
   (state: SystemReducerStatesType) => state.Auth.UserInfo?.userId,
 );


 const [messageMap, setMessageMap] = useState<Map<string | number, IMessage>>(
   new Map(),
 );


 //
 const bottomOffset = useMemo(() => {
   return Platform.OS === 'ios'
     ? insets.bottom > 0
       ? insets.bottom
       : heightPercentage(18) // fallback padding for iPhone 8 etc.
     : 0;
 }, [insets.bottom]);


 const keyboardVerticalOffset = useMemo(() => {
   if (Platform.OS === 'ios') {
     return insets.bottom > 0
       ? -insets.bottom + -heightPercentage(5) // for iPhones with notch (like iPhone 16 Pro Max)
       : 0; // for older iPhones (like iPhone 8 Plus)
   }
   return 0; // Android
 }, [insets.bottom]);
 //
 // #Keyboard Dtect
 const isKeyboardVisible = useKeyboardStatus();
 devLog(keyboardVerticalOffset , 'I');
  // #For Scroll when keyboard is opened
 const contentStyle = useMemo(
   () => ({
     minHeight: '100%',
     paddingTop: heightPercentage(2),
     paddingBottom:
       insets.bottom +
       (isKeyboardVisible ? heightPercentage(50) : heightPercentage(2)),
   }),
   [insets.bottom, isKeyboardVisible],
 );


 // #


 // const [messages, setMessages] = useState<IMessage[]>([]);


 const messages = useMemo(() => {
   return Array.from(messageMap.values()).sort(
     (a, b) =>
       new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
   );
 }, [messageMap]);


 // Force layout recalculation when screen is focused:
 useFocusEffect(
   useCallback(() => {
     InteractionManager.runAfterInteractions(() => {
       setChatKey(prevKey => prevKey + 1);
     });
     return () => {
       devLog('Unmount ! .');
     };
   }, []),
 );


 // Create the SignalR connection once
 useFocusEffect(
   useCallback(() => {
     devLog('🔌 ChatConversation: Focused');


     // On Each receipt (connection) reset the messages list ,
     setMessageMap(new Map());


     const connection = new SignalR.HubConnectionBuilder()
       .withUrl(
         `${BaseUrl_CHAT}/messagehub?RecipentUserId=${recipientId}&SiteId=${SiteId}&access_token=${userToken}`,
         {
           accessTokenFactory: () => userToken,
           skipNegotiation: true,
           transport: SignalR.HttpTransportType.WebSockets,
         },
       )
       .withAutomaticReconnect([0, 2000, 5000, 10000]) // optional retry pattern
       .configureLogging(SignalR.LogLevel.Information)
       .build();


     let isMounted = true;
     let isStarted = false;
     let shouldStopAfterStart = false;


     signalRConnectionManager.addConnection(connection);


     setConnection(connection);


     const startConnection = async () => {
       try {
         devLog('🚀 Attempting to start connection...');


         if (connection.state === SignalR.HubConnectionState.Disconnected) {
           await connection.start();
           isStarted = true;
           devLog('✅ Connection started successfully.');
         }


         if (shouldStopAfterStart) {
           devLog('🛑 Stopping immediately after late start...');
           await connection.stop();
           devLog('✅ Connection stopped after late start.');
         }


         connection.off('ReceiveMessageThread');
         connection.on('ReceiveMessageThread', (messageData: any) => {
           if (!isMounted) return;


           const messagesArray = Array.isArray(messageData.$values)
             ? messageData.$values
             : messageData;


           if (!Array.isArray(messagesArray)) {
             devLog('Invalid messageData format:', messagesArray);
             return;
           }


           setMessageMap(prev => {
             const updatedMap = new Map(prev); // shallow copy
             for (let i = 0; i < messagesArray.length; i++) {
               const msg = mapSignalRToGiftedChatMessage(
                 messagesArray[i],
                 recipientAvatar,
               );
               updatedMap.set(msg._id, msg);
             }
             return updatedMap;
           });


           setIsMessagesLoading(false);
         });


         connection.off('newmessage');
         connection.on('newmessage', (message: any) => {
           if (!isMounted) return;
           const msg = mapSignalRToGiftedChatMessage(message, recipientAvatar);


           setMessageMap(prev => {
             if (prev.has(msg._id)) return prev; // No update needed
             const updated = new Map(prev);
             updated.set(msg._id, msg);
             return updated;
           });
         });


         // connection.onclose(error => {
         //   console.error('❌ Connection closed:', error);
         // });
       } catch (error) {
         devLog('❌ Failed to start connection:', error);
       }
     };


     startConnection();


     return () => {
       devLog('🛑 ChatConversation: Unfocused');
       isMounted = false;


       connection.off('ReceiveMessageThread');
       connection.off('newmessage');


       if (!isStarted) {
         devLog(
           '⌛ Connection not yet started, will stop after it starts.',
         );
         shouldStopAfterStart = true;
       } else if (
         connection.state !== SignalR.HubConnectionState.Disconnected
       ) {
         connection
           .stop()
           .then(() => {
             devLog('✅ Connection stopped cleanly.');
             signalRConnectionManager.removeConnection(connection);
           })
           .catch(err => {
             devLog('❌ Error during stop:', err);
             signalRConnectionManager.removeConnection(connection);
           });
       }


       // setMessages([]);
       setIsMessagesLoading(true);
     };
   }, [recipientId, userToken]),
 );


 // // Start connection & set up listeners
 // useEffect(() => {
 //   if (!connection) return;


 //   connection
 //     .start()
 //     .then(() => {
 //       console.log('Connected to SignalR hub!');


 //       // Listen for the full message thread
 //       connection.on('ReceiveMessageThread', (messageData: any) => {
 //         const messagesArray = Array.isArray(messageData.$values)
 //           ? messageData.$values
 //           : messageData;


 //         if (!Array.isArray(messagesArray)) {
 //           console.error('Invalid messageData format:', messagesArray);
 //           return;
 //         }


 //         const newMessages = messagesArray.map((msg: any) =>
 //           mapSignalRToGiftedChatMessage(msg),
 //         );


 //         // GiftedChat uses newest messages at top, so reverse if needed
 //         setMessages(prev => GiftedChat.append(prev, newMessages));
 //         setIsMessagesLoading(false);
 //       });


 //       // Listen for single new incoming message
 //       connection.on('newmessage', (message: any) => {
 //         console.log('New message received:', message);
 //         const newMessage = mapSignalRToGiftedChatMessage(message);
 //         setMessages(prev => [newMessage, ...prev]);
 //       });
 //     })
 //     .catch((error: any) => console.log('Connection failed: ', error));
 // }, [connection]);


 // CROSSFADE: Animate skeleton out, chat in
 useEffect(() => {
   if (!isMessagesLoading) {
     // Data is loaded -> crossfade
     Animated.parallel([
       Animated.timing(skeletonOpacity, {
         toValue: 0,
         duration: 250,
         useNativeDriver: true,
       }),
       Animated.timing(chatOpacity, {
         toValue: 1,
         duration: 250,
         useNativeDriver: true,
       }),
     ]).start();
   } else {
     // If we go back to loading, reset opacities
     skeletonOpacity.setValue(1);
     chatOpacity.setValue(0);
   }
 }, [isMessagesLoading, skeletonOpacity, chatOpacity]);


 // Sending a new message
 const onSend = useCallback(
   (newMessages: IMessage[] = []) => {
     if (!connection) return;


     newMessages.forEach(message => {
       const messagePayload = {
         RecipientUserId: +recipientId, // Actual recipient ID
         RecipientCustomerGroupId: null,
         Content: message.text.replaceAll('\n', '<br>'), // Convert line breaks
         ParentId: null,
         DateRead: null,
         SiteId: SiteId,
       };


       connection
         .invoke('SendMessage', messagePayload)
         .then(() => {
           devLog('Message sent to SignalR:', messagePayload);
         })
         .catch((error: any) => {
           devLog('SendMessage failed:', error);
         });
     });
   },
   [connection],
 );


 const getInitials = (fullName: string) => {
   if (!fullName) return '';
   const names = fullName.trim().split(' ');
   const initials =
     names[0][0] + (names.length > 1 ? names[names.length - 1][0] : '');
   return initials.toUpperCase();
 };


 // -------------------------------------------
 // Custom Header
 // -------------------------------------------
 const renderCustomHeader = () => {
   return (
     <CustomRowView style={styles.headerContainer}>
       {/* Back Button */}
       <TouchableOpacity
         onPress={onBack}
         style={[styles.headerBackButton, paddingFor('right', 16, isRTL)]}>
         {/* <Ionicons name="arrow-back" size={24} color="#fff" />  */}
         <CustomFlippedView isRTL={!isRTL}>
           <ChevronRight size={24} color={Colors.secondary} />
         </CustomFlippedView>
       </TouchableOpacity>


       {/* Recipient Info */}
       <CustomRowView style={styles.headerUserInfo}>
         {/* Avatar */}
         {recipientAvatar ? (
           <Image
             source={{uri: recipientAvatar}}
             style={[
               styles.avatar,
               marginFor('right', 12, isRTL),
               isRecipientOnline ? styles.Online : styles.Offline,
             ]}
           />
         ) : (
           <CustomRowView
             style={[
               styles.avatarPlaceholder,
               marginFor('right', 12, isRTL),
               isRecipientOnline ? styles.Online : styles.Offline,
             ]}>
             {/* User Image  */}
             <Text style={styles.initials}>
               {getInitials(recipientName ? recipientName : '')}
             </Text>
           </CustomRowView>
         )}


         {/* Name & Status */}
         <CustomColumnView style={styles.nameStatusContainer}>
           <Text style={[styles.headerUserName]} numberOfLines={1} >
             {recipientName}
           </Text>


           {isRecipientOnline ? (
             <View style={styles.onlineStatusRow}>
               <View
                 style={[styles.onlineDot, marginFor('right', 4, isRTL)]}
               />
               <TranslatedText style={styles.onlineText}>
                 Online
               </TranslatedText>
             </View>
           ) : (
             <TranslatedText style={styles.offlineText}>
               Offline
             </TranslatedText>
           )}
         </CustomColumnView>
       </CustomRowView>
     </CustomRowView>
   );
 };


 // -------------------------------------------
 // Custom Chat Bubbles
 // -------------------------------------------
 const renderBubble = (props: any) => (
   <Bubble
     {...props}
     wrapperStyle={{
       left: {
         backgroundColor: '#EFEFEF',
         borderTopLeftRadius: 16,
         borderTopRightRadius: 16,
         borderBottomLeftRadius: 0,
         borderBottomRightRadius: 16,
       },
       right: {
         backgroundColor: '#3369E7',
         borderTopLeftRadius: 16,
         borderTopRightRadius: 16,
         borderBottomLeftRadius: 16,
         borderBottomRightRadius: 0,
       },
     }}
     textStyle={{
       left: {color: '#333'},
       right: {color: '#fff'},
     }}
   />
 );


 // -------------------------------------------
 // Custom Input Toolbar
 // -------------------------------------------
 // const renderInputToolbar = (props: any) => (
 //   <InputToolbar {...props} containerStyle={styles.inputToolbar} />
 // );


 // For RTL supprot overwrite default PackageStyles .
 // const renderInputToolbar = (props: any) => {
 //   return (
 //     <View
 //       style={[
 //         {
 //           flexDirection: isRTL ? 'row-reverse' : 'row',
 //           alignItems: 'center',
 //           paddingVertical: 6,
 //           paddingHorizontal: 10,
 //           backgroundColor: '#fff',
 //           // paddingBottom: insets.bottom, // ✅ Add this line


 //           // shadowColor: '#000',
 //           // shadowOpacity: 0.05,
 //           // shadowOffset: {width: 0, height: -1},
 //           // shadowRadius: 4,
 //           // elevation: 2,
 //         },
 //       ]}>
 //       <Composer
 //         {...props}
 //         placeholder={translateKey('Type a message...')}
 //         textInputStyle={{
 //           flex: 1,
 //           textAlign: isRTL ? 'right' : 'left',
 //           writingDirection: isRTL ? 'rtl' : 'ltr',
 //           borderRadius: 24,
 //           paddingVertical: 10,
 //           paddingHorizontal: 16,
 //           backgroundColor: '#f5f5f5',
 //           color: '#333',
 //           minHeight: 44,
 //         }}
 //       />


 //       <Send
 //         {...props}
 //         containerStyle={{
 //           justifyContent: 'center',
 //           alignItems: 'center',
 //           marginLeft: isRTL ? 0 : 4,
 //           marginRight: isRTL ? 4 : 0,
 //         }}>
 //         <View style={{padding: 4}}>
 //           <CustomFlippedView isRTL={isRTL}>
 //             <SendAltIcon color="#3369E7" size={22} />
 //           </CustomFlippedView>
 //         </View>
 //       </Send>
 //     </View>
 //   );
 // };
 const renderInputToolbar = (props: any) => {
   return (
     <View
       style={{
         flexDirection: isRTL ? 'row-reverse' : 'row',
         alignItems: 'center',
         paddingVertical: heightPercentage(1),
         paddingHorizontal: widthPercentage(2),
         backgroundColor: '#fff',
       }}>
       <Composer
         {...props}
         placeholder={translateKey('Type a message...')}
         textInputStyle={{
           flex: 1,
           textAlign: isRTL ? 'right' : 'left',
           writingDirection: isRTL ? 'rtl' : 'ltr',
           borderRadius: 24,
           paddingVertical: 10,
           paddingHorizontal: 16,
           backgroundColor: '#f5f5f5',
           color: '#333',
           minHeight: 44,
         }}
       />
       <Send
         {...props}
         containerStyle={{
           justifyContent: 'center',
           alignItems: 'center',
           marginLeft: isRTL ? 0 : 4,
           marginRight: isRTL ? 4 : 0,
         }}>
         <View style={{padding: 4}}>
           <CustomFlippedView isRTL={isRTL}>
             <SendAltIcon color="#3369E7" size={22} />
           </CustomFlippedView>
         </View>
       </Send>
     </View>
   );
 };
 // -------------------------------------------
 // Custom Composer
 // -------------------------------------------
 const renderComposer = (props: any) => (
   <Composer
     {...props}
     placeholder={translateKey('Type a message...')}
     textInputStyle={[
       styles.composerInput,
       {textAlign: isRTL ? 'right' : 'left'}, // Align input direction
     ]}
   />
 );


 // -------------------------------------------
 // Custom Send Button
 // -------------------------------------------
 const renderSend = (props: any) => (
   <Send
     {...props}
     containerStyle={[
       styles.sendContainer,
       {
         marginLeft: isRTL ? 4 : 0,
         marginRight: isRTL ? 0 : 4,
       },
     ]}>
     <CustomFlippedView isRTL={isRTL}>
       <SendAltIcon color="#3369E7" size={22} />
     </CustomFlippedView>
   </Send>
 );


 const isDataFoundCB = useCallback(() => {
   return !(isMessagesLoading || (messages && messages.length)) ? (
     <View
       style={{
         position: 'absolute',
         left: widthPercentage(19.25),
         top: heightPercentage(10),
         alignItems: 'center',
       }}>
       <NoDataFoundIcon
         color={Colors.primary}
         size={heightPercentage(23) + widthPercentage(23)}
       />
       <TranslatedText style={styles.noDataFound}>
         No messages yet !
       </TranslatedText>
     </View>
   ) : null;
 }, [isMessagesLoading, messages]);


 return (
   <SafeAreaView edges={['bottom']} style={{flex: 1}}>
     <View
       style={[
         styles.container,
         {
           marginBottom:
             Platform.OS == 'android' || insets.bottom == 0 ? heightPercentage(3) : undefined,
         },
       ]}>
       {renderCustomHeader()}


       <Animated.View style={[{opacity: skeletonOpacity}]}>
         <ChatConversationLoader />
       </Animated.View>


       <Animated.View style={{flex: 1, opacity: chatOpacity}}>
         {isDataFoundCB()}


         <KeyboardAvoidingView
           behavior={Platform.OS === 'ios' ? 'padding' : undefined} //
           style={{flex: 1}}
           keyboardVerticalOffset={
             // Platform.OS === 'ios' ? -insets.bottom + -heightPercentage(5) : 0
             keyboardVerticalOffset
           } // or just 0 for Android
         >
           <SafeAreaView edges={['bottom']} style={{flex: 1}}>
             <GiftedChat
               // showAvatarForEveryMessage={true}
               // renderAvatarOnTop={true}


               renderAvatar={props => {
                 const {currentMessage, position} = props;


                 devLog(currentMessage, 'CurrentMEssage');


                 // If user has an avatar image, render it normally
                 if (currentMessage?.user?.avatar) {
                   return (
                     <Image
                       source={{uri: currentMessage.user.avatar as string}}
                       style={{
                         width: 35,
                         height: 35,
                         borderRadius: 500,
                         marginLeft: 0,
                         marginRight: 0,
                       }}
                     />
                   );
                 }


                 // Otherwise render initials with your custom design
                 const initials = getInitials(
                   currentMessage?.user?.name || '',
                 );


                 return (
                   <View
                     style={{
                       width: 35,
                       height: 35,
                       borderRadius: 5000,
                       backgroundColor: Colors.lightTernary,
                       justifyContent: 'center',
                       alignItems: 'center',
                       marginLeft: 0,
                       marginRight: 0,
                       marginTop: -4, // tweak for alignment
                     }}>
                     <Text
                       style={{
                         fontSize: 12,
                         fontWeight: '600',
                         color: '#000',
                       }}>
                       {initials}
                     </Text>
                   </View>
                 );
               }}
               key={chatKey}
               messages={messages}
               onSend={msgs => onSend(msgs)}
               user={{
                 _id: +currentUserToken, // Current user ID
                 name: 'You',
               }}
               renderBubble={renderBubble}
               renderInputToolbar={renderInputToolbar}
               // renderComposer={renderComposer}
               // renderSend={renderSend}
               timeTextStyle={{
                 left: {color: '#999'},
                 right: {color: '#fff'},
               }}
               bottomOffset={bottomOffset}
               listViewProps={{
                 showsVerticalScrollIndicator: true,
                 contentContainerStyle: contentStyle,
               }}


               // primaryStyle={{ flexDirection: isRTL ? 'row-reverse' : 'row' }} // ✅ Add this line
             />
           </SafeAreaView>
         </KeyboardAvoidingView>
       </Animated.View>
     </View>
   </SafeAreaView>
 );
};


export default ChatConversation;


// -------------------------------------------
// Styles
// -------------------------------------------
const styles = StyleSheet.create({
 noDataFound: {
   color: Colors.primary,
   fontSize: heightPercentage(1) + widthPercentage(4),
   marginTop: heightPercentage(4),
 },
 container: {
   flex: 1,


   // marginBottom: heightPercentage(5),
 },
 initials: {
   fontSize: 18,
   fontWeight: '600',
   color: '#555',
 },
 // Header
 headerContainer: {
   // Increase height if you want more spacing in the header
   height: Platform.OS === 'ios' ? heightPercentage(9) : heightPercentage(8),
   // flexDirection: 'row',
   alignItems: 'center',
   paddingHorizontal: 16,
   // paddingTop: Platform.OS === 'ios' ? 30 : 0, // Safe area offset for iOS notch
   borderBottomWidth: widthPercentage(0.4),
   borderColor: Colors.lightTernary,
   backgroundColor: Colors.white,
 },
 headerBackButton: {
   // paddingRight: 16,
   paddingVertical: 8,
 },
 headerUserInfo: {
   // flexDirection: 'row',
   alignItems: 'center',
 },
 avatar: {
   width: 44,
   height: 44,
   borderRadius: 22,
   // marginRight: 12,
 },
 avatarPlaceholder: {
   width: 44,
   height: 44,
   borderRadius: 22,
   backgroundColor: Colors.lightTernary,
   alignItems: 'center',
   justifyContent: 'center',
   // marginRight: 12,
 },
 nameStatusContainer: {
   // flexDirection: 'column',
 },
 headerUserName: {
   fontSize: 18,
   fontWeight: '600',
   color: Colors.secondary,
   maxWidth: '99%',
 },
 onlineStatusRow: {
   flexDirection: 'row',
   alignItems: 'center',
   marginTop: 2,
 },
 onlineDot: {
   width: 8,
   height: 8,
   borderRadius: 4,
   backgroundColor: '#0f0',
   // marginRight: 4,
 },
 onlineText: {
   fontSize: 12,
   color: Colors.ternary,
 },
 offlineText: {
   fontSize: 12,
   color: Colors.ternary,
   marginTop: 2,
 },
 // Input Toolbar
 inputToolbar: {
   backgroundColor: Colors.white,
   borderTopColor: Colors.softTernary,
   // borderTopWidth: 1,
   paddingVertical: 5,
   paddingHorizontal: 20,
 },


 composerInput: {
   color: '#333',
   backgroundColor: '#f9f9f9',
   borderRadius: 8,
   paddingHorizontal: 12,
   marginLeft: 0,
 },
 sendContainer: {
   justifyContent: 'center',
   alignItems: 'center',
   marginHorizontal: 4,
 },
 Online: {
   borderWidth: widthPercentage(0.4),
   borderColor: Colors.green,
 },
 Offline: {
   borderWidth: widthPercentage(0.4),
   borderColor: Colors.red,
 },
});



