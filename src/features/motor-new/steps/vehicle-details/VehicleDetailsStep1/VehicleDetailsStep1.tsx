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
import { StepProps } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep1/VehicleDetailsStep1.types';
import { createStyles } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep1/VehicleDetailsStep1.styles';
import { usePersonalInformationStep1 } from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep1/useVehicleDetailsStep1';
import LicenseSideSlot from '@/features/motor-new/steps/vehicle-details/VehicleDetailsStep1/components/LicenseSideSlot/LicenseSideSlot';

export default function VehicleDetailsStep1(props: StepProps) {
  const {
    cameraRef,
    backCamera,
    stage,
    activeSide,
    frontFile,
    backFile,
    isBusy,
    closeCamera,
    captureFromCamera,
    startCaptureForSide,
    pickForSide,
    removeSide,
    confirmSidesAndContinue,
    continueFromSelection,
    goBackToSelect,
  } = usePersonalInformationStep1({ props });

  const styles = createStyles(Colors);

  useEffect(() => {
    if (stage === 'select') {
      props.setStepDesciption?.(
        'Please select your preferred method to enter your vehicle information.',
      );
    } else if (stage === 'sides') {
      props.setStepDesciption?.(
        'Please add the front and back images of your vehicle license.',
      );
    } else if (stage === 'camera') {
      props.setStepDesciption?.(
        `Position the ${activeSide.toUpperCase()} of your vehicle license within the frame.`,
      );
    }
  }, [stage, activeSide, props.setStepDesciption]);

  const isScanMethod = props.getDataMethod === 1;
  const slotActionLabel = isScanMethod ? 'Capture' : 'Upload';
  const slotHelperText = isScanMethod
    ? 'Tap to scan with your camera'
    : 'Tap to upload from your device';

  const handleSlotAction = (side: 'front' | 'back') => {
    if (isScanMethod) {
      startCaptureForSide(side);
    } else {
      pickForSide(side);
    }
  };

  const bothSidesFilled = !!frontFile && !!backFile;

  if (stage === 'camera' && backCamera) {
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
                {`Position the ${
                  activeSide === 'front' ? 'FRONT' : 'BACK'
                } of your vehicle license within the frame`}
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

  if (stage === 'sides') {
    return (
      <View style={{ flex: 1, justifyContent: 'space-between' }}>
        <View style={{ marginBottom: outsideMargin }}>
          <View style={styles.infoBanner}>
            <TranslatedText style={styles.infoBannerText}>
              {isScanMethod
                ? 'Scan both sides of your vehicle license.'
                : 'Upload both sides of your vehicle license.'}
            </TranslatedText>
          </View>

          <LicenseSideSlot
            title="Front side"
            helperText={slotHelperText}
            actionLabel={slotActionLabel}
            file={frontFile}
            onAction={() => handleSlotAction('front')}
            onRemove={() => removeSide('front')}
            disabled={isBusy}
          />

          <LicenseSideSlot
            title="Back side"
            helperText={slotHelperText}
            actionLabel={slotActionLabel}
            file={backFile}
            onAction={() => handleSlotAction('back')}
            onRemove={() => removeSide('back')}
            disabled={isBusy}
          />
        </View>

        <View style={{ marginTop: 'auto', gap: heightPercentage(1) }}>
          <PrimaryButton
            name="Continue"
            onPress={confirmSidesAndContinue}
            style={[styles.primaryNextBtn, !bothSidesFilled && { opacity: 0.5 }]}
            disabled={!bothSidesFilled || isBusy}
          />
          <PrimaryButton
            name="Back"
            textStyle={{ color: Colors.black }}
            style={styles.secondaryBtn}
            onPress={goBackToSelect}
          />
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
          title="Scan Vehicle's License"
          desc="Extract your vehicle information using your mobile camera."
          selected={props.getDataMethod === 1}
          onPress={() => props.setGetDataMethod(1)}
        />
        <SelectableCard
          title="Upload Document"
          desc="Upload your vehicle license to extract your vehicle information."
          selected={props.getDataMethod === 2}
          onPress={() => props.setGetDataMethod(2)}
        />
        <SelectableCard
          title="Manually"
          desc="Enter your vehicle information manually."
          selected={props.getDataMethod === 3}
          onPress={() => props.setGetDataMethod(3)}
        />
      </View>

      <View style={{ marginTop: 'auto' }}>
        <PrimaryButton
          name="Continue"
          onPress={() => continueFromSelection(props.getDataMethod)}
          style={styles.primaryNextBtn}
        />
      </View>
    </View>
  );
}
