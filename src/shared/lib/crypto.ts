
import { RSA as NRSA } from 'react-native-rsa-native';
import { RSA } from 'hybrid-crypto-js';
import CRJS from 'react-native-crypto-js';
import { sha256 } from 'react-native-sha256';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SecurityKeys } from '@/shared/lib/storageKeys';
import { AxiosStatic, InternalAxiosRequestConfig } from 'axios';
import { SecurityKeysType } from '@/shared/store/reducers/LocalStorageReducer';
import { storeState, storeDispatch } from '@/shared/store/root';
import { UpdateKeyData } from '@/shared/store/actions/LocalStorageActions';
import { ExecludedAPIs, SecuredAPIs } from '@/shared/config/env';
import { devLog } from '@/shared/utils/logger';

export function ShackHands(BaseUrl: string, SiteId: number, axios: AxiosStatic, failedRequest: any): Promise<any> {
    let rsa = new RSA();
    return rsa.generateKeyPairAsync({
        keySize:1024
    }) // set key size

        .then((keys: { publicKey: string, privateKey: string }) => {
            keys.publicKey = keys.publicKey.replace(`-----END PUBLIC KEY-----`, "").replace(`-----BEGIN PUBLIC KEY-----`, '').replaceAll("\r", "");
            keys.privateKey = keys.privateKey.replaceAll("RSA ", "").replaceAll("\r", "")
            const data = {}
            const options = {
                method: 'POST',
                data,
                url: BaseUrl + "account/HandShake",
                headers: { "Handshaking": keys.publicKey, "siteId": SiteId }
            };

            return axios(options)
                .then(async handShakingRes => {
                    let stringContent: string = handShakingRes.data.content;
                    let ServerSignature: string = handShakingRes.data.signature;

                    let data = JSON.parse(handShakingRes.data.content);

                    return Promise
                        .all([NRSA.decrypt(data.pointerId, keys.privateKey),
                        NRSA.decrypt(data.authId, keys.privateKey),
                        NRSA.decrypt(data.majorKey, keys.privateKey)])
                        .then(([pointerId, authId, majorKey]) => {

                            let securityKeysData: SecurityKeysType = {
                                PointerId: pointerId,
                                AuthId: authId,
                                AES_Key: majorKey,
                                ClientPublicKey: keys.publicKey,
                                ClientPrivateKey: keys.privateKey,
                                ServerPublicKey: data.publicId
                            }

                            return IsValidSignature(stringContent, authId, ServerSignature).then(async() => {
    storeDispatch(UpdateKeyData(SecurityKeys, securityKeysData))
                               await AsyncStorage.setItem(
                                    SecurityKeys,
                                    JSON.stringify(securityKeysData),
                                );

                                return HandleRequest(failedRequest.response.config, securityKeysData.AuthId,securityKeysData.PointerId,
                                    securityKeysData.AES_Key)

                            }).catch((error) => {
                                // debugger
                            });


                        })
                        .catch((error) => {
                            // debugger;
                        });

                })
                .catch(error => {
                    devLog("%c " + error.config.method + " | " + error.config.url + " | " + "Status: " + error.response.status + " | Error Message: " + error.response.data?.message + " | API Response Error: ", 'background: #FCDBE3; color: #F36E8F', error)
                    devLog("API Error: " + error.config.url)
                });

        });

}

export function ShackHandsAsync(BaseUrl: string, SiteId: number, axios: AxiosStatic, failedRequest: any): Promise<any> {
    let rsa = new RSA({
        keySize:1024
    });
    return rsa.generateKeyPairAsync() // set key size

        .then((keys: { publicKey: string, privateKey: string }) => {
            keys.publicKey = keys.publicKey.replace(`-----END PUBLIC KEY-----`, "").replace(`-----BEGIN PUBLIC KEY-----`, '').replaceAll("\r", "");
            keys.privateKey = keys.privateKey.replaceAll("RSA ", "").replaceAll("\r", "")
            const data = {}            
            const options = {
                method: 'POST',
                data,
                url: BaseUrl + "account/HandShake",
                headers: { "Handshaking": keys.publicKey, "siteId": SiteId }
            };

            return axios(options)
                .then(async handShakingRes => {
                    let stringContent: string = handShakingRes.data.content;
                    let ServerSignature: string = handShakingRes.data.signature;

                    let data = JSON.parse(handShakingRes.data.content);

                    return Promise
                        .all([NRSA.decrypt(data.pointerId, keys.privateKey),
                        NRSA.decrypt(data.authId, keys.privateKey),
                        NRSA.decrypt(data.majorKey, keys.privateKey)])
                        .then(([pointerId, authId, majorKey]) => {

                            let securityKeysData: SecurityKeysType = {
                                PointerId: pointerId,
                                AuthId: authId,
                                AES_Key: majorKey,
                                ClientPublicKey: keys.publicKey,
                                ClientPrivateKey: keys.privateKey,
                                ServerPublicKey: data.publicId
                            }

                            return IsValidSignature(stringContent, authId, ServerSignature).then(async() => {

                                storeDispatch(UpdateKeyData(SecurityKeys, securityKeysData))
                               await AsyncStorage.setItem(
                                    SecurityKeys,
                                    JSON.stringify(securityKeysData),
                                );

                                // return HandleRequest(failedRequest.response.config, securityKeysData.AuthId,securityKeysData.PointerId,
                                //     securityKeysData.AES_Key)
                                return Promise.resolve(); 
                            }).catch((error) => {
                                // debugger
                                return Promise.reject();
                            });


                        })
                        .catch((error) => {
                            // debugger;
                        });

                })
                .catch(error => {
                    devLog("%c " + error.config.method + " | " + error.config.url + " | " + "Status: " + error.response.status + " | Error Message: " + error.response.data?.message + " | API Response Error: ", 'background: #FCDBE3; color: #F36E8F', error)
                    devLog("API Error: " + error.config.url)
                });

        });

}


export function HandleRequest(config: InternalAxiosRequestConfig<any>, AuthId: string | undefined = undefined, PointerId: string | undefined = undefined, AES_Key: string | undefined = undefined) {

    if (!AuthId) {
        AuthId = storeState().LocalStorage?.SecurityKeys?.AuthId;

    }

    if (!PointerId) {
        PointerId = storeState().LocalStorage?.SecurityKeys?.PointerId;

    }



    return ConvertUndefinedToNull(config.data)
        .then((modifiedData: any) => {
            // // console.log(modifiedData , 'MOD');
            
            // let isFormData = modifiedData instanceof FormData ? true : false
            modifiedData
            config.data = modifiedData;
            let StringData = JSON.stringify(config.data);
            return GenerateSignature(StringData, AuthId ?? "")
                .then(sign => {
                    config.headers.Signature = sign;
                    config.headers.OldContentType = config.headers['content-Type'] ?? "application/json";
                    config.headers.Pointerid = PointerId;
                    if (IsSecuredAPI(config.url??'')) {
                        return HandleSecuredAPI(config, AES_Key).then((config)=>config).catch((config)=>config);

                    } else {
                        return config

                    }

                })
                .catch(() => config)
        })
}

export function HandleSecuredAPI(config: InternalAxiosRequestConfig<any>, AES_Key: string | undefined = undefined): Promise<object> {
    let StringData = JSON.stringify(config.data);

    if (!AES_Key) {
        AES_Key = storeState().LocalStorage?.SecurityKeys?.AES_Key;

    }
    return encryptData(StringData, AES_Key ?? '')
        .then((CipherObject: any) => {
            let formData = { 'cipherText': CipherObject.cipher };
            config.headers.majorSalt = CipherObject.iv;

            config.data = formData
            config.headers['content-Type'] = 'application/x-www-form-urlencoded';
            return config

        })
        .catch((error) => {
            return config

        })
}


/******************************************** Signature Functions ********************************************************/


export function IsValidSignature(text: string, salt: string, signature: string): Promise<any> {
    return GenerateSignature(text, salt).then((hash: string) => {        
        if (hash == signature) {
            return Promise.resolve()
        }
        else {
            return Promise.reject("Bad Backend, Somebody played with the response")
        }

    })
}


export function GenerateSignature(text: string, salt: string) {
    if (text) {

        return sha256(JSON.parse(JSON.stringify(text + salt)));
    } else {
        text = text ?? '';
        return sha256(text + salt);
    }

}



/*********************************************** Helper Functions ********************************************************/
export function IsSecuredAPI(url: string) {
    url=url.toLocaleLowerCase();
    let check = SecuredAPIs.find(x => url.includes(x.toLocaleLowerCase()))
    return !!check
}

export function IsExecludedAPI(url: string) {
    url=url.toLocaleLowerCase();
    let check = ExecludedAPIs.find(x => url.includes(x.toLocaleLowerCase()))
    return !!check
}

export function ConvertUndefinedToNull(data: any): Promise<object> {

    for (const key in data) {
        if (data[key] === undefined) {
            data[key] = null;
        }
    }
    return Promise.resolve(data);

}


/*************************************** AES Functions ***************************************************/
export function decryptData(CipherText: any, key: string, iv: string): Promise<object> {
    let decryptedData = CRJS.AES.decrypt(CipherText, CRJS.enc.Base64.parse(key), { iv: CRJS.enc.Base64.parse(iv), padding: CRJS.pad.Pkcs7, mode: CRJS.mode.CBC }).toString(CRJS.enc.Utf8);
    return Promise.resolve(decryptedData);
}

export function encryptData(Text: string, key: string): Promise<object> {
    const iv = generateIV();
    return Promise.resolve({
        cipher: CRJS.AES.encrypt(Text, CRJS.enc.Base64.parse(key), { iv: CRJS.enc.Base64.parse(iv), padding: CRJS.pad.Pkcs7, mode: CRJS.mode.CBC }).toString(),
        iv: iv
    });
}

const generateIV = () => {
    const randomBytes = CRJS.lib.WordArray.random(16); // 16 bytes for a 128-bit IV
    const base64IV = CRJS.enc.Base64.stringify(randomBytes);
    return base64IV;
};