import { ValidationProps } from '@/shared/forms/FormBuilder/FormBuilder.types';

// Password rules shown as a checklist under the field (per the design).
// The same rules are enforced as form validations.
export type PasswordRule = {
  label: string;
  test: (value: string) => boolean;
  // Form validation equivalent.
  validation: ValidationProps;
};

export const PASSWORD_RULES: PasswordRule[] = [
  {
    label: 'At least 8 characters',
    test: v => v.length >= 8,
    validation: { type: 'min', params: [8, 'At least 8 characters'] },
  },
  {
    label: 'One uppercase and one lowercase letter',
    test: v => /[A-Z]/.test(v) && /[a-z]/.test(v),
    validation: {
      type: 'matches',
      params: ['(?=.*[a-z])(?=.*[A-Z])', 'One uppercase and one lowercase letter'],
    },
  },
  {
    label: 'At least one number',
    test: v => /\d/.test(v),
    validation: { type: 'matches', params: ['(?=.*\\d)', 'At least one number'] },
  },
  {
    label: 'One special character (@#$)',
    test: v => /[^A-Za-z0-9]/.test(v),
    validation: {
      type: 'matches',
      params: ['(?=.*[^A-Za-z0-9])', 'One special character (@#$)'],
    },
  },
];

const STRENGTH_LABELS = ['Weak', 'Weak', 'Medium', 'Good', 'Strong'];

export const passwordStrength = (value: string) => {
  const score = PASSWORD_RULES.filter(r => r.test(value)).length;
  return { score, label: STRENGTH_LABELS[score] };
};
