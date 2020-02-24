import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import vendorsReducer from '../reducers/vendors';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(vendorsReducer, railsProps);

  return store;
}

export default configureStore;
