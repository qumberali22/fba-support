import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import DropShipReducer from '../reducers/dropShip';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(DropShipReducer, railsProps);

  return store;
};

export default configureStore;
