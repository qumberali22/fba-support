import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import userRemovalInvoicesReducer from '../reducers/removalInvoices/userRemovalInvoices';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(userRemovalInvoicesReducer, railsProps);

  return store;
};

export default configureStore;
