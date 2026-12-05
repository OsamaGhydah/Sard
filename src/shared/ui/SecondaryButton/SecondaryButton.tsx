import React from "react";
import { View, StyleProp, ViewStyle, TextStyle } from "react-native";
import styles from "@/shared/ui/SecondaryButton/SecondaryButton.styles";
import { TranslatedText } from "@/shared/i18n/TranslatedText/TranslatedText";
import { TouchableOpacity } from "react-native-gesture-handler";

export type PropsType={
    width?:number,
    height?:number,
    text:string,
    IconComponent?:any,
    onPress:any,
    btnContainerStyle?:StyleProp<ViewStyle>,
    textStyle?:StyleProp<TextStyle>
  };

const SecondaryButton= (props:PropsType) => {

  return ( 
    <TouchableOpacity onPress={props.onPress}>
      <View style={[styles.button,props.btnContainerStyle]}>
        {props.IconComponent ? (  
          props.IconComponent
        ) : (
          <TranslatedText style={[styles.buttonText,props.textStyle]}>{props.text}</TranslatedText>
        )}
      </View>
    </TouchableOpacity>
  );
};
export default SecondaryButton;
