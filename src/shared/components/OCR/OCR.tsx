// import React, { useMemo, useState } from 'react';
// import { View, Image, TouchableOpacity } from 'react-native';
// import { createStyles } from '@/shared/components/OCR/OCR.styles';
// import TextRecognition from '@react-native-ml-kit/text-recognition';
// import { useImagePicker } from '@hooks/UseImagePickerHook/UseImagePickerHook';
// import CameraIcon from '@/assets/SVGs/CameraIcon';
// import GallaryIcon from '@/assets/SVGs/GallaryIcon';
// import { TranslatedText } from '@/shared/i18n/TranslatedText/TranslatedText';
// import { translateKey } from '@/shared/i18n/TranslatedText/TranslatedText.service';
// import { textSize } from '@/shared/theme/globalStyles';
// import { PopUp, CustomRowView, PrimaryButton } from '@/shared/ui';
// import useColors from '@/shared/hooks/useColors';
// import { OCRPropsType } from '@/shared/components/OCR/OCR.types';




// const OCR = (props: OCRPropsType) => {


//   const {
//     previewUri,
//     fileResponse,
//     isLoading,
//     setIsLoading,
//     openCamera,
//     openGallery,
//     reset,
//   } = useImagePicker();

//   const [result, setResult] = useState<string>('');
//   const [imageUri, setImageUri] = useState<string>('');

//   const pickImage = async () => {
//     if (fileResponse && fileResponse.uri) {
//       const uri = fileResponse.uri!;
//       setImageUri(uri);
//       const { text } = await TextRecognition.recognize(uri);
//       const regex = new RegExp(props.item.pattern, props.item.flags || "");

//       const match = text.match(regex);

//       if (match) {
//         console.log('ID Number:', match[0]);
//         setResult(`ID: ${match[0]}`);
//         props.setFieldValue(props.item.controlName, match[0])
//       } else {
//         console.log('لم يتم العثور على رقم الهوية');
//         setResult('لم يتم العثور على رقم الهوية');
//       }
//       props.setShowPopUp(false);

//     }
//   };



//   const Colors = useColors()

//   const styles = useMemo(() => createStyles(Colors), [Colors]);




//   return (
//     <PopUp
//       hiddenTitleView
//       showBottomView
//       show={props.showPopUp}
//       setShow={props.setShowPopUp}
//       mainView={
//         <View>
//           <View style={styles.mainImageContainer}>
//             <Image
//               style={styles.photoStyle}
//               source={{ uri: previewUri || props.imagURL }}
//             />
//           </View>

//           <CustomRowView style={styles.buttonsContainer}>
//             <TouchableOpacity style={styles.btnStyle} onPress={openGallery}>
//               <CustomRowView style={styles.iconAndText}>
//                 <GallaryIcon color={Colors?.primary} size={25} />
//                 <TranslatedText style={styles.optionsMargin}>
//                   Choose from gallery
//                 </TranslatedText>
//               </CustomRowView>
//             </TouchableOpacity>

//             <TouchableOpacity style={styles.btnStyle} onPress={openCamera}>
//               <CustomRowView style={styles.iconAndText}>
//                 <CameraIcon color={Colors?.primary} size={25} />
//                 <TranslatedText style={styles.optionsMargin}>
//                   Take Photo
//                 </TranslatedText>
//               </CustomRowView>
//             </TouchableOpacity>
//           </CustomRowView>
//         </View>
//       }
//       bottomView={
//         <CustomRowView style={styles.buttonsContainer}>
//           <PrimaryButton
//             style={styles.buttonStyle}
//             onPress={() => {
//               props.setShowPopUp(false);
//               reset();
//             }}
//             name={translateKey('Cancel')}
//             textStyle={{ fontSize: textSize, color: Colors?.white }}
//           />

//           <PrimaryButton
//             disabled={isLoading}
//             style={styles.buttonStyle}
//             onPress={pickImage}
//             name={translateKey('Save Changes')}
//             textStyle={{ fontSize: textSize, color: Colors?.white }}
//           />
//         </CustomRowView>
//       }
//     />



//   );
// };

// export default OCR;
