import ReactOnRails from 'react-on-rails';
import ProductsApp from '../bundles/Products/startup/ProductsApp';
import FbaremovalshipmentsApp from '../bundles/Fbaremovalshipments/startup/FbaremovalshipmentsApp';
import SalesApp from '../bundles/Sales/startup/SalesApp';

// This is how react_on_rails can see the HelloWorld in the browser.
ReactOnRails.register({
  ProductsApp,
  FbaremovalshipmentsApp,
  SalesApp
});
