import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
} from 'react-native';
import UserIcon from '@/assets/SVGs/UserIcon';
import PencilIcon from '@/assets/SVGs/PencilIcon';
import TrashIcon from '@/assets/SVGs/TrashIcon';
import { Colors } from '@/shared/theme/colors';
import { iconSize } from '@/shared/theme/globalStyles';
import { createStyles } from '@/features/medical-mednet/steps/policy-members/PolicyMembersStep.styles';
import { PolicyMember } from '@/features/medical-mednet/types';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { CustomColumnView, CustomRowView } from '@/shared/ui';
import useRTLDirection from '@/shared/hooks/useRTL';

interface MemberCardProps {
  member: PolicyMember;
  onEdit?: () => void;
  onDelete?: () => void;
  showEdit?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export default function MemberCard({
  member,
  onEdit,
  onDelete,
  showEdit = true,
  containerStyle,
}: MemberCardProps) {
  const styles = createStyles(Colors);

  const isRTL = useRTLDirection();

  const showDelete = !member.isPrimary && !!onDelete;
  const showEditControl = showEdit && !!onEdit;
  const detailRows = [
    { label: 'National ID', value: member.nationalId || '-' },
    { label: 'Gender', value: member.gender || '-' },
    { label: 'Age', value: member.age != null ? `${member.age} years` : '-' },
    { label: 'Marital Status', value: member.maritalStatus || '-' },
  ];

  return (
    <CustomColumnView style={[styles.memberCardOuter, containerStyle]}>
      <CustomColumnView style={styles.memberCard}>
        <CustomRowView style={styles.memberCardHeader}>
          <CustomRowView style={styles.memberIconContainer}>
            <UserIcon size={iconSize * 1.4} color={Colors.white} />
          </CustomRowView>

          {/* Takes the leftover width so a long name wraps instead of running
              underneath the edit / delete buttons. */}
          <CustomColumnView
            style={[
              styles.memberTitleWrap,
              isRTL ? { alignItems: 'flex-end' } : { alignItems: 'flex-start' },
            ]}
          >
            <Text
              style={styles.memberName}
              numberOfLines={2}
              ellipsizeMode="tail"
            >
              {member.fullName}
            </Text>
            {member.isPrimary && (
              <CustomRowView style={styles.selfTag}>
                <TranslatedText style={styles.selfTagText}>Self</TranslatedText>
              </CustomRowView>
            )}
          </CustomColumnView>

          {(showEditControl || showDelete) && (
            <CustomRowView style={styles.memberHeaderActions}>
              {showEditControl && (
                <TouchableOpacity
                  onPress={onEdit}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={styles.editButton}
                >
                  <PencilIcon size={iconSize} color={Colors.primary} />
                </TouchableOpacity>
              )}
              {showDelete && (
                <TouchableOpacity
                  onPress={onDelete}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  style={styles.deleteButton}
                >
                  <TrashIcon size={iconSize} color={Colors.danger} />
                </TouchableOpacity>
              )}
            </CustomRowView>
          )}

          {/* <CustomRowView style={styles.memberNameRow}>
            <CustomColumnView style={styles.memberTitleWrap}>
              <Text style={styles.memberName}>{member.fullName}</Text>
              {member.isPrimary && (
                <CustomRowView style={styles.selfTag}>
                  <TranslatedText style={styles.selfTagText}>
                    Self
                  </TranslatedText>
                </CustomRowView>
              )}
            </CustomColumnView>
            {(showEditControl || showDelete) && (
              <CustomRowView style={styles.memberHeaderActions}>
                {showEditControl && (
                  <TouchableOpacity
                    onPress={onEdit}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.editButton}
                  >
                    <PencilIcon size={iconSize} color={Colors.primary} />
                  </TouchableOpacity>
                )}
                {showDelete && (
                  <TouchableOpacity
                    onPress={onDelete}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.deleteButton}
                  >
                    <TrashIcon size={iconSize} color={Colors.danger} />
                  </TouchableOpacity>
                )}
              </CustomRowView>
            )}
          </CustomRowView> */}
        </CustomRowView>

        <CustomRowView style={styles.memberDetails}>
          {detailRows.map(detail => (
            <CustomColumnView key={detail.label} style={styles.detailItem}>
              <TranslatedText style={styles.memberDetailLabel}>
                {detail.label}
              </TranslatedText>
              <Text style={styles.memberDetailValue}>{detail.value}</Text>
            </CustomColumnView>
          ))}
        </CustomRowView>

        <CustomColumnView
          style={[styles.badgeRow, isRTL && { alignItems: 'flex-end' }]}
        >
          <TranslatedText style={styles.classLabel}>Class</TranslatedText>
          <View style={styles.classBadge}>
            <Text style={styles.classBadgeText}>{member.class}</Text>
          </View>
        </CustomColumnView>
      </CustomColumnView>
    </CustomColumnView>
  );
}
