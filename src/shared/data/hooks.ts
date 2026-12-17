import { useMemo } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppSelector } from '@/shared/store/store';
import type { RootStackParams } from '@/shared/navigation/types';
import { catalog } from './catalog';
import type { Book, Progress } from './types';

export const useRootNav = () => useNavigation<NativeStackNavigationProp<RootStackParams>>();

export const useLibrary = () => useAppSelector(s => s.library.library);

/** Books started but not finished, most recent first. */
export const useInProgress = (): { book: Book; progress: Progress }[] => {
  const { progress } = useLibrary();
  return useMemo(
    () =>
      Object.entries(progress)
        .filter(([, p]) => p.percent > 0 && p.percent < 100)
        .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))
        .map(([id, p]) => ({ book: catalog.get(id)!, progress: p }))
        .filter(x => x.book),
    [progress],
  );
};

export const useIsFavorite = (bookId: string) =>
  useAppSelector(s => s.library.library.favorites.includes(bookId));
