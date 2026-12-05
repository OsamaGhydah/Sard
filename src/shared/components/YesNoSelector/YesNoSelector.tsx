// components/YesNoSelector.tsx

import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { insideMargin, borderRadius, textSize } from "@/shared/theme/globalStyles";
import { widthPercentage, heightPercentage } from "@/shared/utils/dimensions";
import CircleInfoOutlinedIcon from "@/assets/SVGs/CircleInfoOutlined";

interface YesNoSelectorProps {
  item: any;
  value: string;
  error: string;
  touched: boolean;
  setFieldValue: (field: string, value: any) => void;
  fieldName: string;
  cultureId: number;
  refSetter: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event: any;
  key: any;
  fieldKeyboardType: any;
  formKey: any;
  Attributes: any;
  setFieldTouched: any;

  options: { label: string; value: string }[];

  Colors: any;
  styles: any;
  label?: string;
  onInfoPress?: () => void;
}

const YesNoSelector = ({
  value,
  setFieldValue,
  fieldName,
  options,
  Colors,
  styles,
  label,
  onInfoPress,
}: YesNoSelectorProps) => {

  return (
    <View
      style={{
        marginVertical: insideMargin * 1.5,
        width: "100%",
      }}
    >
      {/* Header Row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: insideMargin,
        }}
      >
        {label ? (
          <Text
            style={[
              styles.durationText,
              { flex: 1, flexWrap: "wrap", marginRight: widthPercentage(2), fontSize: textSize, color: Colors.black, fontWeight: '500' },
            ]}
          >
            {label}
          </Text>
        ) : null}

        {onInfoPress ? (
          <TouchableOpacity onPress={onInfoPress}>
            <CircleInfoOutlinedIcon
              size={widthPercentage(5)}
              color="black"
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Options Buttons Row */}
      <View
        style={{
          flexDirection: "row",
          gap: widthPercentage(3),
        }}
      >
        {options.map((option) => {
          const isSelected = value === option.value;

          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => setFieldValue(fieldName, option.value)}
              style={{
                flex: 1,
                height: heightPercentage(6),
                borderRadius: borderRadius * 0.7,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isSelected ? Colors.primary : Colors.white,
                borderWidth: widthPercentage(0.18) + heightPercentage(0.18),
                borderColor: isSelected ? Colors.primary : Colors.gray,
              }}
            >
              <Text
                style={{
                  color: isSelected ? Colors.white : Colors.black,
                  fontSize: textSize,
                }}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default YesNoSelector;
