import { createStore, applyMiddleware } from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import CompanyReducer from '../reducers/company';

const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];

  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);

  const store = createStoreWithMiddleware(CompanyReducer, railsProps);

  return store;
};

export default configureStore;
