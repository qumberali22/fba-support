import ReactOnRails from 'react-on-rails';
import ProductsApp from '../bundles/Products/startup/ProductsApp';
import FbaremovalshipmentsApp from '../bundles/Fbaremovalshipments/startup/FbaremovalshipmentsApp';
import SalesApp from '../bundles/Sales/startup/SalesApp';
import CatalogsApp from '../bundles/Catalogs/startup/CatalogsApp';

// import CatalogDescriptionsApp from '../bundles/CatalogDescriptions/startup/CatalogsDescriptionsApp';
// This is how react_on_rails can see the HelloWorld in the browser.
ReactOnRails.register({
  ProductsApp,
  FbaremovalshipmentsApp,
  SalesApp,
  CatalogsApp
});
