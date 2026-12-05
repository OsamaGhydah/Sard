import React, { useRef, useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
import { createStyles } from '@/shared/forms/components/DataTable/DataTable.styles';
import {
  heightPercentage,
  widthPercentage,
} from '@/shared/utils/dimensions';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import {
  CustomColumnView,
  CustomFlatList,
  CustomRowView,
  CustomText,
  PrimaryButton,
} from '@/shared/ui';
import { RootState as SystemReducerStatesType } from '@/shared/store/root';
import { useDispatch, useSelector } from 'react-redux';
import { SequenceActionsDelete } from '@/shared/forms/store/FormBuilderActions';
import { actionHandlers } from '@/shared/forms/FormBuilder/FormFieldHelpers';
import { DataTablePropsType } from '@/shared/forms/components/DataTable/DataTable.types';
import useColors from '@/shared/hooks/useColors';
import { devLog } from '@/shared/utils/logger';

const DataTable = ({
  colsTableData,
  rowTableData,
  fieldState,
  formKey,
  refComponentId,
  Attributes,
}: DataTablePropsType) => {
  const [cols, setCols] = useState<any[]>(colsTableData?.cols || []);

  useEffect(() => {
    setCols(colsTableData?.cols || []);
  }, [colsTableData?.cols]);

  const [currentIndex, setCurrentIndex] = useState(1);
  const flatListRef = useRef(null);
  const dispatch = useDispatch();

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(offsetX / widthPercentage(80)) + 1;
    setCurrentIndex(index);
  };

  const UserPropertiesId: any = useSelector(
    (state: SystemReducerStatesType) => state.UserAccount.userPropertiesId,
  );

  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  function renderRow(item: any) {
    return (
      <View style={styles.mainContainer}>
        {cols.map((e: any) => {
          if (!e.hidden) {
            return (
              <CustomRowView style={styles.row} id={e.field} key={e.field}>
                <CustomRowView style={styles.itmeContainer}>
                  <CustomColumnView style={styles.textEndView}>
                    <TranslatedText style={styles.textStart}>
                      {e.header}
                    </TranslatedText>
                  </CustomColumnView>

                  <CustomColumnView style={styles.textStartView}>
                    <CustomText style={styles.textEnd}>
                      {item?.[e.field]}
                    </CustomText>
                  </CustomColumnView>
                </CustomRowView>
              </CustomRowView>
            );
          }
          return null;
        })}

        <CustomRowView style={styles.buttonContainer}>
          {!fieldState?.field?.extraInformation?.HideDeleteBtn && (
            <PrimaryButton
              style={styles.button}
              name={fieldState?.field?.deleteLabel}
              onPress={() => {
                let payload = {
                  dataKey: item?.[fieldState?.field?.extraInformation?.dataKey],
                  stepFormValues: [],
                  sequenceId:
                    fieldState?.field?.extraInformation?.deleteSequenceId,
                  userPropertiesId: UserPropertiesId * 1,
                };
                let payloadAction = {
                  formKey: formKey,
                  refComponentId: refComponentId,
                  payload: payload,
                };
                dispatch(SequenceActionsDelete(payloadAction));
              }}
            />
          )}
          {!fieldState?.field?.extraInformation?.HideEditBtn && (
            <PrimaryButton
              style={styles.button}
              name={fieldState?.field?.editLabel}
              onPress={() => {
                onPressEdit(
                  fieldState?.field?.extraInformation?.editComponentId,
                  fieldState?.field?.extraInformation?.editSequenceId,
                  fieldState?.field?.extraInformation?.loadSequenceId,
                  item?.[fieldState?.field?.extraInformation?.dataKey],
                  fieldState?.field?.extraInformation?.isViewButton,
                );
              }}
            />
          )}
        </CustomRowView>
      </View>
    );
  }

  function onPressEdit(
    targetComponentId: any,
    integrationId: any,
    loadSequenceId: number,
    dataKey: number,
    isViewButton: boolean,
  ) {
    const handler = actionHandlers[isViewButton ? 7 : 2];
    if (handler) {
      Attributes.updateExtraInformationState(
        'controlName',
        fieldState?.field?.controlName,
      );
      handler({
        targetComponentId: targetComponentId,
        integrationId: integrationId,
        Attributes: Attributes,
        userPropertiesId: UserPropertiesId,
        isUpdat: true,
        loadSequenceId: loadSequenceId,
        dataKey: dataKey,
        attachmentId: dataKey,
      });
    } else {
      devLog(`No handler found for action: ${2}`);
    }
  }
  return (
    <View style={styles.card}>
      <CustomRowView style={styles.row}>
        <View style={styles.nameContainer}>
          <TranslatedText
            style={{
              fontSize: heightPercentage(1.3) + widthPercentage(1.3),
              color: Colors.primary,
            }}
          >
            Table {fieldState?.field?.extraInformation?.editComponentId}
          </TranslatedText>
        </View>
      </CustomRowView>

      <View>
        {rowTableData?.length > 0 ? (
          <>
            <CustomFlatList
              ref={flatListRef}
              horizontal
              data={rowTableData}
              renderItem={({ item }) => renderRow(item)}
              keyExtractor={(item: any) => item.id?.toString()}
              showsHorizontalScrollIndicator={false}
              snapToInterval={widthPercentage(80)}
              decelerationRate="fast"
              snapToAlignment="start"
              style={{
                width: widthPercentage(80),
                minHeight: heightPercentage(20),
              }}
              onScroll={onScroll}
              scrollEventThrottle={16}
              extraData={{ rowTableData, cols }}
            />

            <View style={styles.paginationContainer}>
              <Text style={styles.paginationText}>
                {currentIndex}/{rowTableData?.length || 0}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.noDataContainer}>
            <TranslatedText>
              no data found on Table{' '}
              {fieldState?.field?.extraInformation?.editComponentId}
            </TranslatedText>
          </View>
        )}
      </View>
    </View>
  );
};

export default DataTable;
