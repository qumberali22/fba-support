import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import removalInvoicesReducer from '../reducers/removalInvoices/RemovalInvoicesGrid';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(removalInvoicesReducer, railsProps);

  return store;
};

export default configureStore;
