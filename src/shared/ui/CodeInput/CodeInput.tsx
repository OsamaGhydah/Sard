import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

type Props = {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  styles: any;
};

// One hidden TextInput drawn as separate boxes, so typing, deleting,
// pasting and SMS autofill all behave like a normal input.
// Boxes always run left to right, even in Arabic (digits are LTR).
const CodeInput = ({ value, onChange, length = 6, styles }: Props) => {
  // any: RN 0.87 types do not expose focus() on the TextInput ref type.
  const inputRef = useRef<any>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (text: string) => {
    onChange(text.replace(/\D/g, '').slice(0, length));
  };

  const activeIndex = Math.min(value.length, length - 1);

  return (
    <Pressable onPress={() => inputRef.current?.focus()}>
      <View style={[styles.codeRow, { flexDirection: 'row' }]}>
        {Array.from({ length }).map((_, i) => {
          const digit = value[i] ?? '';
          return (
            <View
              key={i}
              style={[
                styles.codeBox,
                digit !== '' && styles.codeBoxFilled,
                focused && i === activeIndex && styles.codeBoxActive,
              ]}
            >
              <Text style={styles.codeDigit}>{digit}</Text>
            </View>
          );
        })}
      </View>
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        maxLength={length}
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        importantForAutofill="yes"
        caretHidden
        style={styles.hiddenInput}
      />
    </Pressable>
  );
};

export default CodeInput;
