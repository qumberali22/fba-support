import { createStore, applyMiddleware, combineReducers } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import fbaremovalshipmentsReducer from '../../reducers/fbaRemovalShipments/Grid';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
     createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(fbaremovalshipmentsReducer, railsProps);

  return store;
}

export default configureStore;
