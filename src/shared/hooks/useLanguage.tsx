import { useSelector } from 'react-redux';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';

const useSelectedLanguage = () => {
  const SelectedLanguage: any = useSelector(
    (state: SystemReducerStatesType) => state.Language.SelectedLanguage,
  );


  return SelectedLanguage;
};

export default useSelectedLanguage