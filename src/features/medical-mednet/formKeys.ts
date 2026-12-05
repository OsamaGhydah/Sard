/**
 * Redux form keys for the Mednet Medical issuance flow (MednetMedical stepper).
 * Isolated from `MedicalStepper` so state does not collide with New Medical.
 */
export const MednetMedicalFormKeys = {
  personalInfo: 'MednetMedicalPersonalInfoForm',
  planDetails: 'MednetMedicalPlanDetailsForm',
  contactInformation: 'MednetMedicalContactInformationForm',
} as const;

export type MednetMedicalFormKey =
  (typeof MednetMedicalFormKeys)[keyof typeof MednetMedicalFormKeys];

/** Base segment before `_${formInstanceKey}` for the add-member modal. */
export const MEDNET_MEDICAL_ADD_MEMBER_FORM_KEY_BASE = 'MednetAddFamilyMemberForm';

export function mednetMedicalAddMemberFormKey(
  formInstanceKey: string | number,
): string {
  return `${MEDNET_MEDICAL_ADD_MEMBER_FORM_KEY_BASE}_${formInstanceKey}`;
}

export function isMednetMedicalAddMemberFormKey(formKey: string): boolean {
  return formKey.startsWith(`${MEDNET_MEDICAL_ADD_MEMBER_FORM_KEY_BASE}_`);
}

/** Fixed keys removed when leaving the Mednet Medical screen. */
export const MEDNET_MEDICAL_SCREEN_CLEAR_FORM_KEYS: readonly MednetMedicalFormKey[] =
  [
    MednetMedicalFormKeys.personalInfo,
    MednetMedicalFormKeys.planDetails,
    MednetMedicalFormKeys.contactInformation,
  ];
