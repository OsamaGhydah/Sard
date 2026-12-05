import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

const useRTLDirection = (isRTL?: boolean) => {
  const isRTLStore: boolean = useSelector(
    (state: SystemReducerStatesType) => state.Language.isRTL
  );

  return isRTL ?? isRTLStore;
};

export default useRTLDirection;