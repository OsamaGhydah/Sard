// 6 real steps, shown as 3 on the progress bar:
//   1 Identity  ->  2 Verification (method + code)  ->  3 Password (+ result)
export enum RegisterStepsEnum {
  REGISTER = 1,
  SEND_CODE = 2,
  VERIFY_CODE = 3,
  PASSWORD = 4,
  FAIL = 5,
  SUCCESS = 6,
}

// Which of the 3 progress segments a step belongs to.
export const REGISTER_PROGRESS: Record<
  RegisterStepsEnum,
  { segment: number; label: string }
> = {
  [RegisterStepsEnum.REGISTER]: { segment: 1, label: 'Identity details' },
  [RegisterStepsEnum.SEND_CODE]: { segment: 2, label: 'Verification' },
  [RegisterStepsEnum.VERIFY_CODE]: { segment: 2, label: 'Verification' },
  [RegisterStepsEnum.PASSWORD]: { segment: 3, label: 'Password' },
  [RegisterStepsEnum.FAIL]: { segment: 3, label: 'Password' },
  [RegisterStepsEnum.SUCCESS]: { segment: 3, label: 'Password' },
};

export const REGISTER_SEGMENTS = 3;
