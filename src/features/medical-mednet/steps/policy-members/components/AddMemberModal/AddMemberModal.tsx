import React, { useEffect, useMemo, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Camera } from 'react-native-vision-camera';
import { CustomRowView, ModalFlashMessage, PrimaryButton } from '@/shared/ui';
import SelectableCard from '@/shared/ui/SelectableCard/SelectableCard';
import IDSideSlot from '@/features/medical-mednet/steps/personal-info/MethodSelectionStep/components/IDSideSlot/IDSideSlot';
import {
  useAddMemberIdOcr,
  ADD_MEMBER_METHOD_SCAN,
  ADD_MEMBER_METHOD_UPLOAD,
  ADD_MEMBER_METHOD_MANUAL,
  MemberOcrSeed,
} from '@/features/medical-mednet/steps/policy-members/useAddMemberIdOcr';
import DynamicFormBuilder from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder';
import { ControlsFields } from '@/shared/forms/DynamicFormBuilder/DynamicFormBuilder.types';
import {
  borderRadius,
  borderWidth,
  headerSize,
  mainpadding,
  outsideMargin,
  textSize,
} from '@/shared/theme/globalStyles';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import { getAgeFromDateOfBirthString, openSnackBar } from '@/shared/utils/helpers';
import { Colors } from '@/shared/theme/colors';
import { PolicyMember } from '@/features/medical-mednet/types';
import {
  AddMemberModalProps,
  MemberModalSavePayload,
} from '@/features/medical-mednet/steps/policy-members/components/AddMemberModal/AddMemberModal.types';
import { mednetMedicalAddMemberFormKey } from '@/features/medical-mednet/formKeys';
import { gender, maritalStatus, relations } from '@/features/medical-mednet/constants';
import { InvokeDataSource } from '@/shared/store/actions/ToasterActions';
import { DataSourcesIds } from '@/shared/config/env';
import {
  updateFieldsDisabledState,
  updateFieldsValues,
} from '@/shared/forms/store/DynamicFormBuilderActions';
import { AppDispatch } from '@/shared/store/root';
import {
  genderNameToId,
  maritalStatusNameToId,
  relationNameToId,
} from '@/features/medical-mednet/api/mednet.api';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { devLog } from '@/shared/utils/logger';

const RELATION_SELF_ID = '1';
const RELATION_SPOUSE_ID = '2';
const MARITAL_MARRIED_ID = '2';

function seedToFormDefaults(
  seed: PolicyMember | null,
  isPrimary: boolean,
): Record<string, string> {
  if (!seed) {
    return {
      fullName: '',
      gender: '',
      maritalStatus: '',
      dateOfBirth: '',
      class: '',
      nationalId: '',
      relation: '',
      height: '',
      weight: '',
    };
  }
  return {
    fullName: seed.fullName ?? '',
    // DropDownField stores by listKey (id), so defaults must be ids not labels
    gender: String(genderNameToId(seed.gender)),
    maritalStatus: String(maritalStatusNameToId(seed.maritalStatus)),
    dateOfBirth: seed.dateOfBirth ?? '',
    class: seed.class ?? '',
    nationalId: seed.nationalId ?? '',
    relation: isPrimary
      ? RELATION_SELF_ID
      : String(relationNameToId(seed.relation ?? '')),
    height: seed.height ?? '',
    weight: seed.weight ?? '',
  };
}

/**
 * Defaults for a newly added member, pre-filled from the OCR scan when one
 * was performed. Gender arrives already as an id so it matches the select.
 */
function ocrSeedToFormDefaults(
  seed: MemberOcrSeed | null,
): Record<string, string> {
  return {
    fullName: seed?.fullName ?? '',
    gender: seed?.gender ?? '',
    maritalStatus: '',
    dateOfBirth: seed?.dateOfBirth ?? '',
    class: '',
    nationalId: seed?.nationalId ?? '',
    relation: '',
    height: '',
    weight: '',
  };
}

function buildMemberFormControls(
  defaults: Record<string, string>,
  includeSelfRelation: boolean,
): ControlsFields[] {
  const relationItems = includeSelfRelation
    ? [{ name: 'Self', id: 1 }, ...relations]
    : relations;
  const isSelf =
    includeSelfRelation && String(defaults.relation) === RELATION_SELF_ID;

  return [
    {
      controlName: 'fullName',
      type: 'text',
      defaultValue: defaults.fullName,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Full Name is Required'] }],
      placeHolder: 'Enter your full name in English',
      label: 'Full Name EN *',
    },
    {
      controlName: 'gender',
      type: 'select',
      defaultValue: defaults.gender,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Gender is Required'] }],
      placeHolder: 'Select',
      label: 'Gender *',
      listKey: 'id',
      listValue: 'name',
      listItems: gender,
      sourceType: 'static',
    },
    {
      controlName: 'maritalStatus',
      type: 'select',
      defaultValue: defaults.maritalStatus,
      validationType: 'string',
      validations: [
        { type: 'required', params: ['Marital Status is Required'] },
      ],
      placeHolder: 'Select',
      label: 'Marital Status *',
      listKey: 'id',
      listValue: 'name',
      listItems: maritalStatus,
      sourceType: 'static',
    },
    {
      controlName: 'dateOfBirth',
      type: 'date',
      defaultValue: defaults.dateOfBirth,
      validationType: 'string',
      validations: [
        { type: 'required', params: ['Date of Birth is Required'] },
      ],
      placeHolder: 'dd/mm/yy',
      label: 'Date of Birth *',
      maximumDate: new Date().toISOString(),
      minimumDate: (() => {
        const today = new Date();
        const min = new Date(today);
        min.setFullYear(today.getFullYear() - 70);
        return min.toISOString();
      })(),
    },
    {
      controlName: 'class',
      type: 'select',
      defaultValue: defaults.class,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Class is Required'] }],
      placeHolder: 'Select',
      label: 'Class *',
      listKey: 'ClassID',
      listValue: 'Name',
      listItems: [],
      sourceType: 'api',
    },
    {
      controlName: 'nationalId',
      type: 'text',
      defaultValue: defaults.nationalId,
      validationType: 'string',
      validations: [
        { type: 'required', params: ['National ID is Required'] },
        {
          type: 'max',
          params: [10, 'National ID must be at least 10 characters'],
        },
        {
          type: 'min',
          params: [10, 'National ID must be at least 10 characters'],
        },
      ],
      placeHolder: 'Enter National ID',
      label: 'National ID *',
      maxLength: 10,
      keyboardType: 'numeric',
    },
    {
      controlName: 'relation',
      type: 'select',
      defaultValue: defaults.relation,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Relation is Required'] }],
      placeHolder: 'Select',
      label: 'Relation *',
      listKey: 'id',
      listValue: 'name',
      listItems: relationItems,
      sourceType: 'static',
      disabled: isSelf,
    },
    {
      controlName: 'height',
      type: 'text',
      defaultValue: defaults.height,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Height is Required'] }],
      placeHolder: 'Enter height (cm)',
      label: 'Height (cm) *',
      maxLength: 3,
      keyboardType: 'numeric',
    },
    {
      controlName: 'weight',
      type: 'text',
      defaultValue: defaults.weight,
      validationType: 'string',
      validations: [{ type: 'required', params: ['Weight is Required'] }],
      placeHolder: 'Enter weight (kg)',
      label: 'Weight (kg) *',
      maxLength: 3,
      keyboardType: 'numeric',
    },
  ];
}

export default function AddMemberModal({
  visible,
  mode,
  memberToEdit,
  formInstanceKey,
  additionalDetails,
  onClose,
  onSave,
}: AddMemberModalProps) {
  const formikRef = useRef<any>(null);
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const isEdit = mode === 'edit';
  const isPrimaryEdit = Boolean(isEdit && memberToEdit?.isPrimary);

  const {
    cameraRef,
    backCamera,
    stage,
    method,
    setMethod,
    activeSide,
    frontFile,
    backFile,
    ocrSeed,
    isBusy,
    reset,
    closeCamera,
    captureFromCamera,
    startCaptureForSide,
    pickForSide,
    removeSide,
    confirmSidesAndContinue,
    continueFromSelection,
    goBackToSelect,
  } = useAddMemberIdOcr(isEdit);

  // Editing an existing member has nothing to scan, so it opens on the form.
  useEffect(() => {
    if (visible) reset(isEdit);
  }, [visible, formInstanceKey, isEdit, reset]);

  const formControls = useMemo(() => {
    const defaults = isEdit
      ? seedToFormDefaults(memberToEdit, isPrimaryEdit)
      : ocrSeedToFormDefaults(ocrSeed);
    return buildMemberFormControls(defaults, isPrimaryEdit);
  }, [memberToEdit, isEdit, isPrimaryEdit, ocrSeed]);

  const dynamicFormKey = mednetMedicalAddMemberFormKey(formInstanceKey);

  // Keep maritalStatus in sync when Relation is "Spouse"
  useEffect(() => {
    if (!visible || stage !== 'form') return;
    const relationVal = String(formikRef.current?.values?.relation ?? '');
    const shouldForceMarried = relationVal === RELATION_SPOUSE_ID;

    if (shouldForceMarried) {
      dispatch(
        updateFieldsValues({
          values: { maritalStatus: MARITAL_MARRIED_ID },
          formikRef: formikRef,
          formKey: dynamicFormKey,
        }),
      );
    }

    dispatch(
      updateFieldsDisabledState({
        formKey: dynamicFormKey,
        values: { maritalStatus: shouldForceMarried },
      }),
    );
  }, [visible, stage, dynamicFormKey, dispatch]);

  const handleSubmit = (values: any) => {
    if (isEdit && !memberToEdit) {
      onClose();
      return;
    }

    const age = getAgeFromDateOfBirthString(values?.dateOfBirth);
    if (age == null) {
      openSnackBar('Invalid date of birth', false, true);
      return;
    }
    if (age > 70) {
      openSnackBar('Age must be 70 or less', false, true);
      return;
    }

    const stableId =
      isEdit && memberToEdit ? memberToEdit.id : `fm-${Date.now()}`;

    const member: PolicyMember = {
      id: stableId,
      fullName: values.fullName,
      gender: values.gender,
      maritalStatus: values.maritalStatus,
      dateOfBirth: values.dateOfBirth,
      class: values.class,
      nationalId: values.nationalId,
      relation: values.relation,
      height: values.height,
      weight: values.weight,
      age,
      isPrimary: Boolean(isEdit && memberToEdit?.isPrimary),
    };

    if (!isEdit) {
      const payload: MemberModalSavePayload = { kind: 'add', member };
      devLog('[Medical PolicyMembers] API:ADD_MEMBER', {
        scope: 'family',
        mode: 'add',
        isPrimaryMember: false,
        payload: member,
      });
      onSave(payload);
      onClose();
      return;
    }

    const isPrimary = Boolean(memberToEdit?.isPrimary);
    devLog('[Medical PolicyMembers] API:EDIT_MEMBER', {
      scope: isPrimary ? 'primary_self' : 'family',
      mode: 'edit',
      isPrimaryMember: isPrimary,
      memberId: memberToEdit?.id,
      payload: member,
      note: isPrimary
        ? 'Primary (Self): use policy-holder / main insured endpoints; params often include PolicyID, NationalNo, ClassID, MartialStatus id, etc.'
        : 'Family member: use dependent-member endpoints; params often include MemberID, Relation, PolicyID, same person fields as add.',
    });

    onSave({
      kind: 'edit',
      member,
      previousId: memberToEdit!.id,
      isPrimary,
    });
    onClose();
  };

  const submitLabel = isEdit ? 'Save changes' : 'Add Selected';

  const isScanMethod = method === ADD_MEMBER_METHOD_SCAN;
  const bothSidesFilled = !!frontFile && !!backFile;

  const headerTitle = isEdit
    ? 'Edit member'
    : stage === 'form'
      ? 'Add Family Members'
      : 'Add Family Member';

  const headerSubtitle =
    stage === 'select'
      ? 'Select Method'
      : stage === 'sides'
        ? isScanMethod
          ? 'Scan both sides of the ID card.'
          : 'Upload both sides of the ID card.'
        : stage === 'camera'
          ? `Position the ${
              activeSide === 'front' ? 'FRONT' : 'BACK'
            } of the ID card within the frame`
          : '';

  // The sheet sits flush with the screen bottom, so without the inset the last
  // button ends up under the Android nav bar / iOS home indicator.
  const footerStyle = useMemo(
    () => [styles.footerColumn, { paddingBottom: mainpadding + insets.bottom }],
    [insets.bottom],
  );

  const handleSlotAction = (side: 'front' | 'back') => {
    if (isScanMethod) {
      startCaptureForSide(side);
    } else {
      pickForSide(side);
    }
  };

  const getClasses = async (_args?: { itemsLength?: number }) => {
    const planType = additionalDetails.planDetails?.planType || null;
    if (!planType) return [];

    const res: any = await InvokeDataSource(DataSourcesIds.LoadPlanClasses, {
      PlanID: planType,
    });

    dispatch(
      updateFieldsValues({
        values: {
          class: res[0]?.ClassID,
        },
        formikRef: formikRef,
        formKey: dynamicFormKey,
      }),
    );

    return res;
  };

  const extraFunctions = {
    fetchFunction: {
      class: getClasses,
    },
    onChange: {
      relation: (val: any) => {
        const selectedId = String(val?.id ?? val);
        const isSpouse = selectedId === RELATION_SPOUSE_ID;

        if (isSpouse) {
          dispatch(
            updateFieldsValues({
              values: { maritalStatus: MARITAL_MARRIED_ID },
              formikRef: formikRef,
              formKey: dynamicFormKey,
            }),
          );
        }

        dispatch(
          updateFieldsDisabledState({
            formKey: dynamicFormKey,
            values: { maritalStatus: isSpouse },
          }),
        );
      },
    },
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheet}
        >
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          <CustomRowView style={styles.headerRow}>
            <View style={styles.headerTitleWrap}>
              <TranslatedText style={styles.headerText}>
                {headerTitle}
              </TranslatedText>
              {!!headerSubtitle && (
                <TranslatedText style={styles.headerSubtitle}>
                  {headerSubtitle}
                </TranslatedText>
              )}
            </View>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={styles.closeText}>x</Text>
            </TouchableOpacity>
          </CustomRowView>

          {visible && stage === 'select' && (
            <ScrollView
              style={styles.stageScroll}
              contentContainerStyle={styles.stageContent}
            >
              <SelectableCard
                title="Scan ID Document"
                desc="Use your camera to scan the member's ID card and auto-fill their information"
                selected={method === ADD_MEMBER_METHOD_SCAN}
                onPress={() => setMethod(ADD_MEMBER_METHOD_SCAN)}
              />
              <SelectableCard
                title="Upload Document"
                desc="Upload a photo of the member's ID card to extract their information"
                selected={method === ADD_MEMBER_METHOD_UPLOAD}
                onPress={() => setMethod(ADD_MEMBER_METHOD_UPLOAD)}
              />
              <SelectableCard
                title="Manually"
                desc="Enter the member's information manually"
                selected={method === ADD_MEMBER_METHOD_MANUAL}
                onPress={() => setMethod(ADD_MEMBER_METHOD_MANUAL)}
              />
            </ScrollView>
          )}

          {visible && stage === 'sides' && (
            <ScrollView
              style={styles.formScroll}
              contentContainerStyle={styles.formContent}
            >
              <IDSideSlot
                title="Front side"
                helperText={
                  isScanMethod
                    ? 'Tap to scan with your camera'
                    : 'Tap to upload from your device'
                }
                actionLabel={isScanMethod ? 'Capture' : 'Upload'}
                file={frontFile}
                onAction={() => handleSlotAction('front')}
                onRemove={() => removeSide('front')}
                disabled={isBusy}
              />
              <IDSideSlot
                title="Back side"
                helperText={
                  isScanMethod
                    ? 'Tap to scan with your camera'
                    : 'Tap to upload from your device'
                }
                actionLabel={isScanMethod ? 'Capture' : 'Upload'}
                file={backFile}
                onAction={() => handleSlotAction('back')}
                onRemove={() => removeSide('back')}
                disabled={isBusy}
              />
            </ScrollView>
          )}

          {visible && stage === 'camera' && !!backCamera && (
            <View style={styles.cameraWrap}>
              <Camera
                ref={cameraRef}
                style={styles.camera}
                device={backCamera}
                isActive={true}
                photo={true}
              />
            </View>
          )}

          {visible && stage === 'form' ? (
            <ScrollView
              style={styles.formScroll}
              contentContainerStyle={styles.formContent}
            >
              <DynamicFormBuilder
                key={dynamicFormKey}
                formikRef={formikRef}
                formKey={dynamicFormKey}
                controlsFields={formControls}
                onSubmitPrimaryButton={handleSubmit}
                submitBtnLabelPrimaryButton={submitLabel}
                showSecondaryButton={false}
                stylePrimaryButton={styles.hidden}
                allInputContainerStyle={{ marginBottom: outsideMargin }}
                extraFunctions={extraFunctions}
              />
            </ScrollView>
          ) : null}

          {stage === 'select' && (
            <View style={footerStyle}>
              <PrimaryButton
                name="Continue"
                style={styles.primaryButton}
                disabled={isBusy}
                onPress={continueFromSelection}
              />
            </View>
          )}

          {stage === 'sides' && (
            <View style={footerStyle}>
              <PrimaryButton
                name="Continue"
                style={[
                  styles.primaryButton,
                  !bothSidesFilled && styles.disabledButton,
                ]}
                disabled={!bothSidesFilled || isBusy}
                loading={isBusy}
                onPress={confirmSidesAndContinue}
              />
              <PrimaryButton
                name="Back"
                textStyle={styles.secondaryButtonText}
                style={styles.secondaryButton}
                disabled={isBusy}
                onPress={goBackToSelect}
              />
            </View>
          )}

          {stage === 'camera' && (
            <View style={footerStyle}>
              <PrimaryButton
                name="Capture"
                style={styles.primaryButton}
                disabled={isBusy}
                loading={isBusy}
                onPress={captureFromCamera}
              />
              <PrimaryButton
                name="Cancel"
                textStyle={styles.secondaryButtonText}
                style={styles.secondaryButton}
                disabled={isBusy}
                onPress={closeCamera}
              />
            </View>
          )}

          {stage === 'form' && (
            <View style={footerStyle}>
              <PrimaryButton
                name={submitLabel}
                style={styles.primaryButton}
                onPress={() => formikRef.current?.submitForm?.()}
              />

              <PrimaryButton
                name="Cancel"
                textStyle={styles.secondaryButtonText}
                style={styles.secondaryButton}
                onPress={onClose}
              />
            </View>
          )}
        </KeyboardAvoidingView>
      </View>

      {/* Renders snackbars above the modal instead of behind its backdrop. */}
      <ModalFlashMessage visible={visible} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  backdrop: {
    flex: 1,
    backgroundColor: Colors.darkSecondary,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '90%',
    backgroundColor: Colors.white,
    borderTopLeftRadius: borderRadius * 1.5,
    borderTopRightRadius: borderRadius * 1.5,
    overflow: 'hidden',
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: heightPercentage(1.2),
  },
  handle: {
    width: widthPercentage(12),
    height: heightPercentage(0.5),
    borderRadius: heightPercentage(0.5),
    backgroundColor: Colors.gray,
  },
  headerRow: {
    // flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: mainpadding,
    borderBottomWidth: borderWidth,
    borderBottomColor: Colors.gray,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerText: {
    fontSize: headerSize,
    fontWeight: '600',
    color: Colors.black,
  },
  headerSubtitle: {
    fontSize: textSize,
    color: Colors.darkTernary,
    marginTop: heightPercentage(0.3),
  },
  // RN defaults flexShrink to 0, so without these the content would push the
  // footer buttons past the bottom of the sheet instead of scrolling.
  stageScroll: {
    flexShrink: 1,
  },
  stageContent: {
    padding: mainpadding,
  },
  // No borderRadius: the Android camera preview is a native surface that does
  // not clip to a rounded parent, which leaks the preview outside the sheet.
  cameraWrap: {
    height: heightPercentage(34),
    marginHorizontal: mainpadding,
    marginTop: mainpadding,
    marginBottom: mainpadding,
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: Colors.black,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  disabledButton: {
    opacity: 0.5,
  },
  closeText: {
    fontSize: headerSize * 1.4,
    color: Colors.darkTernaryKh,
  },
  formScroll: {
    flexShrink: 1,
    maxHeight: heightPercentage(50),
  },
  formContent: {
    padding: mainpadding,
    paddingBottom: outsideMargin * 3,
  },
  footerColumn: {
    flexShrink: 0,
    gap: heightPercentage(1.2),
    padding: mainpadding,
    paddingTop: 0,
  },
  primaryButton: {
    width: '100%',
    backgroundColor: Colors.primary,
    borderRadius,
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: Colors.white,
    borderWidth,
    borderColor: Colors.gray,
    borderRadius,
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: textSize,
  },
});
