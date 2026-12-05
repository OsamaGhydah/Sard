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
import { MethodSelectionStepProps } from '@/features/medical-mednet/steps/personal-info/MethodSelectionStep/MethodSelectionStep.types';
import { Colors } from '@/shared/theme/colors';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { useMedicalPersonalInfoStep1 } from '@/features/medical-mednet/steps/personal-info/MethodSelectionStep/useMedicalPersonalInfoStep1';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';
import IDSideSlot from '@/features/medical-mednet/steps/personal-info/MethodSelectionStep/components/IDSideSlot/IDSideSlot';

export default function MethodSelectionStep(props: MethodSelectionStepProps) {
  const { setStepDesciption } = props;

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
  } = useMedicalPersonalInfoStep1(props);

  useEffect(() => {
    if (stage === 'select') {
      setStepDesciption?.(
        'Please select your preferred method to enter your personal information.',
      );
    } else if (stage === 'sides') {
      setStepDesciption?.(
        'Please add the front and back images of your ID card.',
      );
    } else if (stage === 'camera') {
      setStepDesciption?.(
        `Position the ${activeSide.toUpperCase()} of your ID within the frame.`,
      );
    }
  }, [stage, activeSide, setStepDesciption]);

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
                } of your ID card within the frame`}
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
          <View
            style={{
              backgroundColor: '#1CB3F71A',
              paddingHorizontal: mainpadding,
              paddingVertical: mainpadding * 0.5,
              borderRadius: widthPercentage(1) + heightPercentage(1),
              marginBottom: outsideMargin,
            }}
          >
            <TranslatedText
              style={{
                color: Colors.black,
                fontSize: textSize,
                textAlign: 'center',
              }}
            >
              {isScanMethod
                ? 'Scan both sides of your ID card.'
                : 'Upload both sides of your ID card.'}
            </TranslatedText>
          </View>

          <IDSideSlot
            title="Front side"
            helperText={slotHelperText}
            actionLabel={slotActionLabel}
            file={frontFile}
            onAction={() => handleSlotAction('front')}
            onRemove={() => removeSide('front')}
            disabled={isBusy}
          />

          <IDSideSlot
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
            style={[
              sharedStyles.primaryNextBtn,
              !bothSidesFilled && { opacity: 0.5 },
            ]}
            disabled={!bothSidesFilled || isBusy}
            loading={isBusy}
          />
          <PrimaryButton
            name="Back"
            disabled={isBusy}
            textStyle={{ color: Colors.black }}
            style={sharedStyles.secondaryBtn}
            onPress={goBackToSelect}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, justifyContent: 'space-between' }}>
      <View style={{ marginBottom: outsideMargin }}>
        <SelectableCard
          title="Scan your ID Document"
          desc="Extract your personal information using your mobile camera"
          selected={props.getDataMethod === 1}
          onPress={() => props.setGetDataMethod(1)}
        />
        <SelectableCard
          title="Upload Document"
          desc="Upload your ID Card to extract your personal information"
          selected={props.getDataMethod === 2}
          onPress={() => props.setGetDataMethod(2)}
        />
        <SelectableCard
          title="Manually"
          desc="Enter your personal information manually"
          selected={props.getDataMethod === 3}
          onPress={() => props.setGetDataMethod(3)}
        />
      </View>

      <View style={{ marginTop: 'auto' }}>
        <PrimaryButton
          name="Continue"
          onPress={() => continueFromSelection(props.getDataMethod)}
          style={sharedStyles.primaryNextBtn}
          disabled={isBusy}
        />
      </View>
    </View>
  );
}
