import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { DynamicForm } from '@/shared/components/DynamicForm/DynamicForm';
import XIcon from '@/assets/SVGs/XIcon';
import ArrowIcon from '@/assets/SVGs/ArrowIcon';
import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';

export type PropsType = {
  isOpen: boolean;
  setIsOpen: any;
  formId: number | null;
  type?: 'survey' | 'voting';
  optionsList?: { id: number; name: string }[];
};

export default function SurveyModal(props: PropsType) {
  const [formName, setFormName] = useState<string>('');
  const [selectedFormId, setSelectedFormId] = useState<number | null>(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const effectiveFormId = selectedFormId || props.formId || 1;
  const isVotingList = props.type === 'voting' && !selectedFormId;

  const handleClose = () => {
    setFormName('');
    setSelectedFormId(null);
    props.setIsOpen(false);
  };

  const handleBack = () => {
    setSelectedFormId(null);
    setFormName('');
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={props.isOpen}
      onRequestClose={handleClose}>
      <View style={styles.modalContainer}>
        <View style={styles.headerRow}>
          {props.type === 'voting' && selectedFormId && (
            <TouchableOpacity onPress={handleBack}>
              <ArrowIcon size={16} color="#007aff" />
            </TouchableOpacity>
          )}
          <Text style={styles.modalTitle}>
            {isVotingList
              ? translateKey('Please select an option to vote:')
              : formName}
          </Text>
          <TouchableOpacity onPress={handleClose}>
            <XIcon size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {isVotingList ? (
            <View style={styles.voteList}>
              {props.optionsList?.map((opt, index) => (
                <TouchableOpacity
                  key={`${opt.id}-${index}`} // to prevent key duplication
                  style={styles.optionButton}
                  onPress={() => setSelectedFormId(opt.id)}>
                  <Text style={styles.optionText}>{opt.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <>
              <DynamicForm
                formId={effectiveFormId}
                onClose={handleClose}
                onFormLoaded={name => setFormName(name)}
                setIsFormSubmitting={setIsSubmitting}
              />
              {isSubmitting && (
                <ActivityIndicator size="large" style={{ marginTop: 40 }} />
              )}
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#222',
    flex: 1,
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: 20,
    flex: 1,
  },
  voteList: {
    paddingTop: 20,
  },
  optionButton: {
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    marginBottom: 12,
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
});
