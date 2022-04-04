import { combineReducers } from 'redux';
import invoices from './invoices';
import twoStepInvoices from './twoStepInvoices';
import affiliateAccountSettings from '../affiliateAccountSettings';

export default combineReducers({
	invoices,
	twoStepInvoices,
	currentUser: (state = '') => state,
	affiliateAccountSettings
});
