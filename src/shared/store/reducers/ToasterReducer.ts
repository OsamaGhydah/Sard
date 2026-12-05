import { AnyAction, createSlice } from '@reduxjs/toolkit';
import { START_TOASTER } from '@/shared/store/actions/ToasterActions';

export type ToasterStateType =
{
     isShown:boolean,
     time:number,
     Icon:any,
     text1:string,
     text2:string,
     stylesContainer:object,
     type:string,
     position:string
}

const initState :ToasterStateType=
{
     isShown: false,
     time:5000,
     Icon:'',
     text1:'',
     text2:'',
     stylesContainer:{},
     type:'',
     position:''
}

export const ToasterReducer = createSlice({
     name:"ToasterSlice",
     initialState: initState,
     reducers: {},
     extraReducers:(builder) =>{
          builder.addCase(START_TOASTER, (state,action:AnyAction) => {
             state.time=action.payload.time
             state.text1=action.payload.text1
             state.text2=action.payload.text2
             state.isShown = action.payload.isShown;
             state.Icon=action.payload.Icon
             state.stylesContainer=action.payload.stylesContainer
             state.type=action.payload.type || ""
             state.position=action.payload.position
          })
     }
   }).reducer;

