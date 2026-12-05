import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

const useColors = () => {
  const Colors: any = useSelector(
    (state: SystemReducerStatesType) => state.Colors.Colors
  );

  return Colors;
};

export default useColors;