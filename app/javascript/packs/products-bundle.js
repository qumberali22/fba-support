import ReactOnRails from 'react-on-rails';
import ProductsApp from '../bundles/Products/startup/ProductsApp';
import SalesApp from '../bundles/Sales/startup/SalesApp';

ReactOnRails.register({
  ProductsApp,
  SalesApp
});
