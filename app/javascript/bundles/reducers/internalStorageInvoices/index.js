import { combineReducers } from 'redux';
import { masterStorageInvoices, currentUser } from './masterStorageInvoices';

export default combineReducers({
  masterStorageInvoices,
  currentUser
});
