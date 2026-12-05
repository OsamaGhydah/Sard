import { View, TouchableOpacity } from 'react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { heightPercentage, widthPercentage } from '@/shared/utils/dimensions';
import DatePicker from 'react-native-date-picker';
import CalendarDaysIcon from '@/assets/SVGs/CalendarDaysIcon';
import XIcon from '@/assets/SVGs/XIcon';
import CustomText from '@/shared/ui/CustomText/CustomText';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import { CustomColumnView } from '@/shared/ui';
import useColors from '@/shared/hooks/useColors';
import { createStyles } from '@/shared/ui/DateTextInput/DateTextInput.styles';
import { formatDateTimeProps } from '@/shared/ui/DateTextInput/DateTextInput.types';
import { mainpadding } from '@/shared/theme/globalStyles';
import { devLog } from '@/shared/utils/logger';

const pad2 = (n: number) => (n < 10 ? '0' + n : String(n));

// ✅ Converts Date to ISO format YYYY-MM-DDTHH:mm:ss
const formatDateTime = (date: Date): string => {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
};

const parseDisplayDateTime = (value: string | null): Date => {
  if (!value || typeof value !== 'string') return new Date();

  if (value.includes('T')) {
    const d = new Date(value);
    return isNaN(d.getTime()) ? new Date() : d;
  }

  // Dash-separated. ISO (YYYY-MM-DD) must be checked first: values persisted by
  // `toDateOnly` come back in that shape, and reading them as DD-MM-YYYY turns a
  // date like 1996-07-30 into 17/12/1935.
  if (value.includes('-')) {
    try {
      const iso = value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));

      // Legacy display format: 1-1-2025 or 01-01-2025
      const [day, month, year] = value.split('-').map(Number);
      return new Date(year, month - 1, day);
    } catch {
      return new Date();
    }
  }

  if (value.includes('/')) {
    try {
      const [datePart, timePart, meridiem] = value.split(' ');

      // Date-only "DD/MM/YYYY" (e.g. OCR output). No time part to parse.
      if (!timePart) {
        const [day, month, year] = datePart.split('/').map(Number);
        return new Date(year, month - 1, day);
      }

      // Format: 6/26/2025 12:00:00 AM (MM/DD/YYYY with time)
      const [month, day, year] = datePart.split('/').map(Number);
      let [hours, minutes, seconds] = timePart.split(':').map(Number);

      if (meridiem === 'PM' && hours < 12) hours += 12;
      if (meridiem === 'AM' && hours === 12) hours = 0;

      return new Date(year, month - 1, day, hours, minutes, seconds);
    } catch (e) {
      devLog('Invalid date string:', value);
      return new Date();
    }
  }

  // fallback
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
};

const DateTextInput = (props: formatDateTimeProps) => {
  const [open, setOpen] = useState(false);
  const [showIcon, setShowIcon] = useState(true);
  const [date, setDate] = useState<string>('');

  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  useEffect(() => {
    if (!props.formValues) {
      setDate('');
      setShowIcon(true);
      return;
    }

    const dateObj = parseDisplayDateTime(props.formValues);

    if (props.mode === 'time') {
      setDate(dateObj.toTimeString().split(' ')[0]); // HH:mm:ss
    } else {
      const month = dateObj.getMonth() + 1;
      const day = dateObj.getDate();
      const year = dateObj.getFullYear();
      setDate(`${pad2(day)}/${pad2(month)}/${year}`);
    }

    setShowIcon(false);
  }, [props.formValues]);

  const maxDate = props.maximumDate ? new Date(props.maximumDate) : undefined;
  const minDate = props.minimumDate ? new Date(props.minimumDate) : undefined;
  const getSafeDate = () => {
    let date = parseDisplayDateTime(props.formValues);

    if (!date) return maxDate ?? new Date(); // fallback

    if (maxDate && date > maxDate) return maxDate;
    if (minDate && date < minDate) return minDate;

    return date;
  };
  return (
    <>
      {showIcon ? (
        <TouchableOpacity
          disabled={props.disabled}
          onPress={() => setOpen(true)}
        >
          <CustomRowView
            style={[
              props.disabled ? styles.disabledInput : styles.buttnContainer,
              props.buttnContainerStyles,
            ]}
          >
            <CustomRowView style={styles.dateContainer}>
              <CustomText
                style={[styles.textDate, { color: props.placeholderTextColor }]}
              >
                {props.formValues ? date : props.placeHolder}
              </CustomText>
            </CustomRowView>
            <View style={{ width: '8%' }}>
              <CustomColumnView
                isRTL={false}
                style={
                  props.disabled
                    ? styles.disabledIconContanier
                    : styles.IconContanier
                }
              >
                {props.icon ? (
                  <props.icon
                    size={
                      props.iconSize
                        ? props.iconSize
                        : widthPercentage(1.2) + heightPercentage(1.2)
                    }
                    color={props.iconColor || Colors.orange}
                  />
                ) : (
                  <CalendarDaysIcon
                    color={props.iconColor || Colors.orange}
                    size={
                      props.iconSize
                        ? props.iconSize
                        : widthPercentage(1.5) + heightPercentage(1.5)
                    }
                  />
                )}
              </CustomColumnView>
            </View>
          </CustomRowView>
        </TouchableOpacity>
      ) : (
        <CustomRowView
          style={[
            props.disabled ? styles.disabledInput : styles.buttnContainer,
            // props.buttnContainerStyles,
            { paddingHorizontal: mainpadding },
          ]}
        >
          <CustomRowView style={styles.dateContainer}>
            <CustomText style={[styles.textDate, { color: props.textColor }]}>
              {props.formValues ? date : props.inputName}
            </CustomText>
          </CustomRowView>
          <TouchableOpacity
            onPress={() => {
              setDate('');
              setShowIcon(true);
              props.onConfirm('');
            }}
            disabled={props.disabled}
            style={{ width: '6%' }}
          >
            {props.disabled ? (
              props.icon ? (
                <props.icon
                  size={
                    props.iconSize
                      ? props.iconSize
                      : widthPercentage(1.2) + heightPercentage(1.2)
                  }
                  color={props.iconColor || Colors.orange}
                />
              ) : // <CalendarDaysIcon
              //   color={props.iconColor || Colors.orange}
              //   size={
              //     props.iconSize
              //       ? props.iconSize
              //       : widthPercentage(1.5) + heightPercentage(1.5)
              //   }
              // />
              null
            ) : null}
            {!props.disabled && (
              <CustomColumnView
                isRTL={true}
                style={
                  props.disabled
                    ? styles.disabledIconContanier
                    : styles.IconXContanier
                }
              >
                <XIcon
                  size={
                    props.iconSize
                      ? props.iconSize
                      : widthPercentage(1.2) + heightPercentage(1.2)
                  }
                  color={props.iconColor || Colors.orange}
                />
              </CustomColumnView>
            )}
          </TouchableOpacity>
        </CustomRowView>
      )}

      <DatePicker
        modal
        open={open}
        date={getSafeDate()}
        onConfirm={(selectedDate: Date) => {
          const formattedISO = formatDateTime(selectedDate);
          props.onConfirm(formattedISO);
          setOpen(false);
          setShowIcon(false);
        }}
        onCancel={() => setOpen(false)}
        mode={props.mode ?? 'date'}
        dividerColor={props.textColor}
        maximumDate={maxDate}
        minimumDate={minDate}
      />
    </>
  );
};

export default DateTextInput;
