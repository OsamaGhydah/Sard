import { useMemo } from 'react';
import {
  UsePolicyDetailsArgs,
  UsePolicyDetailsReturn,
} from '@/features/policies/components/PolicyDetails/PolicyDetails.types';

export const usePolicyDetails = ({
  detailsObj,
  fields,
}: UsePolicyDetailsArgs): UsePolicyDetailsReturn => {
  const getValueFromPath = (obj: any, path: string) => {
    try {
      const keys = path.replace(/\[(\w+)\]/g, '.$1').split('.');
      let value = obj;

      for (let key of keys) {
        if (!value) return null;

        // Auto-parse if the key is additionalDetails (or any JSON string field)
        if (key === 'additionalDetails' && typeof value[key] === 'string') {
          value[key] = JSON.parse(value[key]);
        }

        value = value[key];
      }

      return value ?? null;
    } catch {
      return null;
    }
  };

  const resolveTemplate = (obj: any, template: string) => {
    return template.replace(/\$\{([^}]+)\}/g, (_, path) => {
      let value = getValueFromPath(obj, path.trim());
      if (value instanceof Date) {
        value = value.toLocaleDateString('en-GB');
      }
      return value != null ? value : '-';
    });
  };

  const detailsList = useMemo(() => {
    return fields?.map((field: any) => {
      let value: any;

      if (field.template) {
        value = resolveTemplate(detailsObj, field.template);
      } else {
        value = getValueFromPath(detailsObj, field.path!);
        if (field.type === 'date' && value) {
          value = new Date(value).toLocaleDateString('en-GB');
        }
        if (field.suffix && value != null) {
          value = `${value} ${field.suffix}`;
        }
      }

      return { title: field.label, desc: value ?? '-' };
    });
  }, [detailsObj, fields]);

  return { detailsList };
};
