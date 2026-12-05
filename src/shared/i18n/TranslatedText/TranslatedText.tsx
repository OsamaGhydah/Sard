import { Text, TextProps } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
import { TextDirectionConverter } from '@/shared/components/TextDirectionConverter/TextDirectionConverter';
import Fonts from '@/shared/theme/typography';
import useRTLDirection from '@/shared/hooks/useRTL';
import useSelectedLanguage from '@/shared/hooks/useLanguage';

type PropsType = {
  AutoDirection?: boolean;
} & TextProps;

export const TranslatedText = (props: PropsType) => {
  const [text, setText] = useState('');

  const SelectedLanguage: any = useSelectedLanguage();

  const layoutDirection = useRTLDirection();

  const renderedText = () => {
    if (props.AutoDirection) {
      return (
        <TextDirectionConverter
          style={[
            layoutDirection
              ? { fontFamily: Fonts.Arabic, textAlign: 'right' }
              : { fontFamily: Fonts.primary },
            props.style,
          ]}
        >
          {text}
        </TextDirectionConverter>
      );
    } else {
      return (
          <Text
            style={[
              layoutDirection
                ? { fontFamily: Fonts.Arabic, textAlign: 'right' }
                : { fontFamily: Fonts.primary },
              props.style,
              ,
            ]}
            allowFontScaling={false}
            numberOfLines={props.numberOfLines}
            ellipsizeMode={props.ellipsizeMode}
          >
            {text}
          </Text>
      );
    }
  };

  const renderedTextCB = useCallback(renderedText, [text, props]);
  const translateCB = useCallback(translateKey, [layoutDirection]);

  useEffect(() => {
    if (props.children) {
      const translated = translateCB(props.children as string);
      // console.log(translated, 'Translated');

      setText(translateCB(props.children as string));
    }
  }, [props.children, SelectedLanguage]);

  return <>{renderedTextCB()}</>;
};

function propsChange(prevProp: any, nextProp: any) {
  return false;
}

React.memo(TranslatedText, propsChange);
