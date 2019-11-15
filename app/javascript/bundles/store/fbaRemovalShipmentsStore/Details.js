import { createStore, applyMiddleware, combineReducers } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import fbaremovalshipmentsDetailsReducer from '../../reducers/fbaRemovalShipments/Details';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
     createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(fbaremovalshipmentsDetailsReducer, railsProps);

  return store;
}

export default configureStore;
