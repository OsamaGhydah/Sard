import React, {useCallback, useMemo, useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {WebView} from 'react-native-webview';
import {useSelector} from 'react-redux';
import {Colors} from '@/shared/theme/colors';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import {ChatSkeleton} from '@/features/chat/components/ChatWidget/components/ChatSkeleton/ChatSkeleton';
import {createStyles} from '@/features/chat/components/ChatWidget/ChatWidget.styles';
import { devLog } from '@/shared/utils/logger';

const CHATFLOW_ID = '1f05827a-d51b-4732-94ae-5ede9cd5a155';
const API_HOST = 'https://www.solidarity.com.jo';
const EMBED_URL = `${API_HOST}/eskaflow-embed/`;

const ChatbotScreen = () => {
  const navigation = useNavigation();
  const webViewRef = useRef<WebView | null>(null);
  const isClosingRef = useRef(false);
  const [showSkeleton, setShowSkeleton] = useState(true);
  const styles = useMemo(() => createStyles(Colors, false, 0), []);

  const userTokens = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserTokens,
  );
  const isGuestUser = useSelector(
    (state: SystemReducerStatesType) => state.Auth.UserInfo?.isGuestUser,
  );
  const token = !isGuestUser ? userTokens?.token ?? '' : '';

  const html = useMemo(
    () => `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<script src="${EMBED_URL}web.js"></script>
</head>
<body>
<script>
(function () {
  const sendEvent = (type, payload = {}) => {
    window.ReactNativeWebView.postMessage(JSON.stringify({ type, payload }));
  };

  const webAccessToken = "${token}";
  const guestToken = "${token}";

  function initBot() {
    if (!window.Chatbot) {
      setTimeout(initBot, 500);
      return;
    }

    window.Chatbot.init({
      chatflowid: "${CHATFLOW_ID}",
      apiHost: "${API_HOST}",
      assetsUrl: "${EMBED_URL}",
      useAvtiveAgent: false,
      config: {webAccessToken, guestToken},
    })
    .then((el) => {
      window.botEl = el;

      let lastChatState = null;
      const getLauncher = () =>
        el?.querySelector?.("#chat-launcher") ||
        el?.shadowRoot?.querySelector?.("#chat-launcher") ||
        document.querySelector("#chat-launcher");

      const syncChatState = () => {
        const state = getLauncher()?.getAttribute("data-state");
        if (state !== "open" && state !== "closed") return;

        if (lastChatState === "open" && state === "closed") {
          sendEvent("CHAT_CLOSED");
        } else if (lastChatState === "closed" && state === "open") {
          sendEvent("CHAT_OPENED");
        }

        lastChatState = state;
      };

      const observer = new MutationObserver(syncChatState);
      observer.observe(el, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["data-state"],
      });

      // Capture the initial closed state before opening. This lets native keep
      // the loading cover visible until the embed confirms its open transition.
      syncChatState();

      // On a native page, the embed's X must close the page directly. Letting
      // the vendor handler run first collapses the panel to its launcher for a
      // frame (the visible closing flicker) before React Native navigates back.
      el.addEventListener("click", (event) => {
        const launcher = getLauncher();
        const path = event.composedPath?.() || [];
        const target = event.target;
        const clickedLauncher =
          launcher &&
          (path.includes(launcher) || launcher === target || launcher.contains?.(target));

        if (clickedLauncher && launcher.getAttribute("data-state") === "open") {
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          sendEvent("CHAT_CLOSE_REQUESTED");
        }
      }, true);

      if (window.Chatbot.send) {
        const originalSend = window.Chatbot.send;
        window.Chatbot.send = function(...args) {
          sendEvent("USER_MESSAGE_SENT", {message: args[1]});
          return originalSend.apply(this, args);
        };
      }

      if (window.Chatbot.open) {
        window.Chatbot.open(el);
      } else if (window.Chatbot.toggle) {
        window.Chatbot.toggle(el);
      }

      sendEvent("READY");
    })
    .catch((error) => sendEvent("ERROR_INIT", {message: error.message}));
  }

  initBot();
})();
</script>
</body>
</html>
`,
    [token],
  );

  const closeScreen = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    navigation.goBack();
  }, [navigation]);

  const onMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.type === 'READY') {
        // Fallback for embed versions that create the launcher already open and
        // therefore do not emit a closed-to-open attribute transition.
        setTimeout(() => setShowSkeleton(false), 600);
      } else if (data.type === 'CHAT_OPENED') {
        // Avoid exposing the WebView while its internal panel animation is
        // still painting, which otherwise appears as a brief white flash.
        setTimeout(() => setShowSkeleton(false), 200);
      } else if (data.type === 'USER_MESSAGE_SENT') {
        setShowSkeleton(false);
      } else if (
        data.type === 'CHAT_CLOSE_REQUESTED' ||
        data.type === 'CHAT_CLOSED'
      ) {
        closeScreen();
      } else if (data.type === 'ERROR_INIT') {
        devLog('ChatbotScreen error:', data.payload);
      }
    } catch {
      // Non-JSON payloads from the embed are ignored.
    }
  }, [closeScreen]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.modalHeader}>
        <TouchableOpacity onPress={closeScreen}>
          <Text style={styles.closeButton}>✕ Close</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={styles.webViewContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.webViewContainer}>
          <WebView
            ref={webViewRef}
            source={{html, baseUrl: EMBED_URL}}
            javaScriptEnabled
            domStorageEnabled
            mixedContentMode="always"
            onMessage={onMessage}
            style={styles.webView}
          />

          {showSkeleton && (
            <View style={styles.skeletonOverlay}>
              <ChatSkeleton />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatbotScreen;
