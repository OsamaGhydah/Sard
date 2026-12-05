import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useIssuanceStyles } from './IssuanceUI';

// Scrollable step body + optional sticky bottom bar.
const StepScaffold = ({ children, bar }: { children: React.ReactNode; bar?: React.ReactNode }) => {
  const { styles } = useIssuanceStyles();
  return (
    <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {bar ? <View>{bar}</View> : null}
    </KeyboardAvoidingView>
  );
};

export default StepScaffold;
