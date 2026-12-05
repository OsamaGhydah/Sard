// components/ConsentCheckbox.tsx

import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { insideMargin, borderRadius } from "@/shared/theme/globalStyles";
import { widthPercentage, heightPercentage } from "@/shared/utils/dimensions";
import { translateKey } from "@/shared/i18n/TranslatedText/TranslatedText.service";
import { openExternalURL } from "@/shared/utils/helpers";
import { CustomRowView } from "@/shared/ui";
import useRTLDirection from "@/shared/hooks/useRTL";

interface TextPart {
  text: string;
  isLink?: boolean;
  url?: string;
}

interface ConsentCheckboxProps {
  item?: any;
  value?: string | boolean;
  error?: string;
  touched?: boolean;
  setFieldValue?: (field: string, value: any) => void;
  fieldName?: string;
  cultureId?: number;
  refSetter?: any;
  inputRefs?: React.MutableRefObject<{ [key: string]: any }>;
  event?: any;
  key?: any;
  fieldKeyboardType?: any;
  formKey?: any;
  Attributes?: any;
  setFieldTouched?: any;

  // الداتا الخاصة بالـ component
  textParts: TextPart[];

  Colors: any;
  styles: any;
}

const ConsentCheckbox = ({
  value,
  setFieldValue,
  fieldName,
  textParts,
  Colors,
}: ConsentCheckboxProps) => {
  const isChecked =
    typeof value === "boolean"
      ? value
      : value === "true";


  const handleToggle = () => {
    if (!setFieldValue || !fieldName) return;

    const newValue =
      typeof value === "boolean"
        ? !isChecked
        : isChecked
          ? "false"
          : "true";

    setFieldValue(fieldName, newValue);
  };

  const isRTL = useRTLDirection();
  return (
    <TouchableOpacity
      onPress={handleToggle}
      activeOpacity={0.7}
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        marginVertical: insideMargin,
        width: "100%",
      }}
    >
      <CustomRowView>
        {/* Checkbox Box */}
        <View
          style={{
            width: widthPercentage(5.5),
            height: widthPercentage(5.5),
            borderRadius: borderRadius * 0.35,
            borderWidth: widthPercentage(0.4),
            borderColor: isChecked ? Colors.primary : Colors.gray,
            backgroundColor: isChecked ? Colors.primary : Colors.white,
            alignItems: "center",
            justifyContent: "center",
            marginTop: heightPercentage(0.3),
            marginRight: isRTL ? 0 : widthPercentage(3),
            marginLeft: isRTL ? widthPercentage(3) : 0,
            flexShrink: 0,
          }}
        >
          {isChecked && (
            <Text
              style={{
                color: Colors.white,
                fontSize: widthPercentage(3.2),
                fontWeight: "bold",
                lineHeight: widthPercentage(4),
              }}
            >
              ✓
            </Text>
          )}
        </View>

        {/* Text with optional links */}
        <Text
          style={{
            flex: 1,
            fontSize: widthPercentage(3.5),
            color: Colors.black,
            lineHeight: widthPercentage(5.5),
            textAlign: isRTL ? "right" : "left",
          }}
        >
          {textParts.map((part, index) =>
            part.isLink ? (
              <Text
                key={index}
                onPress={() => part.url && openExternalURL(part.url)}
                style={{
                  color: Colors.primary,
                  textDecorationLine: "underline",
                }}
              >
                {translateKey(part.text)}
              </Text>
            ) : (
              <Text key={index}>{translateKey(part.text)}</Text>
            )
          )}
        </Text>
      </CustomRowView>
    </TouchableOpacity>
  );
};

export default ConsentCheckbox;

/*
─────────────────────────────────────────
طريقة الاستخدام — Checkbox 1:
─────────────────────────────────────────

<ConsentCheckbox
  value={values.consentRead}
  setFieldValue={setFieldValue}
  fieldName="consentRead"
  Colors={Colors}
  styles={styles}
  textParts={[
    { text: "Please make sure that you have read, understood, and agreed to the " },
    {
      text: "Customer Consent Form for the Collection and Use of Personal Data",
      isLink: true,
      url: "https://your-link-here.com/consent-form",
    },
    { text: " and the Privacy Policy to proceed" },
  ]}
  // باقي الـ props...
/>

─────────────────────────────────────────
طريقة الاستخدام — Checkbox 2:
─────────────────────────────────────────

<ConsentCheckbox
  value={values.consentProcess}
  setFieldValue={setFieldValue}
  fieldName="consentProcess"
  Colors={Colors}
  styles={styles}
  textParts={[
    { text: "I consent to the collection and processing of my personal data as described in the " },
    {
      text: "Privacy Policy and the attached consent form",
      isLink: true,
      url: "https://your-link-here.com/privacy-policy",
    },
    { text: "." },
  ]}
  // باقي الـ props...
/>
*/
