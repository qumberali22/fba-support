import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import affiliateReducer from '../reducers/affiliate';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(affiliateReducer, railsProps);

  return store;
};

export default configureStore;
