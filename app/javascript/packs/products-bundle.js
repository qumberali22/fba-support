import ReactOnRails from 'react-on-rails';
import ProductsApp from '../bundles/Products/startup/ProductsApp';

// This is how react_on_rails can see the HelloWorld in the browser.
ReactOnRails.register({
  ProductsApp
});
