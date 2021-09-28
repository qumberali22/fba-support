import { combineReducers } from 'redux';
import { products } from './products';
import { currentUserInternalStorage } from '../internal-storage/currentUserInternalStorage';
import masterInternalStorage from '../internal-storage/masterInternalStorage';

import Products from '../reprice/products';
import currentUser from '../reprice/currentUser';
import pendingPoIndices from '../purchaseOrders/pendingPoIndices';

const productReducer = combineReducers({
  products,
  currentUserInternalStorage,
  masterInternalStorage,

  Products,
  currentUser,
  pendingPoIndices,
});

export default productReducer;
