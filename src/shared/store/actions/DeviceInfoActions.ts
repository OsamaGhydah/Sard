import DeviceInfo from "react-native-device-info";
import {  RunningMode } from "@/shared/config/env";

export const GetDeviceInfo: any = () => {
    return async (dispatch: any) => {
          DeviceInfo.isEmulator().then((isEmulator) => {
            if(isEmulator && RunningMode as string === "Production"){
                 // BackHandler.exitApp(); // Handled by SecurityRestrictionScreen in AppRouter .
            }

       });


    }
};

export const isEmulator: any = () => {
    return async (dispatch: any) => {
        let isEmulator = await DeviceInfo.isEmulator();
        if (isEmulator && RunningMode as string === "Production") {
            return isEmulator;
        } else {
            return false;
        }
    }
};
