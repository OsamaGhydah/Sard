import { useCallback, useEffect, useMemo, useState } from 'react';
import { InvokeDataSource } from '@/shared/store/actions/IntegrationActions';
import { DataSourcesIds } from '@/shared/config/env';
import { openSnackBar } from '@/shared/utils/helpers';
import {
  MedicalDeclarationsStepProps,
  MemberQuestionnaireRow,
  MemberQuestionnaireSubmitPayload,
  MemberQuestionTypeEnum,
} from '@/features/medical-mednet/steps/medical-declarations/MedicalDeclarationsStep.types';
import {
  resolveMedicalQuestionnaireMemberId,
  resolveMedicalQuestionnairePolicyId,
} from '@/features/medical-mednet/steps/medical-declarations/MedicalDeclarationsStep.utils';
import { extractLoadPolicyMembersRows } from '@/features/medical-mednet/steps/prices-and-benefits/LoadPolicyMembers.utils';

// const tempRes = [
//   {
//     ID: 258474,
//     MST_QST_ID: 86,
//     MAIN_GRP_ID: null,
//     ANSWER: null,
//     ANSWER_VALUE: null,
//     ANSWER_DESC: null,
//     MEMBER_STATUS: null,
//     LOADING_PER: 0,
//     DISCOUNT_PER: 0,
//     EXTRA_NRP_PER: 0,
//     LOADING_PREM: 200,
//     LOADING_PREM_LC: 200,
//     DISCOUNT_PREM: 0,
//     DISCOUNT_PREM_LC: 0,
//     EXTRA_NRP_PREM: 0,
//     EXTRA_NRP_PREM_LC: 0,
//     IS_REVIEWED: 0,
//     MPD_PQST_ID: 1364,
//     MPD_PLM_ID: 1777259,
//     QST_TYPE: 1,
//     NAME: 'Have you gone through surgery before?',
//     NAME2: 'هل سبق وخضعت لعملية جراحية؟',
//     R: 1,
//   },
//   {
//     ID: 258475,
//     MST_QST_ID: 87,
//     MAIN_GRP_ID: null,
//     ANSWER: null,
//     ANSWER_VALUE: null,
//     ANSWER_DESC: null,
//     MEMBER_STATUS: null,
//     LOADING_PER: 0,
//     DISCOUNT_PER: 0,
//     EXTRA_NRP_PER: 0,
//     LOADING_PREM: 200,
//     LOADING_PREM_LC: 200,
//     DISCOUNT_PREM: 0,
//     DISCOUNT_PREM_LC: 0,
//     EXTRA_NRP_PREM: 0,
//     EXTRA_NRP_PREM_LC: 0,
//     IS_REVIEWED: 0,
//     MPD_PQST_ID: 1365,
//     MPD_PLM_ID: 1777259,
//     QST_TYPE: 1,
//     NAME: 'Have you ever been medically insured?',
//     NAME2: 'هل سبق أن كنت مؤمنا تأمينا صحيا ؟',
//     R: 2,
//   },
//   {
//     ID: 258476,
//     MST_QST_ID: 88,
//     MAIN_GRP_ID: null,
//     ANSWER: null,
//     ANSWER_VALUE: null,
//     ANSWER_DESC: null,
//     MEMBER_STATUS: null,
//     LOADING_PER: 0,
//     DISCOUNT_PER: 0,
//     EXTRA_NRP_PER: 0,
//     LOADING_PREM: 200,
//     LOADING_PREM_LC: 200,
//     DISCOUNT_PREM: 0,
//     DISCOUNT_PREM_LC: 0,
//     EXTRA_NRP_PREM: 0,
//     EXTRA_NRP_PREM_LC: 0,
//     IS_REVIEWED: 0,
//     MPD_PQST_ID: 1366,
//     MPD_PLM_ID: 1777259,
//     QST_TYPE: 1,
//     NAME: 'Do you suffer from any chronic disease?',
//     NAME2: 'هل تعاني من اي مرض مزمن ؟ ',
//     R: 3,
//   },
//   {
//     ID: 258477,
//     MST_QST_ID: 89,
//     MAIN_GRP_ID: null,
//     ANSWER: null,
//     ANSWER_VALUE: null,
//     ANSWER_DESC: null,
//     MEMBER_STATUS: null,
//     LOADING_PER: 0,
//     DISCOUNT_PER: 0,
//     EXTRA_NRP_PER: 0,
//     LOADING_PREM: 200,
//     LOADING_PREM_LC: 200,
//     DISCOUNT_PREM: 0,
//     DISCOUNT_PREM_LC: 0,
//     EXTRA_NRP_PREM: 0,
//     EXTRA_NRP_PREM_LC: 0,
//     IS_REVIEWED: 0,
//     MPD_PQST_ID: 1367,
//     MPD_PLM_ID: 1777259,
//     QST_TYPE: 1,
//     NAME: 'Is there any scheduled procedure in this year?',
//     NAME2: 'هل هناك اي عملية مسجلة لهذا العام ؟',
//     R: 4,
//   },
// ];

function isOptionsType(qstType: unknown): boolean {
  return Number(qstType) === MemberQuestionTypeEnum.options;
}

function isTextType(qstType: unknown): boolean {
  return Number(qstType) === MemberQuestionTypeEnum.text;
}

function normalizeOptionAnswerFromApi(
  row: MemberQuestionnaireRow,
): 1 | 2 | null {
  const fromAnswer = row.ANSWER;
  if (fromAnswer != null && fromAnswer !== '') {
    const n = Number(fromAnswer);
    if (Number.isFinite(n)) {
      if (n === 1) return 1;
      if (n === 0 || n === 2) return 2;
    }
    if (typeof fromAnswer === 'string') {
      const v = fromAnswer.trim().toLowerCase();
      if (v === 'yes' || v === 'true' || v === 'y') return 1;
      if (v === 'no' || v === 'false' || v === 'n') return 2;
    }
  }

  const fromAnswerValue = row.ANSWER_VALUE;
  if (typeof fromAnswerValue === 'string') {
    const v = fromAnswerValue.trim().toLowerCase();
    if (v === 'yes' || v === 'true' || v === '1' || v === 'y') return 1;
    if (v === 'no' || v === 'false' || v === '0' || v === '2' || v === 'n') {
      return 2;
    }
  }

  return null;
}

function isIntegrationExplicitlyIneligible(body: any): boolean {
  const v = body?.IsEligible ?? body?.isEligible;
  if (v === false || v === 0) return true;
  if (typeof v === 'string' && v.trim().toLowerCase() === 'false') return true;
  return false;
}

function rowLooksAnsweredFromApi(row: MemberQuestionnaireRow): boolean {
  if (isOptionsType(row.QST_TYPE)) {
    return normalizeOptionAnswerFromApi(row) != null;
  }
  return Boolean(row.ANSWER_DESC && String(row.ANSWER_DESC).trim());
}

export function useMedicalDeclarationsStep({
  props,
}: {
  props: MedicalDeclarationsStepProps;
}) {
  const {
    setIsLoading,
    setAdditionalDetails,
    continueFunc,
    additionalDetails,
  } = props;

  const [questions, setQuestions] = useState<MemberQuestionnaireRow[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [lockedFromApi, setLockedFromApi] = useState(false);

  const [isLoadAPIFailed, setIsLoadAPIFailed] = useState(false);
  const [ineligibleModalVisible, setIneligibleModalVisible] = useState(false);
  const [showValidation, setShowValidation] = useState(false);

  const policyId = useMemo(
    () => resolveMedicalQuestionnairePolicyId(additionalDetails),
    [additionalDetails?.insertPolicyRes?.PolicyID, additionalDetails?.PolicyID],
  );

  const memberId = useMemo(
    () => resolveMedicalQuestionnaireMemberId(additionalDetails),
    [additionalDetails?.insertMemberRes, additionalDetails?.apiPolicyMembers],
  );

  const loadQuestions = useCallback(async () => {
    if (policyId == null || memberId == null) {
      setQuestions([]);
      setAnswers({});
      setLockedFromApi(false);
      return;
    }
    try {
      setIsLoading(true);
      const res = await InvokeDataSource(
        DataSourcesIds.dtLoadMemberQuestionner,
        {
          MPD_PLC_ID: policyId,
          MPD_MBR_ID: memberId,
        },
      );
      const rawRows = extractLoadPolicyMembersRows(
        res,
      ) as MemberQuestionnaireRow[];
      const supported = rawRows.filter(r => {
        const t = Number(r?.QST_TYPE);
        return (
          t === MemberQuestionTypeEnum.options ||
          t === MemberQuestionTypeEnum.text
        );
      });
      const rows = [...supported].sort(
        (a, b) => Number(a?.R ?? 0) - Number(b?.R ?? 0),
      );
      setQuestions(rows);

      const locked = rows.some(rowLooksAnsweredFromApi);
      setLockedFromApi(locked);

      const next: Record<string, string | number> = {};
      for (const q of rows) {
        const id = String(q.ID);
        if (isOptionsType(q.QST_TYPE)) {
          // Default to "No" (2) when the API has no answer yet.
          next[id] = normalizeOptionAnswerFromApi(q) ?? 2;
        } else if (isTextType(q.QST_TYPE) && q.ANSWER_DESC) {
          next[id] = String(q.ANSWER_DESC);
        }
      }
      setAnswers(next);
      setIsLoadAPIFailed(false);
    } catch {
      openSnackBar('Failed to load medical questionnaire', false, true);
      setIsLoadAPIFailed(true);
      setQuestions([]);
      setAnswers({});
      setLockedFromApi(false);
    } finally {
      setIsLoading(false);
    }
  }, [memberId, policyId, setIsLoading]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const setOptionAnswer = useCallback(
    (questionId: number, value: 1 | 2) => {
      if (lockedFromApi) return;
      setAnswers(prev => ({ ...prev, [String(questionId)]: value }));
    },
    [lockedFromApi],
  );

  const setTextAnswer = useCallback(
    (questionId: number, text: string) => {
      if (lockedFromApi) return;
      setAnswers(prev => ({ ...prev, [String(questionId)]: text }));
    },
    [lockedFromApi],
  );

  const unansweredIds = useMemo(() => {
    const ids = new Set<string>();
    for (const q of questions) {
      const id = String(q.ID);
      const v = answers[id];
      if (isOptionsType(q.QST_TYPE)) {
        if (v !== 1 && v !== 2) ids.add(id);
      } else if (isTextType(q.QST_TYPE)) {
        if (typeof v !== 'string' || !v.trim().length) ids.add(id);
      } else {
        ids.add(id);
      }
    }
    return ids;
  }, [answers, questions]);

  const allAnswered = unansweredIds.size === 0;

  const handleContinue = useCallback(async () => {
    const resolvedPolicyId =
      resolveMedicalQuestionnairePolicyId(additionalDetails);
    const resolvedMemberId =
      resolveMedicalQuestionnaireMemberId(additionalDetails);

    if (resolvedPolicyId == null || resolvedMemberId == null) {
      openSnackBar('Missing policy or member information', false, true);
      return;
    }

    // if (!allAnswered) {
    //   setShowValidation(true);
    //   openSnackBar('Please answer all questions to continue', false, true);
    //   return;
    // }

    setShowValidation(false);

    const ColAnswers: string[] = questions.map(q => {
      const id = String(q.ID);
      const v = answers[id];

      if (isOptionsType(q.QST_TYPE)) {
        // UI uses 1=yes, 2=no. API expects ANSWER as 1/0.
        return v === 1 ? '1' : '0';
      }

      // Text question: send ANSWER_DESC
      return typeof v === 'string' ? v : '';
    });

    const preparedSubmit: MemberQuestionnaireSubmitPayload = {
      MPD_MBR_ID: resolvedMemberId,
      MPD_PLC_ID: resolvedPolicyId,
      PageSize: 1000,
      PageNumber: 1,
      ColAnswers,
    };

    try {
      setIsLoading(true);
      const axiosRes: any = await InvokeDataSource(
        DataSourcesIds.Policy_InsertMembersQuestionner,
        preparedSubmit,
      );

      if (!axiosRes.IsEligible) {
        setIneligibleModalVisible(true);
        return;
      }

      setAdditionalDetails({
        ...additionalDetails,
        memberQuestionnaireSubmitPayload: preparedSubmit,
      });
      continueFunc();
    } catch {
      openSnackBar(
        'Could not save medical declarations. Please try again.',
        false,
        true,
      );
    } finally {
      setIsLoading(false);
    }
  }, [
    additionalDetails,
    allAnswered,
    answers,
    continueFunc,
    questions,
    setAdditionalDetails,
    setIsLoading,
  ]);

  return {
    questions,
    answers,
    setOptionAnswer,
    setTextAnswer,
    handleContinue,
    allAnswered,
    unansweredIds,
    showValidation,
    isLoadAPIFailed,
    lockedFromApi,
    policyId,
    memberId,
    ineligibleModalVisible,
  };
}
