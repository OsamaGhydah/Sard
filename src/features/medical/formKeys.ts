/**
 * Single source of truth for DynamicFormBuilder / FormBuilder keys in the
 * medical issuance flow. Use these everywhere (hooks + screen cleanup) so
 * renames stay safe.
 */
export const MedicalFormKeys = {
  personalInfo: 'MedicalPersonalInfoForm',
  planDetails: 'MedicalPlanDetailsForm',
  contactInformation: 'MedicalContactInformationForm',
} as const;

export type MedicalFormKey = (typeof MedicalFormKeys)[keyof typeof MedicalFormKeys];

/** Base segment before `_${formInstanceKey}` for the add-member modal. */
export const MEDICAL_ADD_MEMBER_FORM_KEY_BASE = 'AddFamilyMemberForm';

export function medicalAddMemberFormKey(formInstanceKey: string | number): string {
  return `${MEDICAL_ADD_MEMBER_FORM_KEY_BASE}_${formInstanceKey}`;
}

export function isMedicalAddMemberFormKey(formKey: string): boolean {
  return formKey.startsWith(`${MEDICAL_ADD_MEMBER_FORM_KEY_BASE}_`);
}

/** Fixed keys removed when leaving the medical screen (see NewMedicalScreen). */
export const MEDICAL_SCREEN_CLEAR_FORM_KEYS: readonly MedicalFormKey[] = [
  MedicalFormKeys.personalInfo,
  MedicalFormKeys.planDetails,
  MedicalFormKeys.contactInformation,
];
