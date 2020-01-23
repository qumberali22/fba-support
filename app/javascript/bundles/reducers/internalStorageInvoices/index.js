import { combineReducers } from 'redux';
import masterStorageInvoices from './masterStorageInvoices';
import userStorageInvoices from './userStorageInvoices';

export default combineReducers({
  masterStorageInvoices,
  userStorageInvoices
});
