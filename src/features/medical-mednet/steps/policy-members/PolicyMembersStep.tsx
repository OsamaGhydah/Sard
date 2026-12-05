import React, { useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { CustomRowView, PrimaryButton } from '@/shared/ui';
import { iconSize, mainpadding } from '@/shared/theme/globalStyles';
import PlusIcon from '@/assets/SVGs/PlusIcon';
import UserPlusIcon from '@/assets/SVGs/UserPlusIcon';
import MemberCard from '@/features/medical-mednet/steps/policy-members/components/MemberCard/MemberCard';
import AddMemberModal from '@/features/medical-mednet/steps/policy-members/components/AddMemberModal/AddMemberModal';
import { usePolicyMembersStep } from '@/features/medical-mednet/steps/policy-members/usePolicyMembersStep';
import { createStyles } from '@/features/medical-mednet/steps/policy-members/PolicyMembersStep.styles';
import { Colors } from '@/shared/theme/colors';
import { PolicyMembersStepProps } from '@/features/medical-mednet/steps/policy-members/PolicyMembersStep.types';
import { PolicyMember } from '@/features/medical-mednet/types';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { sharedStyles } from '@/features/medical-mednet/shared.styles';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_WIDTH = SCREEN_WIDTH - mainpadding * 2;

export default function PolicyMembersStep(props: PolicyMembersStepProps) {
  const { setStepDesciption, continueFunc, backFunc } = props;
  const {
    allMembers,
    familyMembers,
    canAddFamilyMembers,
    canOpenAddFamilyModal,
    isFamilyMemberLimitReached,
    maxFamilyMemberSlots,
    missingFamilyMembersToProceed,
    activeCardIndex,
    setActiveCardIndex,
    memberModal,
    memberModalFormKey,
    openAddMemberModal,
    openEditMemberModal,
    deleteMember,
    closeMemberModal,
    handleMemberModalSave,
  } = usePolicyMembersStep({ props });

  const styles: any = createStyles(Colors);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    setStepDesciption?.('You can now review and add members to your policy.');
  }, [setStepDesciption]);

  useEffect(() => {
    if (allMembers.length === 0) return;
    const maxIndex = allMembers.length - 1;
    if (activeCardIndex > maxIndex) {
      const clamped = maxIndex;
      setActiveCardIndex(clamped);
      flatListRef.current?.scrollToIndex({ index: clamped, animated: true });
    }
  }, [allMembers.length, activeCardIndex, setActiveCardIndex]);

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const index = Math.round(e.nativeEvent.contentOffset.x / CARD_WIDTH);
      setActiveCardIndex(index);
    },
    [setActiveCardIndex],
  );

  const renderMemberCard = useCallback(
    ({ item }: { item: PolicyMember }) => (
      <View style={{ width: CARD_WIDTH }}>
        <MemberCard
          member={item}
          showEdit
          onEdit={() => openEditMemberModal(item)}
          onDelete={item.isPrimary ? undefined : () => deleteMember(item)}
          containerStyle={styles.carouselCard}
        />
      </View>
    ),
    [openEditMemberModal, deleteMember, styles.carouselCard],
  );

  const keyExtractor = useCallback((item: PolicyMember) => item.id, []);

  const expectedFamilyMembersCount = canAddFamilyMembers
    ? maxFamilyMemberSlots
    : 0;

  const exceededFamilyMembersToProceed = Math.max(
    0,
    familyMembers.length - expectedFamilyMembersCount,
  );

  const shouldBlockContinue =
    missingFamilyMembersToProceed > 0 || exceededFamilyMembersToProceed > 0;

  const handleContinue = useCallback(() => {
    // if (exceededFamilyMembersToProceed > 0) {
    //   openSnackBar(
    //     'You exceed the expected number remove members or edit the number of child to contiue',
    //     false,
    //     true,
    //   );
    //   return;
    // }
    // if (shouldBlockContinue) {
    //   openSnackBar(
    //     `Please add ${missingFamilyMembersToProceed} more family member${
    //       missingFamilyMembersToProceed > 1 ? 's' : ''
    //     } to continue.`,
    //     false,
    //     true,
    //   );
    //   return;
    // }
    continueFunc();
  }, [
    exceededFamilyMembersToProceed,
    shouldBlockContinue,
    missingFamilyMembersToProceed,
    continueFunc,
  ]);

  const showEmptyStateCard = canAddFamilyMembers && familyMembers.length === 0;
  const showTopAddButton = canAddFamilyMembers && !showEmptyStateCard;

  return (
    <View style={[styles.container , sharedStyles.mainBottomPadding]}>
      <AddMemberModal
        visible={memberModal.open}
        mode={memberModal.mode}
        memberToEdit={memberModal.member}
        formInstanceKey={memberModalFormKey}
        additionalDetails={props.additionalDetails}
        onClose={closeMemberModal}
        onSave={handleMemberModalSave}
      />

      <View style={styles.content}>
        {showTopAddButton && (
          <>
            <TouchableOpacity
              style={[
                styles.addMemberButtonBar,
                !canOpenAddFamilyModal && styles.addMemberButtonBarDisabled,
              ]}
              disabled={!canOpenAddFamilyModal}
              onPress={openAddMemberModal}
              activeOpacity={0.8}
            >
              <PlusIcon size={iconSize} color={Colors.white} />
              <TranslatedText style={styles.addMemberButtonBarText}>
                Add Family Member
              </TranslatedText>
            </TouchableOpacity>

            {isFamilyMemberLimitReached && (
              <CustomRowView
                style={{
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TranslatedText style={styles.limitReachedHint}>
                  Maximum family members reached
                </TranslatedText>
                <Text style={styles.limitReachedHint}>
                  ({maxFamilyMemberSlots}).
                </Text>
              </CustomRowView>
            )}
          </>
        )}

        {allMembers.length > 0 && (
          <View>
            <FlatList
              ref={flatListRef}
              data={allMembers}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={handleScrollEnd}
              renderItem={renderMemberCard}
              keyExtractor={keyExtractor}
              getItemLayout={(_, index) => ({
                length: CARD_WIDTH,
                offset: CARD_WIDTH * index,
                index,
              })}
            />

            {allMembers.length > 1 && (
              <View style={styles.carouselDotsRow}>
                {allMembers.map((_, i) => (
                  <View
                    key={`dot-${i}`}
                    style={[
                      styles.carouselDot,
                      activeCardIndex === i && styles.carouselDotActive,
                    ]}
                  />
                ))}
              </View>
            )}
          </View>
        )}

        {showEmptyStateCard && (
          <View style={[styles.addMemberCardOuter, styles.emptyStateCard]}>
            <View style={styles.addMemberCard}>
              <View style={styles.addMemberIconWrap}>
                <UserPlusIcon size={iconSize * 1.7} color={Colors.primary} />
              </View>

              <TranslatedText style={styles.emptyStateText}>
                No family members added yet
              </TranslatedText>

              <TouchableOpacity
                style={[
                  styles.addMemberButton,
                  !canOpenAddFamilyModal && styles.addMemberButtonDisabled,
                ]}
                disabled={!canOpenAddFamilyModal}
                onPress={openAddMemberModal}
                activeOpacity={0.8}
              >
                <PlusIcon size={iconSize} color={Colors.white} />
                <TranslatedText style={styles.addMemberButtonText}>
                  Add Family Member
                </TranslatedText>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      <View style={styles.footerButtonsWrap}>
        <PrimaryButton
          name="Continue"
          style={[
            sharedStyles.primaryNextBtn,
            // shouldBlockContinue && styles.continueButtonBlocked,
          ]}
          onPress={handleContinue}
        />
        <PrimaryButton
          name="Back"
          textStyle={sharedStyles.secondaryTxtStyle}
          style={sharedStyles.secondaryBtn}
          onPress={backFunc}
        />
      </View>
    </View>
  );
}
