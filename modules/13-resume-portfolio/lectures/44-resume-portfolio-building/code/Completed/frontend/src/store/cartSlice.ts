import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CartItem } from '../types';
import type { RootState } from './store';
const initialState: CartItem[] = [];
const cartSlice = createSlice({
  name: 'cart', initialState,
  reducers: {
    addCourse(state, action: PayloadAction<CartItem>) {
      if (!state.some(item => item.courseId === action.payload.courseId)) {
        state.push(action.payload);
      }
    },
    removeCourse(state, action: PayloadAction<string>) {
      return state.filter(item => item.courseId !== action.payload);
    },
    clearCart() { return []; }
  }
});
export const { addCourse, removeCourse, clearCart } = cartSlice.actions;
export const selectCartItems = (state: RootState) => state.cart;
export const selectCartCount = (state: RootState) => state.cart.length;
export const selectCartTotal = (state: RootState) =>
  state.cart.reduce((sum, item) => sum + item.price, 0);
export default cartSlice.reducer;
