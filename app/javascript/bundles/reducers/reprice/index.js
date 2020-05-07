import { combineReducers } from 'redux';

import { Strategies, currentUser } from './strategies';
import Products from './products';
import Setting from './settings';
import History from './priceHistory';

const repriceReducer = combineReducers({
  Strategies,
  Products,
  History,
  currentUser,
  Setting
});

export default repriceReducer;
