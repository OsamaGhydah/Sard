import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBiometrics, {BiometryTypes} from 'react-native-biometrics';
import store from '@/shared/store/root';
import { currentUserForFaceID } from '@/shared/lib/storageKeys';
import { devLog } from '@/shared/utils/logger';

 
const rnBiometrics = new ReactNativeBiometrics({allowDeviceCredentials: true});




export const isBiometricAvailable = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    rnBiometrics
      .isSensorAvailable()
      .then(resultObject => {
        const {available, biometryType} = resultObject;
        if (available && biometryType === BiometryTypes.TouchID) {
          // // console.log('TouchID is supported');
          // return true;
          resolve({status:true,type:'TouchID'});
        } else if (available && biometryType === BiometryTypes.FaceID) {
          // // console.log('FaceID is supported');
          resolve({status:true,type:'FaceID'});
        } else if (available && biometryType === BiometryTypes.Biometrics) {
          // // console.log('Biometrics is supported');
          // return false
          resolve({status:true,type:'Biometrics'});
        } else {
          // // console.log('Biometrics not supported');
          resolve(false);
        }
      })
      .catch(err => {
        // // console.log(err, ' !!');
        resolve(false);
      });
  });
};



export const createFingerPrintSignature = (): Promise<
  {signature: string | undefined; payload: string} | boolean
> => {
  let epochTimeSeconds = Math.round(new Date().getTime() / 1000).toString();
  return new Promise((resolve, reject) => {
    devLog('Inside createFingerPrintSignature');
    
    rnBiometrics
      .createSignature({
        promptMessage: 'Sign in',
        payload: epochTimeSeconds,
      })
      .then(resultObject => {
        // // console.log(resultObject);
        
        const {success, signature} = resultObject;
        // // console.log(resultObject, ' RES OBJ');
        if (success) {
          const result = {signature, payload: epochTimeSeconds};
          // // console.log(signature, 'SIGN');
          resolve(result);
          // verifySignatureWithServer(signature, payload)
        } else {
          resolve(false);
        }
      }).catch((err) => { 
        // // console.log(err , 'CREATE SIG');
        resolve(false);
      })
  });
};

export const checkFingerPrintKey = ()  => {
  return new Promise((resolve, reject) => {
    rnBiometrics
      .createKeys()
      .then(resultObject => {
        const {publicKey} = resultObject;
        // // console.log(publicKey, 'GENERATE');

        resolve(publicKey);
        // sendPublicKeyToServer(publicKey)
      })
      .catch(err => {
        // // console.log(err, 'ERR Create Key');
        resolve(false);
      });
  });
};
// export const



export const checkFaceIDKey = () => {
  return new Promise(async (resolve, reject) => {
    const rnBiometrics = new ReactNativeBiometrics();

    try {
      const { available, biometryType } = await rnBiometrics.isSensorAvailable();

      if (!available) {
        devLog('Biometric sensor not available');
        resolve(false);
        return;
      }

      // Compare against the string directly
      if (biometryType !== 'FaceID') {
        devLog('Face ID is not supported or not enabled');
        resolve(false);
        return;
      }

      const resultObject = await rnBiometrics.createKeys();
      const { publicKey } = resultObject;
      resolve(publicKey);
    } catch (err:any) {
      devLog('Error creating Face ID key:', err.message);
      resolve(false);
    }
  });
};



export const createFaceIDSignature = (): Promise<
  {signature: string | undefined; payload: string} | boolean
> => {

  return new Promise(async (resolve, reject) => {
    try {
      let userId = store.getState().Auth.UserInfo?.userId;

      // Prefer stored Face ID userId so login works after logout / guest session
      const stored = await AsyncStorage.getItem(currentUserForFaceID);
      if (stored) {
        userId = JSON.parse(stored);
      }

      if (userId == null) {
        resolve(false);
        return;
      }

      const epochTimeSeconds = Math.round(new Date().getTime() / 1000).toString();
      const payload = `${userId}__${epochTimeSeconds}`;

      const { success, signature } = await rnBiometrics.createSignature({
        promptMessage: 'Sign in',
        payload,
      });

      if (success) {
        resolve({ signature, payload });
      } else {
        resolve(false);
      }
    } catch (error) {
      devLog('Error creating Face ID signature:', error);
      resolve(false);
    }
  });
};






// export const createFaceIDSignature = async ()  => {

// const {userId} = await verifyUserCredentials();

// const rnBiometrics = new ReactNativeBiometrics();
// const { publicKey } = await rnBiometrics.createKeys();



// const { available, biometryType } =  await rnBiometrics.isSensorAvailable();

//       const timestamp = Math.round(
//       new Date().getTime() / 1000,
//     ).toString();


//     const payload = `${userId}__${timestamp}`;
  
//     const { success, signature } = await rnBiometrics.createSignature(
//       {
//         promptMessage: 'Sign in',
//         payload,
//       },
//     );


  
//     if (!success) {
//       return;
//     }
  
//     const { status, message } = await verifySignatureWithServer({
//       signature,
//       payload,
//     });
  
//     if (status !== 'success') {
//       return;
//     }
  



//   return { userId, publicKey }

//   // await sendPublicKeyToServer({ userId, publicKey });
// };



























// export const test = async () => {
//     const rnBiometrics = new ReactNativeBiometrics();

//     const { available, biometryType } =
//       await rnBiometrics.isSensorAvailable();
  
//     if (!available || biometryType !== BiometryTypes.FaceID) {
//       Alert.alert(
//         'Oops!',
//         'Face ID is not available on this device.',
//       );
//       return;
//     }
  
//     const userId = await AsyncStorage.getItem('userId');
  
//     if (!userId) {
//       Alert.alert(
//         'Oops!',
//         'You have to sign in using your credentials first to enable Face ID.',
//       );
//       return;
//     }
  
//     const timestamp = Math.round(
//       new Date().getTime() / 1000,
//     ).toString();
//     const payload = `${userId}__${timestamp}`;
  
//     const { success, signature } = await rnBiometrics.createSignature(
//       {
//         promptMessage: 'Sign in',
//         payload,
//       },
//     );
  
//     if (!success) {
//       Alert.alert(
//         'Oops!',
//         'Something went wrong during authentication with Face ID. Please try again.',
//       );
//       return;
//     }
  
//     const { status, message } = await verifySignatureWithServer({
//       signature,
//       payload,
//     });
  
//     if (status !== 'success') {
//       Alert.alert('Oops!', message);
//       return;
//     }
  
//     Alert.alert('Success!', 'You are successfully authenticated!');
//   }