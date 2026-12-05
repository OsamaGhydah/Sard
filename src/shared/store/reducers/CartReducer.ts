import { AnyAction, createSlice } from '@reduxjs/toolkit';
import {
  ADD_ITEM,
  DESELECT,
  GET_ITEM,
  GET_LOYALTY_WALLET,
  GET_WAREHOUSES,
  REMOVE_CART_ITEMS,
  REMOVE_ITEM,
  SELECT,
  SET_CALCULATE_QOUTATION,
  SET_CART_NUMBER,
  SET_SHIPPING_ADDRESS,
  SET_SHOW_CHECKOUT_STEPPER,
  SEt_OUT_OF_STOCK,
  START_LOADING,
  STOP_LOADING,
  UPDATE_ITEM,
} from '@/shared/store/actions/CartActions';
import { CHANGE_QUANTITY, DESELECT_ALL_ITEM } from '@/shared/store/actions/CartActions';
import { devLog } from '@/shared/utils/logger';

export type CartStateType = {
  cartItems: any[];
  subTotalWithDiscountString: string;
  selectedItem: any[];
  cartInfo: any;
  isloading: boolean;
  loyaltyWallet: any;
  showCheckoutStepper: any;
  warehouses: any[];
  outOfStock: boolean;
  shippingAddress: any;
  cartId: string;
  calculateQoutation: any;
};

const initState: CartStateType = {
  cartItems: [],
  subTotalWithDiscountString: '0.0',
  selectedItem: [],
  cartInfo: null,
  isloading: false,
  loyaltyWallet: null,
  showCheckoutStepper: true,
  warehouses: [],
  outOfStock: false,
  shippingAddress: {},
  cartId: '',
  calculateQoutation: null,
};

export const CartReducer = createSlice({
  name: 'ToasterSlice',
  initialState: initState,
  reducers: {},
  extraReducers: builder => {
    (builder.addCase(ADD_ITEM, (state, action: AnyAction) => {
      let find = state.cartItems.find(
        e => e.productId == action.payload.productId,
      );
      devLog(action.payload, 'payloadddddddddddd');

      if (!find) {
        state.cartItems.push(action.payload);
      }
    }),
      builder.addCase(UPDATE_ITEM, (state, action: AnyAction) => {
        let cartIndex = state.cartItems.indexOf(
          (e: any) => e.productId == action.payload.productId,
        );
        state.cartItems[cartIndex] = { ...action.payload };
        if (!cartIndex) {
          state.cartItems.push(action.payload);
        }
      }),
      builder.addCase(REMOVE_ITEM, (state, action: AnyAction) => {
        state.cartItems = state.cartItems.filter(
          e => e.productId !== action.payload.productId,
        );
      }),
      builder.addCase(REMOVE_CART_ITEMS, state => {
        state.cartItems = [];
      }),
      builder.addCase(CHANGE_QUANTITY, (state, action: AnyAction) => {
        state.cartItems.map(e => {
          if (e.productId == action.payload.cartItemId) {
            e.quantity = action.payload.quantity;
          }
        });
      }),
      builder.addCase(SELECT, (state, action: AnyAction) => {
        state.cartItems.forEach(e => {
          if (e.productId == action.payload.productId) {
            state.selectedItem.push(e);
          }
        });
      }),
      builder.addCase(DESELECT, (state, action: AnyAction) => {
        state.selectedItem = state.selectedItem.filter(
          e => e.productId != action.payload.productId,
        );
      }),
      builder.addCase(DESELECT_ALL_ITEM, (state, action: AnyAction) => {
        state.selectedItem = [];
      }),
      builder.addCase(GET_ITEM, (state, action: AnyAction) => {
        // debugger
        if (action.payload !== 'null') {
          state.cartItems = action.payload.items;
          state.subTotalWithDiscountString =
            action.payload.subTotalWithDiscountString;
          state.cartInfo = action.payload;
        } else {
          state.cartItems = [];
          state.subTotalWithDiscountString = '0.0';
          state.cartInfo = action.payload;
        }
      }),
      builder.addCase(SEt_OUT_OF_STOCK, (state, action: AnyAction) => {
        state.outOfStock = action.payload;
      }),
      builder.addCase(START_LOADING, (state, action: AnyAction) => {
        state.isloading = true;
      }),
      builder.addCase(STOP_LOADING, (state, action: AnyAction) => {
        state.isloading = false;
      }),
      builder.addCase(GET_LOYALTY_WALLET, (state, action: AnyAction) => {
        state.loyaltyWallet = action.payload;
      }),
      builder.addCase(GET_WAREHOUSES, (state, action: AnyAction) => {
        state.warehouses = action.payload;
      }),
      builder.addCase(SET_SHOW_CHECKOUT_STEPPER, (state, action: AnyAction) => {
        state.showCheckoutStepper = action.payload;
      }),
      builder.addCase(SET_SHIPPING_ADDRESS, (state, action: AnyAction) => {
        state.shippingAddress = action.payload;
      }),
      builder.addCase(SET_CART_NUMBER, (state, action: AnyAction) => {
        state.cartId = action.payload;
      }),
      builder.addCase(SET_CALCULATE_QOUTATION, (state, action: AnyAction) => {
        state.calculateQoutation = action.payload;
      }));
  },
}).reducer;
