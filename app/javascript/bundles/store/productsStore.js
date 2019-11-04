import { createStore, applyMiddleware, combineReducers } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import productsReducer from '../reducers/products';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
     createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(productsReducer, railsProps);

  return store;
}

export default configureStore;
