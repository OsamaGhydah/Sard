import React from 'react';
import { FlatList, View } from 'react-native';
import { BRANCHES_DATA } from '@/features/branches/components/FicBranches/Branches.data';
import BrancheCard from '@/features/branches/components/FicBranches/BranchCard';
import { mainpadding } from '@/shared/theme/globalStyles';
import { createStyles } from '@/features/branches/components/FicBranches/FicBranches.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import useColors from '@/shared/hooks/useColors';

export default function FicBranches() {
  const colors = useColors();
  const styles = createStyles(colors);
  return (
    <FlatList
      data={BRANCHES_DATA}
      keyExtractor={item => item.id}
      contentContainerStyle={{ padding: mainpadding }}
      ListHeaderComponent={() => (
        <View style={styles.headerWrap}>
          <TranslatedText style={styles.headerTitle}>
            Our Branches
          </TranslatedText>
        </View>
      )}
      ItemSeparatorComponent={() => <View style={{ height: mainpadding }} />}
      renderItem={({ item }) => <BrancheCard data={item} />}
    />
  );
}
