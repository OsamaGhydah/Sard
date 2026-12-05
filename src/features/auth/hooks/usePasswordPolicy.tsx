// =============================================
import { useEffect, useMemo, useState } from 'react';
import { PasswordPolicy } from '@/shared/api/apiInvokerController';

export type UsePasswordPolicyReturn = {
  validations: any[];
  loading: boolean;
  error: string | null;
};

export function usePasswordPolicy(): UsePasswordPolicyReturn {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [policy, setPolicy] = useState<any | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const p: any = await PasswordPolicy();
        if (mounted) setPolicy(p);
      } catch (e: any) {
        if (mounted) setError(e?.message || 'Failed to load password policy');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const validations = useMemo(() => {
    if (!policy) return [];
    const rules: any[] = [];
    if (policy?.minLength > 0) {
      rules.push({
        type: 'min',
        params: [Number(policy.minLength) || 6, 'Invalid Password'],
      });
    }
    if (policy?.minSpecialCharacters > 0) {
      rules.push({
        type: 'matches',
        params: ['(?=.*[!@#$%^&*])', 'Invalid Password'],
      });
    }
    if (policy?.minLowerCaseLetters > 0) {
      rules.push({
        type: 'matches',
        params: ['^(?=.*[a-z])', 'Invalid Password'],
      });
    }
    if (policy?.minUpperCaseLetters > 0) {
      rules.push({
        type: 'matches',
        params: ['^(?=.*[A-Z])', 'Invalid Password'],
      });
    }
    return rules;
  }, [policy]);

  return { validations, loading, error };
}
