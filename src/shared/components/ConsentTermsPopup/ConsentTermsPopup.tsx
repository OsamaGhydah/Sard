import React from 'react';
import { View } from 'react-native';
import { Colors } from '@/shared/theme/colors';
import {
  globalPlaceholderColor,
  insideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { CustomRowView, CustomScrollView, PopUp, PrimaryButton } from '@/shared/ui';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import ConsentCheckbox from '@/shared/components/ConsentCheckbox/ConsentCheckbox';
import { styles } from '@/shared/components/SurveyModal/SurveyModal.styles';

type TextPart = {
  text: string;
  isLink?: boolean;
  url?: string;
};

export type ConsentTermsPopupProps = {
  show: boolean;
  setShow: (next: boolean) => void;
  onContinue: () => void;

  checkBox1Status: boolean;
  setCheckBox1Status: (next: any) => void;
  checkBox2Status: boolean;
  setCheckBox2Status: (next: any) => void;

  /** Optional third checkbox, shown only when explicitly enabled (e.g. Outside of Jordan travel coverage) */
  showCheckBox3?: boolean;
  checkBox3Status?: boolean;
  setCheckBox3Status?: (next: any) => void;

  title?: string;
  scrollHeight?: number;

  introText1?: string;
  introText2?: string;
  introText3?: string;

  checkbox1TextParts?: TextPart[];
  checkbox2TextParts?: TextPart[];
  checkbox3TextParts?: TextPart[];
};

const DEFAULT_CHECKBOX_1: TextPart[] = [
  {
    text: 'I agree to the collection and processing of my personal data as described in the ',
  },
  {
    text: 'privacy policy ',
    isLink: true,
    url: 'https://dcmstest611.solidarity.com.jo/Resources/1/SJ-Privacy-Policy%20website.pdf',
  },
  { text: ' and ' },
  {
    text: 'attached consent form',
    isLink: true,
    url: 'https://dcmstest611.solidarity.com.jo/Resources/1/Website-Consent-Form-17-03-2026.pdf',
  },
  { text: '.' },
];

const DEFAULT_CHECKBOX_2: TextPart[] = [
  {
    text: 'I confirm that the provided information is accurate and complete, and I agree to the ',
  },
  {
    text: ' terms and conditions ',
    isLink: true,
    url: 'https://dcmstest611.solidarity.com.jo/Resources/1/TermsAndConditions.pdf',
  },
  { text: '.' },
];

const DEFAULT_CHECKBOX_3: TextPart[] = [
  {
    text: 'Outside jordan travel checkbox',
  },
];

export default function ConsentTermsPopup({
  show,
  setShow,
  onContinue,
  checkBox1Status,
  setCheckBox1Status,
  checkBox2Status,
  setCheckBox2Status,
  showCheckBox3 = false,
  checkBox3Status = false,
  setCheckBox3Status,
  title = 'Terms & Conditions',
  scrollHeight = heightPercentage(35),
  introText1 = 'Please make sure that you have read, understood, and agreed to the Personal Data Policy and processing policy.',
  introText2 = 'Please make sure that you have read, understood, and agreed to the Payment Terms & Conditions to continue.',
  introText3,
  checkbox1TextParts = DEFAULT_CHECKBOX_1,
  checkbox2TextParts = DEFAULT_CHECKBOX_2,
  checkbox3TextParts = DEFAULT_CHECKBOX_3,
}: ConsentTermsPopupProps) {
  const canContinue =
    checkBox1Status && checkBox2Status && (!showCheckBox3 || checkBox3Status);

  const checkbox1Props = {
    Colors,
    styles,
    textParts: checkbox1TextParts,
    value: checkBox1Status,
    setFieldValue: (_fieldName: string, isChecked: any) => {
      setCheckBox1Status(isChecked);
    },
    fieldName: 'checkbox1',
  };

  const checkbox2Props = {
    Colors,
    styles,
    textParts: checkbox2TextParts,
    value: checkBox2Status,
    setFieldValue: (_fieldName: string, isChecked: any) => {
      setCheckBox2Status(isChecked);
    },
    fieldName: 'checkbox2',
  };

  const checkbox3Props = {
    Colors,
    styles,
    textParts: checkbox3TextParts,
    value: checkBox3Status,
    setFieldValue: (_fieldName: string, isChecked: any) => {
      setCheckBox3Status?.(isChecked);
    },
    fieldName: 'checkbox3',
  };

  return (
    <PopUp
      show={show}
      setShow={setShow}
      title={title}
      mainView={
        <CustomScrollView
          style={{ height: scrollHeight }}
          showsVerticalScrollIndicator
        >
          <TranslatedText
            style={{ fontSize: textSize, marginBottom: insideMargin }}
          >
            {introText1}
          </TranslatedText>
          <TranslatedText
            style={{ fontSize: textSize, marginBottom: insideMargin }}
          >
            {introText2}
          </TranslatedText>
          {showCheckBox3 && !!introText3 && (
            <TranslatedText
              style={{ fontSize: textSize, marginBottom: insideMargin }}
            >
              {introText3}
            </TranslatedText>
          )}

          <ConsentCheckbox {...checkbox1Props} />
          <View style={{ marginVertical: insideMargin }} />
          <ConsentCheckbox {...checkbox2Props} />
          <View style={{ marginVertical: insideMargin }} />
          {showCheckBox3 && (
            <>
              <ConsentCheckbox {...checkbox3Props} />
              <View style={{ marginVertical: insideMargin }} />
            </>
          )}
        </CustomScrollView>
      }
      showBottomView={true}
      bottomView={
        <CustomRowView style={{ justifyContent: 'center', width: '100%' }}>
          <PrimaryButton
            name="Continue"
            style={{
              backgroundColor: canContinue
                ? Colors.primary
                : globalPlaceholderColor,
              width: widthPercentage(70),
              elevation: 0,
              boxShadow: '0px 0px 0px 0px',
            }}
            disabled={!canContinue}
            onPress={() => {
              setShow(false);
              onContinue();
            }}
          />
        </CustomRowView>
      }
    />
  );
}
