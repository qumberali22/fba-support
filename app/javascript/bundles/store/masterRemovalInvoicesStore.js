import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import masterRemovalInvoicesReducer from '../reducers/removalInvoices/masterRemovalInvoices';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(masterRemovalInvoicesReducer, railsProps);

  return store;
};

export default configureStore;
