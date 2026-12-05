import React, { useEffect } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Camera } from 'react-native-vision-camera';
import { PrimaryButton } from '@/shared/ui';
import {
  borderRadius,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import SelectableCard from '@/shared/ui/SelectableCard/SelectableCard';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { StepProps } from '@/features/kyc/steps/id-card-details/IDCardDetailsStep1/IDCardDetailsStep1.types';
import { createStyles } from '@/features/kyc/steps/id-card-details/IDCardDetailsStep1/IDCardDetailsStep1.styles';
import { useIDCardDetails1 } from '@/features/kyc/steps/id-card-details/IDCardDetailsStep1/useIDCardDetailsStep1';

export default function IDCardDetailsStep1(props: StepProps) {
  const {
    cameraRef,
    backCamera,
    isCameraOpen,
    isBusy,
    closeCamera,
    captureFromCamera,
    continueFromSelection,
  } = useIDCardDetails1({ props });

  const styles = createStyles(Colors);

  useEffect(() => {
    props.setStepDesciption?.(
      isCameraOpen
        ? 'Position your passport within the frame.'
        : 'Please select your preferred method to enter your personal information.',
    );
  }, [isCameraOpen, props.setStepDesciption]);

  if (isCameraOpen && backCamera) {
    return (
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              backgroundColor: 'transparent',
            }}
          >
            <View
              style={{
                backgroundColor: '#1CB3F726',
                paddingHorizontal: mainpadding,
                paddingVertical: mainpadding * 0.5,
                width: '100%',
                borderRadius: widthPercentage(1) + heightPercentage(1),
              }}
            >
              <TranslatedText
                style={{
                  color: Colors.black,
                  textAlign: 'center',
                  fontSize: textSize,
                }}
              >
                Position your passport within the frame
              </TranslatedText>
            </View>
          </View>

          <View
            style={{
              width: widthPercentage(90),
              height: heightPercentage(40),
              borderWidth: 2,
              borderColor: Colors.primary,
              borderRadius: borderRadius,
              overflow: 'hidden',
              alignItems: 'center',
              marginTop: outsideMargin * 2,
              alignSelf: 'center',
            }}
          >
            <Camera
              ref={cameraRef}
              style={{ width: widthPercentage(105), height: '100%' }}
              device={backCamera}
              isActive={true}
              photo={true}
            />
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: Colors.primary,
              paddingHorizontal: mainpadding,
              paddingVertical: mainpadding * 0.5,
              marginTop: outsideMargin * 2,
              width: '100%',
              borderRadius: widthPercentage(1) + heightPercentage(1),
              opacity: isBusy ? 0.7 : 1,
            }}
            disabled={isBusy}
            onPress={captureFromCamera}
          >
            <TranslatedText
              style={{
                color: 'white',
                textAlign: 'center',
                fontSize: textSize,
              }}
            >
              Capture
            </TranslatedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              paddingHorizontal: mainpadding,
              paddingVertical: mainpadding * 0.5,
              marginTop: outsideMargin,
              width: '100%',
              borderRadius: widthPercentage(1) + heightPercentage(1),
              borderWidth: 1,
              borderColor: Colors.primary,
            }}
            disabled={isBusy}
            onPress={closeCamera}
          >
            <TranslatedText
              style={{
                color: Colors.primary,
                textAlign: 'center',
                fontSize: textSize,
              }}
            >
              Cancel
            </TranslatedText>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'space-between' }}>
      <View style={{ marginBottom: outsideMargin }}>
        <View style={styles.coverageTitleContainer}>
          <TranslatedText style={styles.coverageTitle}>
            Select Method
          </TranslatedText>
        </View>

        <SelectableCard
          title="Scan Passport"
          desc="Extract your personal information by scanning your passport with your mobile camera."
          selected={props.getDataMethod === 1}
          onPress={() => props.setGetDataMethod(1)}
        />
        <SelectableCard
          title="Upload Document"
          desc="Autofill your personal information by uploading your passport."
          selected={props.getDataMethod === 2}
          onPress={() => props.setGetDataMethod(2)}
        />
        <SelectableCard
          title="Manually"
          desc="Enter your personal information manually."
          selected={props.getDataMethod === 3}
          onPress={() => props.setGetDataMethod(3)}
        />
      </View>

      <View style={{ marginTop: 'auto' }}>
        <PrimaryButton
          name="Continue"
          onPress={() => continueFromSelection(props.getDataMethod)}
          style={styles.primaryNextBtn}
          disabled={isBusy}
        />
      </View>
    </View>
  );
}
