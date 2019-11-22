import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import removalOrdersReducer from '../reducers/removalOrders';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
     createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(removalOrdersReducer, railsProps);

  return store;
}

export default configureStore;
