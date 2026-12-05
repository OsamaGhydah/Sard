// Motor claim API. MOCKED on MOTOR_CLAIM_TEST_DATA until the claims service exists.
// A submitted claim is added to the shared claims list ("My claims").
import { MOTOR_CLAIM_TEST_DATA as T } from '@/testData';
import { addClaim, Claim, nextClaimNo } from '@/features/claims';
import { MotorClaimData, MotorPolicy } from '../types';

const delay = (ms: number) => new Promise<void>(r => setTimeout(() => r(), ms));
const pad = (n: number) => String(n).padStart(2, '0');

export const listMotorPolicies = async (): Promise<MotorPolicy[]> => T.policies;

// Current place from the phone location (mock: fixed place).
export const getCurrentPlace = async () => {
  await delay(T.gpsDelayMs);
  return T.gpsPlace;
};

export const submitMotorClaim = async (data: MotorClaimData, policy: MotorPolicy): Promise<Claim> => {
  await delay(T.submitDelayMs);
  const now = new Date();
  const decision = new Date();
  decision.setDate(decision.getDate() + T.decisionDays);
  const files = [
    ...(data.policeReportFile ? [data.policeReportFile] : []),
    ...data.damagePhotos,
  ];
  return addClaim({
    claimNo: nextClaimNo(),
    kind: 'motor',
    coverId: data.cover ?? 'motor_tpl',
    status: 'review',
    travellerName: '',
    vehicle: `${policy.vehicle} · ${policy.plateNumber}`,
    place: data.place,
    policyNo: policy.policyNumber,
    incidentDate: data.date,
    country: '',
    amount: 0, // assessed by the expert later
    reference: data.policeReport || undefined,
    attachments: files.map(f => ({ name: f.name })),
    submittedAt: `${pad(now.getDate())}/${pad(now.getMonth() + 1)} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
    decisionExpected: `${pad(decision.getDate())}/${pad(decision.getMonth() + 1)}/${decision.getFullYear()}`,
    payoutTo: T.payoutTo,
  });
};
