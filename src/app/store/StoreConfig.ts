import { configureStore } from "@reduxjs/toolkit";
import CompinedReducers from "@/app/store/reducers";
import { registerStore } from "@/shared/store/root";


const store = configureStore({
  reducer: CompinedReducers,
  middleware: getDefaultMiddleware => getDefaultMiddleware(),  
})

// shared/ and features/ reach the store through @/shared/store/root
registerStore(store);

export default store


// import { configureStore } from "@reduxjs/toolkit";
// import CompinedReducers from "@/app/store/reducers";
// import { useDispatch } from "react-redux";
// import { useNavigation } from "@react-navigation/native";

// const store = configureStore({
//   reducer: CompinedReducers,
//   // 🧠 لا تضيف middleware يدويًا، toolkit بتضيف thunk تلقائي
// });

// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;

// export const useAppDispatch = () => useDispatch<AppDispatch>();
// export const useAppNavigation = () => useNavigation();

// export const storeDispatch = store.dispatch;
// export const storeState = store.getState;

// export default store;
