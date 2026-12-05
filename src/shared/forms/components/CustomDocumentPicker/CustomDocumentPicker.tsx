import {
  TouchableOpacity,
  Text,
  View,
  Image,
} from 'react-native';
import { createStyles, modalOptionsFontSize } from '@/shared/forms/components/CustomDocumentPicker/CustomDocumentPicker.styles';
import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
import { useMemo } from 'react';
import CameraIcon from '@/assets/SVGs/CameraIcon';
import GallaryIcon from '@/assets/SVGs/GallaryIcon';
import FileIcon from '@/assets/SVGs/FileIcon';
import CustomRowView from '@/shared/ui/CustomRowView/CustomRowView';
import PrimaryButton from '@/shared/ui/PrimaryButton/PrimaryButton';
import useColors from '@/shared/hooks/useColors';
import { CustomDocumentPickerPropsType } from '@/shared/forms/components/CustomDocumentPicker/CustomDocumentPicker.types';
import { useCustomDocumentPicker } from '@/shared/forms/components/CustomDocumentPicker/useCustomDocumentPicker';


export default function CustomDocumentPicker(props: CustomDocumentPickerPropsType) {


  const {
    downloadAttacment,
    cancelAttacment,
    convertToBase64,
    checkDocumentOptions,
    handleDocumentSelection,
    openGallary,
    openCamera,
    layoutDirection,
    isBase64,
    prepareFileUri,
    showActionsBtns,
    fileResponse,
    fileResponseBase64,
  } = useCustomDocumentPicker(props)


  const { finalUri, isImage, fileType, isFile } = prepareFileUri(fileResponse, props.fileParentResponse);




  const Colors = useColors()

  const styles = useMemo(() => createStyles(Colors), [Colors]);



  return (

    <View style={styles.mainContainer}>
      <CustomRowView style={styles.topView}>
        <TranslatedText style={styles.title}>{props.title}</TranslatedText>
      </CustomRowView>

      <View style={styles.infoView}>
        {!showActionsBtns ? (
          <>

            <View style={styles.documentContainer}>
              {fileResponse || finalUri ? (
                <View style={styles.mainImageContainer}>
                  <View style={styles.imageContainer}>
                    {(fileResponse ? fileResponse?.type?.includes('image') : isImage) ? (
                      <Image
                        source={{
                          uri: fileResponse?.uri
                            ? fileResponse?.uri
                            : finalUri,
                        }}
                        style={styles.imageStyle}
                      />
                    ) : (
                      <Image
                        source={{ uri: 'https://cdn-icons-png.flaticon.com/512/337/337946.png' }}
                        style={styles.imageStyle}
                      />
                    )}
                  </View>

                </View>
              ) : (
                <CustomRowView style={styles.fileContainer}>
                  <TranslatedText style={[styles.fileText, { color: props?.fileParentResponse?.placeholderTextColor }]}>No items found.</TranslatedText>
                </CustomRowView>
              )}
            </View>



            <View style={styles.buttonsContainer}>
              {/* {props.hidePrimaryBtn ? null : (
                <View style={styles.buttonContainer}>
                  <PrimaryButton
                    disabled={!finalUri ? true : false}
                    onPress={() => cancelAttacment(fileResponse)}
                    style={styles.button}
                    name={props.primaryButtonText ? props.primaryButtonText : 'Select File'}

                  />
                </View>
              )} */}
              {props.hideSecondaryBtn ? null : (
                <View style={styles.buttonContainer}>
                  <PrimaryButton
                    onPress={handleDocumentSelection
                    }
                    style={styles.button}
                    name={props.SecondaryButtonText}

                  />
                </View>
              )}
            </View>
          </>





        ) : (
          <View style={styles.centerContainer}>
            {/* Gallary */}
            <TouchableOpacity
              style={styles.btnStyle}
              onPress={() => openGallary()}
            >
              <View style={styles.iconAndText}>
                <GallaryIcon
                  color={Colors.primary}
                  size={modalOptionsFontSize}
                />
                <TranslatedText style={styles.optionsMargin}>
                  Choose from gallary
                </TranslatedText>
              </View>
            </TouchableOpacity>

            {/* Files */}
            <TouchableOpacity
              style={styles.btnStyle}
              onPress={() => handleDocumentSelection()}
            >
              <View style={styles.iconAndText}>
                <FileIcon
                  color={Colors.primary}
                  size={modalOptionsFontSize}
                />
                <Text style={styles.optionsMargin}>
                  Choose from files
                </Text>
              </View>
            </TouchableOpacity>

            {/* Camera */}
            <TouchableOpacity
              style={styles.btnStyle}
              onPress={() => openCamera()}
            >
              <View style={styles.iconAndText}>
                {/* <SlidersIcon color="red" size={12}></SlidersIcon> */}
                <CameraIcon
                  color={Colors.primary}
                  size={modalOptionsFontSize}
                />
                <Text style={styles.optionsMargin}>Take Photo</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>



  );
}
