import { combineReducers } from 'redux';
import masterInternalStorage from './masterInternalStorage';
import currentUserInternalStorage from './currentUserInternalStorage';

export default combineReducers({
  masterInternalStorage,
  currentUserInternalStorage
});
