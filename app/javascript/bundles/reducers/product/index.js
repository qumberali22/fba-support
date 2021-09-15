import { combineReducers } from 'redux';
import { products } from './products';
import { currentUserInternalStorage } from '../internal-storage/currentUserInternalStorage';
import masterInternalStorage from '../internal-storage/masterInternalStorage';

import Products from '../reprice/products';
import currentUser from '../reprice/currentUser';

const productReducer = combineReducers({
  products,
  currentUserInternalStorage,
  masterInternalStorage,

  Products,
  currentUser,

  // currentUser: (state = {}) => {
  //   console.log('Reducer State',state)
  //   return state;
  // },

  // isRepricerDataSynced: (state) => {
  //   console.log('Reducer State',state)
  //   return state;
  // }
});

export default productReducer;
