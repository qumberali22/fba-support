import { combineReducers } from 'redux';
import masterInternalStorage from './masterInternalStorage';
import { currentUserInternalStorage, currentUser } from './currentUserInternalStorage';

export default combineReducers({
  masterInternalStorage,
  currentUserInternalStorage,
  currentUser
});
