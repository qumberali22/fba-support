import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import stagingInventoryReducer from '../reducers/stagingInventory';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(stagingInventoryReducer, railsProps);

  return store;
};

export default configureStore;
