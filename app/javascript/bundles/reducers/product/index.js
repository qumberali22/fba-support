import { combineReducers } from 'redux';
import { products } from './products';
import { currentUserInternalStorage } from '../internal-storage/currentUserInternalStorage';
import masterInternalStorage from '../internal-storage/masterInternalStorage';


const productReducer = combineReducers({
  products,
  currentUserInternalStorage,
  masterInternalStorage,
  currentUser: (state = {}) => state
});

export default productReducer;
