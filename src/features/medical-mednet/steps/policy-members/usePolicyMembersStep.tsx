import { useState, useMemo, useCallback, useEffect } from 'react';
import { openSnackBar } from '@/shared/utils/helpers';
import { PolicyMember, MedicalQuotation } from '@/features/medical-mednet/types';
import { PolicyMembersStepProps } from '@/features/medical-mednet/steps/policy-members/PolicyMembersStep.types';
import { MemberModalSavePayload } from '@/features/medical-mednet/steps/policy-members/components/AddMemberModal/AddMemberModal.types';
import { ApiPolicyMemberRow, loadPolicyMembers, insertPolicyMember, updatePolicyMember, mapApiRowsToMembers, buildPricingFromApiRows, genderNameToId, maritalStatusNameToId } from '@/features/medical-mednet/api/mednet.api';
import { InvokeAPI } from '@/shared/api/apiInvokerController';
import { DataSourcesIds } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';

const MARITAL_SINGLE_ID = '1';

export type MemberModalState = {
  open: boolean;
  mode: 'add' | 'edit';
  member: PolicyMember | null;
  apiRow: ApiPolicyMemberRow | null;
};

export function usePolicyMembersStep({
  props,
}: {
  props: PolicyMembersStepProps;
}) {
  const { additionalDetails, setAdditionalDetails, setIsLoading } = props;
  const [apiRows, setApiRows] = useState<ApiPolicyMemberRow[]>([]);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [memberModal, setMemberModal] = useState<MemberModalState>({
    open: false,
    mode: 'add',
    member: null,
    apiRow: null,
  });
  const [memberModalFormKey, setMemberModalFormKey] = useState(0);

  const policyId = additionalDetails?.insertPolicyRes?.PolicyID;

  // ---------------------------------------------------------------------------
  //  Derived data from API rows
  // ---------------------------------------------------------------------------

  const allMembers = useMemo(() => mapApiRowsToMembers(apiRows), [apiRows]);

  const pricingFromApiRows = useMemo(
    () => buildPricingFromApiRows(apiRows),
    [apiRows],
  );

  const apiRowByMemberId = useMemo(() => {
    const m = new Map<string, ApiPolicyMemberRow>();
    for (const row of apiRows) {
      m.set(String(row.PolicyMemberID), row);
    }
    return m;
  }, [apiRows]);

  const primaryMember = useMemo(
    () => allMembers.find(m => m.isPrimary) ?? null,
    [allMembers],
  );

  const familyMembers = useMemo(
    () => allMembers.filter(m => !m.isPrimary),
    [allMembers],
  );

  const primaryMemberNo = useMemo(() => {
    for (const r of apiRows) {
      if (r.Relation === 1) return r.MPD_MBR_ID ?? null;
    }
    return null;
  }, [apiRows]);

  // ---------------------------------------------------------------------------
  //  Plan-based limits
  // ---------------------------------------------------------------------------

  const canAddFamilyMembers = useMemo(() => {
    devLog(additionalDetails, 'Add Details .');

    const raw = additionalDetails?.planDetails?.coverageType;
    if (raw === undefined || raw === null) return true;
    return String(raw) !== 'myself';
  }, [additionalDetails?.planDetails]);

  const maxFamilyMemberSlots = useMemo(() => {
    const plan = additionalDetails?.planDetails;
    if (plan?.coverageType === 'myself') return 0;
    const n = plan?.numberOfChildren;
    const parsed = typeof n === 'number' ? n : parseInt(String(n ?? 0), 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  }, [additionalDetails?.planDetails]);

  const isFamilyMemberLimitReached =
    familyMembers.length >= maxFamilyMemberSlots;

  const canOpenAddFamilyModal =
    canAddFamilyMembers && !isFamilyMemberLimitReached;

  const missingFamilyMembersToProceed = useMemo(() => {
    if (!canAddFamilyMembers) return 0;
    if (maxFamilyMemberSlots <= 0) return 0;
    return Math.max(0, maxFamilyMemberSlots - familyMembers.length);
  }, [canAddFamilyMembers, maxFamilyMemberSlots, familyMembers.length]);

  useEffect(() => {
    setAdditionalDetails((prev: MedicalQuotation) => ({
      ...prev,
      apiPolicyMembers: apiRows,
      policyMembers: allMembers,
      pricing: {
        ...prev.pricing,
        totalPremium: pricingFromApiRows.totalPremium,
        memberBreakdown: pricingFromApiRows.memberBreakdown,
      },
    }));
  }, [apiRows, allMembers, pricingFromApiRows, setAdditionalDetails]);

  // ---------------------------------------------------------------------------
  //  Fetch members from API & sync shared state
  // ---------------------------------------------------------------------------

  const fetchMembers = useCallback(
    async (showLoading = true) => {
      if (!policyId) return;
      try {
        if (showLoading) setIsLoading(true);

        const rows = await loadPolicyMembers(policyId);
        setApiRows(rows);
      } catch {
        openSnackBar('Failed to load policy members', false, true);
      } finally {
        if (showLoading) setIsLoading(false);
      }
    },
    [policyId, setIsLoading],
  );

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  // ---------------------------------------------------------------------------
  //  Modal handlers
  // ---------------------------------------------------------------------------

  const openAddMemberModal = useCallback(() => {
    setMemberModalFormKey(k => k + 1);
    setMemberModal({ open: true, mode: 'add', member: null, apiRow: null });
  }, []);

  const openEditMemberModal = useCallback(
    (member: PolicyMember) => {
      const apiRow = apiRowByMemberId.get(String(member.id)) ?? null;
      const apiAny: any = apiRow as any;
      const fallbackHeight =
        apiAny?.Height ??
        apiAny?.HEIGHT ??
        apiAny?.height ??
        apiAny?.Hieght ??
        '';
      const fallbackWeight =
        apiAny?.Weight ??
        apiAny?.WEIGHT ??
        apiAny?.weight ??
        apiAny?.Wieght ??
        '';

      const memberWithVitals: PolicyMember = {
        ...member,
        height:
          (member as any)?.height != null &&
          String((member as any).height) !== ''
            ? String((member as any).height)
            : fallbackHeight == null
              ? ''
              : String(fallbackHeight),
        weight:
          (member as any)?.weight != null &&
          String((member as any).weight) !== ''
            ? String((member as any).weight)
            : fallbackWeight == null
              ? ''
              : String(fallbackWeight),
      };

      setMemberModalFormKey(k => k + 1);
      setMemberModal({
        open: true,
        mode: 'edit',
        member: memberWithVitals,
        apiRow,
      });
    },
    [apiRowByMemberId],
  );

  const deleteMember = useCallback(
    async (member: PolicyMember) => {
      const row = apiRowByMemberId.get(String(member.id)) ?? null;

      if (!row) {
        openSnackBar('Cannot delete: member not found', false, true);
        return;
      }

      try {
        setIsLoading(true);
        const payload = {
          MemberID: row.MPD_MBR_ID,
          PolicyID: row.PolicyID,
        };
        await InvokeAPI(DataSourcesIds.DeleteMember, payload);
        await fetchMembers(false);
      } catch {
        openSnackBar('Failed to delete member', false, true);
      } finally {
        setIsLoading(false);
      }
    },
    [apiRowByMemberId, fetchMembers, setIsLoading],
  );

  const closeMemberModal = useCallback(() => {
    setMemberModal(prev => ({ ...prev, open: false }));
  }, []);

  // ---------------------------------------------------------------------------
  //  Add / Update member  →  API call  →  re-load members
  // ---------------------------------------------------------------------------

  const handleMemberModalSave = useCallback(
    async (payload: MemberModalSavePayload) => {
      if (!policyId) return;

      try {
        setIsLoading(true);

        if (payload.kind === 'add') {
          devLog(props.additionalDetails, 'Additional Details');
          const memberEffectiveDate = new Date(
            props?.additionalDetails?.insertMemberRes?.oMember?.EffectiveDate,
          );

          memberEffectiveDate.setDate(memberEffectiveDate.getDate() - 1);

          const effectiveDateResult = memberEffectiveDate.toISOString();

          const res: any = await insertPolicyMember({
            fullName: payload.member.fullName,
            nationalId: payload.member.nationalId,
            gender: payload.member.gender,
            dateOfBirth: payload.member.dateOfBirth,
            relation: payload.member.relation,
            maritalStatus: payload.member.maritalStatus,
            classId: payload.member.class,
            policyId,
            height: payload.member.height,
            weight: payload.member.weight,
            relatedMemberNo: primaryMemberNo,
            CreationDate:
              props?.additionalDetails?.insertMemberRes?.oMember?.CreationDate,
            ModificationDate:
              props?.additionalDetails?.insertMemberRes?.oMember
                ?.ModificationDate,

            EffectiveDate: effectiveDateResult,
            ExpiryDate:
              props?.additionalDetails?.insertMemberRes?.oMember?.ExpiryDate,
          });

          if (res?.Status?.StatusCode === 0) {
            const msg =
              res?.Status?.Reason || 'Something went wrong while adding member';
            openSnackBar(msg, false, true);
            return;
          }
        } else {
          const apiRow = memberModal.apiRow;
          if (!apiRow) {
            openSnackBar('Cannot update: member data not found', false, true);
            return;
          }

          await updatePolicyMember({
            fullName: payload.member.fullName,
            nationalId: payload.member.nationalId,
            gender: genderNameToId(payload.member.gender),
            dateOfBirth: payload.member.dateOfBirth,
            maritalStatus: maritalStatusNameToId(payload.member.maritalStatus),
            classId: payload.member.class,
            policyId,
            previousRow: apiRow,
            height: payload.member.height,
            weight: payload.member.weight,
          });

          if (payload.isPrimary) {
            setAdditionalDetails((prev: MedicalQuotation) => ({
              ...prev,
              personalDetails: {
                ...(prev.personalDetails ?? prev.personalInfo),
                fullName: payload.member.fullName,
                nationalId: payload.member.nationalId,
                gender: genderNameToId(payload.member.gender),
                genderLabel: payload.member.gender,
                dateOfBirth: payload.member.dateOfBirth,
                height: payload.member.height,
                weight: payload.member.weight,
              },
              planDetails: {
                ...prev.planDetails,
                maritalStatus: maritalStatusNameToId(
                  payload.member.maritalStatus,
                ),
                maritalStatusLabel: payload.member.maritalStatus,
                class: payload.member.class,
                classLabel: payload.member.class,
              },
            }));
          }
        }

        await fetchMembers(false);
      } catch (err) {
        devLog(err, 'Errrrrrrrrr.?');
        openSnackBar('Failed to save member', false, true);
      } finally {
        setIsLoading(false);
      }
    },
    [
      policyId,
      primaryMemberNo,
      memberModal.apiRow,
      fetchMembers,
      setIsLoading,
      setAdditionalDetails,
    ],
  );

  return {
    allMembers,
    primaryMember,
    familyMembers,
    canAddFamilyMembers,
    canOpenAddFamilyModal,
    isFamilyMemberLimitReached,
    maxFamilyMemberSlots,
    missingFamilyMembersToProceed,
    activeCardIndex,
    setActiveCardIndex,
    memberModal,
    memberModalFormKey,
    openAddMemberModal,
    openEditMemberModal,
    deleteMember,
    closeMemberModal,
    handleMemberModalSave,
  };
}
