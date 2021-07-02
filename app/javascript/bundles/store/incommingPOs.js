import { createStore, applyMiddleware } from "redux";
import thunkMiddleware from "redux-thunk";
import { createLogger } from "redux-logger";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import incommingPOsReducer from "../reducers/incommingPos/incommingPOsReducer";
const persistConfig = {
  key: "root",
  storage,
  whitelist: ["incommingPOsReducer",],
};
const configureStore = (railsProps) => {
  const middleware = [
    thunkMiddleware,
    createLogger()
  ];
  const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);
  const store = createStoreWithMiddleware(persistReducer(persistConfig, incommingPOsReducer), railsProps);
  return store;
};

export default configureStore;
