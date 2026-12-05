import { AnyAction, createSlice } from '@reduxjs/toolkit';
import { GET_Product_Details, REMOVE_ATTRIBUTES, SET_ATTRIBUTES, TOGGLE_LOADING } from '@/shared/store/shop/actions/ProductDetailsActions';
import { REMOVE_PRODUCT_DETAILLS } from '@/shared/store/shop/actions/ProductsActions';

export type ProductDetailsReducerType =
{
     ProductDetails:any,
     isloading:boolean,
     attributes:{
          price:string,
          name:string,
          Currency:string,
         ImageUrl:string,
         Images:any[],
         id:number

     },

}

const initState :ProductDetailsReducerType=
{
     ProductDetails:{},
     isloading: false,
     attributes:{
          price:'0',
          name:'',
          Currency:'',
         ImageUrl:'',
         Images:[],
         id:0,
     }

}

export const ProductDetailsReducer = createSlice({
     name:"ProductDetailsSlice",
     initialState: initState,
     reducers: {},
     extraReducers:(builder) =>{
          builder
          .addCase(GET_Product_Details, (state,action:AnyAction) => {
            state.ProductDetails = action.payload;
          })
          .addCase(TOGGLE_LOADING, (state,action:AnyAction) => {
               state.isloading = action.payload;
          })
          .addCase(REMOVE_PRODUCT_DETAILLS, (state) => {
               state.ProductDetails = {}
          })
          .addCase(SET_ATTRIBUTES, (state,action:AnyAction) => {
               state.attributes = action.payload;
          })
          .addCase(REMOVE_ATTRIBUTES, (state) => {
               state.attributes = {
                    price:'0',
                    name:'',
                    Currency:'JOD',
                   ImageUrl:'',
                   Images:[],
                   id:0
               };
          })
     }
   }).reducer;

