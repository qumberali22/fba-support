import ReactOnRails from 'react-on-rails';
import InvoicesApp from '../bundles/Invoices/startup/InvoicesApp';
import CustomerinvoicesApp from '../bundles/CustomerInvoices/startup/CustomerinvoicesApp';

ReactOnRails.register({
  InvoicesApp,
  CustomerinvoicesApp
});
