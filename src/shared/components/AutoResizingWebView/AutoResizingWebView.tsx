import React, { useState } from 'react';
import { WebView } from 'react-native-webview';
import { styles } from '@/shared/components/AutoResizingWebView/AutoResizingWebView.styles';


export const AutoResizingWebView: React.FC<AutoResizingWebViewProps> = ({
  htmlContent,
}) => {
  const [webViewHeight, setWebViewHeight] = useState<number>(0);

  // Convert escaped newlines to actual newlines.
  const fixEscapedNewlines = (html: string): string => {
    return html.replace(/\\r\\n/g, '\n');
  };

  // Wrap the HTML in a responsive template.
  const makeHtmlResponsive = (html: string): string => {
    const cleanedContent = fixEscapedNewlines(html);
    return `
      <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            table, img {
              max-width: 100% !important;
              width: 100% !important;
              height: auto !important;
            }
            body {
              margin: 0;
              padding: 0;
              font-size: 16px;
              color: #333;
              background-color: #fff; /* optional override if needed */
            }
          </style>
        </head>
        <body>
          ${cleanedContent}
        </body>
      </html>
    `;
  };

  // JavaScript injected to measure content height and pass it back.
  const injectedJS = `
    (function() {
      setTimeout(function() {
        var height = document.body.scrollHeight;
        window.ReactNativeWebView.postMessage(height.toString());
      }, 100);
    })();
  `;

  // Capture the content height from the WebView.
  const handleMessage = (event: any) => {
    const height = parseInt(event.nativeEvent.data, 10);
    if (height && height !== webViewHeight) {
      setWebViewHeight(height);
    }
  };

  return (
    <WebView
      originWhitelist={['*']}
      source={{ html: makeHtmlResponsive(htmlContent) }}
      injectedJavaScript={injectedJS}
      onMessage={handleMessage}
      style={[styles.webview, { height: webViewHeight || 100 }]}
      javaScriptEnabled
      domStorageEnabled
      scalesPageToFit
    />
  );
};
