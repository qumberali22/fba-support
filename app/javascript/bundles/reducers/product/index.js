import { combineReducers } from 'redux';
import { products } from './products';
import { currentUserInternalStorage } from '../internal-storage/currentUserInternalStorage';
import masterInternalStorage from '../internal-storage/masterInternalStorage';

// import { Strategies } from '../reprice/strategies';
// import Products from '../reprice/products';
// import Setting from '../reprice/settings';
// import History from '../reprice/priceHistory';
// import Dashboard from '../reprice/dashboard';
// import currentUser from '../reprice/currentUser';

const productReducer = combineReducers({
  products,
  currentUserInternalStorage,
  masterInternalStorage,

  // Strategies,
  // Products,
  // History,
  // currentUser,
  // Setting,
  // Dashboard,
  currentUser: (state = {}) => state
});

export default productReducer;
