import { MedicalStepProps } from '@/features/medical-mednet/types';

export interface MedicalDeclarationsStepProps extends MedicalStepProps {}

/** Matches questionnaire row `QST_TYPE` from backend. */
export enum MemberQuestionTypeEnum {
  options = 1,
  text = 2,
}

/** Normalized row from `dtLoadMemberQuestionner` (shape aligned with legacy Survey flow). */
export type MemberQuestionnaireRow = {
  ID: number;
  MST_QST_ID?: number;
  QST_TYPE: number;
  NAME?: string | null;
  NAME2?: string | null;
  ANSWER?: number | string | null;
  ANSWER_VALUE?: string | null;
  ANSWER_DESC?: string | null;
  R?: number;
  [key: string]: unknown;
};

/** Payload ready for `InsertMembersQuestionnaires`-style datasource (submit not wired yet). */
export type MemberQuestionnaireSubmitPayload = {
  MPD_MBR_ID: string | number;
  MPD_PLC_ID: string | number;
  PageSize: number;
  PageNumber: number;
  ColAnswers: string[];
};
