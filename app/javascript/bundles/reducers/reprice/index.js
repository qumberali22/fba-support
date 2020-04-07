import { combineReducers } from 'redux';

import { Strategies, currentUser } from './strategies';
import Products from './products';
import History from './priceHistory';

const repriceReducer = combineReducers({
  Strategies,
  Products,
  History,
  currentUser
});

export default repriceReducer;
