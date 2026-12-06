import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { CartItem } from '../types';
import type { RootState } from './store';
const initialState: CartItem[] = [];
const cartSlice = createSlice({
  name: 'cart', initialState,
  reducers: {
    addCourse(_state, _action: PayloadAction<CartItem>) {
      // TODO 4a: Add the selected course once.
    },
    removeCourse(_state, _action: PayloadAction<string>) {
      // TODO 4b: Remove a course by course ID.
    },
    clearCart() { return []; }
  }
});
export const { addCourse, removeCourse, clearCart } = cartSlice.actions;
export const selectCartItems = (state: RootState) => state.cart;
export const selectCartCount = (state: RootState) => state.cart.length;
export const selectCartTotal = (_state: RootState) =>
  0; // TODO 4c: derive the total from state.cart.
export default cartSlice.reducer;
