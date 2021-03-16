import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import referalUsers from '../reducers/referalUsers';
// import poReducer from '../reducers/purchaseOrders/index';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(referalUsers, railsProps);

  return store;
};

export default configureStore;