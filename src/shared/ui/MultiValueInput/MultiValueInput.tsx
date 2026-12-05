import { CustomRowView, CustomText, CustomTextInput, PrimaryButton } from '@/shared/ui';
import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { createStyles } from '@/shared/ui/MultiValueInput/MultiValueInput.styles';
import useColors from '@/shared/hooks/useColors';
import useRTLDirection from '@/shared/hooks/useRTL';


type Props = {
  onSelect: any,
  buttnContainerStyles?: any,
  disabled?: any,
  textColor?: string
  placeholder?: string
  defaultValue?:any
}


const MultiValueInput = (props: Props) => {
  const [text, setText] = useState<any>(''); // Input text value
  const [items, setItems] = useState<any>([]); // List of added values

  // Add new value to list
  const addItem = () => {
    if (text.trim() !== '') {
      setItems([...items, text.trim()]); // Add new value to array
      props.onSelect([...items, text.trim()]);
      setText(''); // Clear input
    }
  };


   useMemo(() => {
      if (props.defaultValue) {
        setItems(props.defaultValue);
      }else{
        setItems([]);
      }
    }, [props.defaultValue]);


  // Remove item from list
  const removeItem = (index: any) => {
    setItems(items.filter((_: any, i: any) => i !== index));
    props.onSelect(items.filter((_: any, i: any) => i !== index));

  };


  const Colors = useColors();

  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const layoutDirection = useRTLDirection();

  return (
    <View style={styles.container}>
      {/* Input & Add Button */}
      <CustomRowView style={styles.inputContainer}>
        <CustomTextInput
          inputContainerStyle={[styles.input, layoutDirection ? styles.containerRight : styles.containerLeft]}
          placeholder={props.placeholder ?? 'Enter value...'}
          value={text}
          onChangeText={setText}
        />
        <PrimaryButton
          name={'Add'}
          onPress={addItem}
          style={[styles.btn, !layoutDirection ? styles.containerRight : styles.containerLeft]}
        />
      </CustomRowView>

      {/* List of added values */}
      <FlatList
        data={items}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => (
          <CustomRowView style={styles.listItem}>
            <CustomText style={styles.itemText}>{item}</CustomText>
            <TouchableOpacity onPress={() => removeItem(index)} style={styles.removeButton}>
              <Text style={styles.removeButtonText}>❌</Text>
            </TouchableOpacity>
          </CustomRowView>
        )}
      />
    </View>
  );
};


export default MultiValueInput;
