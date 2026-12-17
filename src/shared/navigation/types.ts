import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParams = {
  Login: undefined;
  Register: undefined;
};

export type TabParams = {
  Home: undefined;
  Explore: { categoryId?: string; query?: string } | undefined;
  Library: undefined;
  Favorites: undefined;
  Profile: undefined;
};

export type RootStackParams = {
  Tabs: NavigatorScreenParams<TabParams>;
  BookDetails: { bookId: string };
  Reader: { bookId: string };
  Player: { bookId: string };
  PurchaseHistory: undefined;
};
