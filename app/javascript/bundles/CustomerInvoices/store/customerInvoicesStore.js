import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import customerInvoicesReducer from '../reducers/CustomerInvoices';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
     createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(customerInvoicesReducer, railsProps);

  return store;
}

export default configureStore;
