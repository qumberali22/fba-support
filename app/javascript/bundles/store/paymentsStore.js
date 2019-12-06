import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import paymentsReducer from '../reducers/payment';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
     createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(paymentsReducer, railsProps);

  return store;
}

export default configureStore;
