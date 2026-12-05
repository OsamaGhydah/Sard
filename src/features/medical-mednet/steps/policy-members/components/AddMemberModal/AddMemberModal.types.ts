import { MedicalQuotation, PolicyMember } from '@/features/medical-mednet/types';

export type MemberModalMode = 'add' | 'edit';

export type MemberModalSavePayload =
  | { kind: 'add'; member: PolicyMember }
  | {
      kind: 'edit';
      member: PolicyMember;
      previousId: string;
      isPrimary: boolean;
    };

export interface AddMemberModalProps {
  visible: boolean;
  mode: MemberModalMode;
  /** When mode is edit, member to prefill (primary or family). */
  memberToEdit: PolicyMember | null;
  /** Increment when opening; combined with `mednetMedicalAddMemberFormKey` in MednetMedicalStepperFormKeys for Redux formKey. */
  formInstanceKey: number;
  onClose: () => void;
  onSave: (payload: MemberModalSavePayload) => void;
  additionalDetails: MedicalQuotation;
}
