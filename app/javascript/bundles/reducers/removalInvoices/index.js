import { combineReducers } from 'redux';
import removalInvoiceEditor from './removalInvoiceEditor';
import removalInvoices from './RemovalInvoicesGrid';

export default combineReducers({
  removalInvoiceEditor,
  removalInvoices
});
