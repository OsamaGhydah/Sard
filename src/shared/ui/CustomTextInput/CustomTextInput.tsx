import React, { forwardRef, useMemo } from "react";
import { TextInput } from "react-native";
import CustomRowView from "@/shared/ui/CustomRowView/CustomRowView";
import useRTLDirection from "@/shared/hooks/useRTL";
import useColors from "@/shared/hooks/useColors";
import { createStyles } from "@/shared/ui/CustomTextInput/CustomTextInput.styles";
import { CustomTextInputProps } from "@/shared/ui/CustomTextInput/CustomTextInput.types";



const CustomTextInput = forwardRef<TextInput, CustomTextInputProps>(
  ({ inputContainerStyle, children, isRTL, style, ...props }, ref) => {


    const isRTLStore: any = useRTLDirection();
    const layoutDirection = isRTL ?? isRTLStore;



    const Colors = useColors()

    const styles = useMemo(() => createStyles(Colors), [Colors]);

    return (
      <CustomRowView style={[styles.inputContainer, inputContainerStyle]}>
        <TextInput
          ref={ref}
          style={[styles.input, layoutDirection && styles.rtlText, style]}
          textAlign={layoutDirection ? "right" : "left"}
          {...props}
          value={props.value === "" ? undefined : props.value}
        />
        {children}
      </CustomRowView>
    );
  }
);

CustomTextInput.displayName = "CustomTextInput";

export default CustomTextInput;
