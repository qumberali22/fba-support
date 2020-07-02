import { combineReducers } from 'redux';

import { Strategies, currentUser } from './strategies';
import Products from './products';
import Setting from './settings';
import History from './priceHistory';
import Dashboard from './dashboard';

const repriceReducer = combineReducers({
  Strategies,
  Products,
  History,
  currentUser,
  Setting,
  Dashboard
});

export default repriceReducer;
