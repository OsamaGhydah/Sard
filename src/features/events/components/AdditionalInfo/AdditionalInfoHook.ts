// useAdditionalInfo.ts
import {useEffect, useState} from 'react';
import {getEventAdditionalInfo} from '@/shared/api/apiInvokerController';
import { devLog } from '@/shared/utils/logger';

export const useAdditionalInfo = (dataType?: any) => {
  const [details, setDetails] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    const fetchAdditionalInfo = async () => {
      setIsLoading(true);
      setError(null);
      try {
        if (dataType) {
          const info: any = await getEventAdditionalInfo({
            eventOccurrenceId: 1,
            eventOccurrenceAdditionalInfoTypes: dataType,
          });
          setDetails(info);
        } else {
          const info: any = await getEventAdditionalInfo(2);
          setDetails(info);
        }
      } catch (err) {
        devLog('Error fetching additional info:', err);
        setError(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdditionalInfo();
  }, [dataType]);

  return {details, isLoading, error};
};
