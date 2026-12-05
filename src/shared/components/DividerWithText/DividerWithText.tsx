import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface DividerWithTextProps {
  text?: string;
}

const DividerWithText: React.FC<DividerWithTextProps> = ({ text = "or" }) => {
  return (
    <View style={styles.container}>
      <View style={styles.line} />

      <Text style={styles.text}>{text}</Text>

      <View style={styles.line} />
    </View>
  );
};

export default DividerWithText;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },

  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#D0D5DD",
  },

  text: {
    marginHorizontal: 12,
    fontSize: 14,
    color: "#98A2B3",
  },
});