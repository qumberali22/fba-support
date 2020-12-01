import {createStore , applyMiddleware} from 'redux';
import thunkMiddleware from 'redux-thunk';
import { createLogger } from 'redux-logger';
import incommingPOsReducer from '../reducers/incommingPos/incommingPOsReducer';



const configureStore = (railsProps) => {
    const middleware =[
        thunkMiddleware,
        createLogger()
    ];
    const createStoreWithMiddleware = applyMiddleware(...middleware)(createStore);
    const store = createStoreWithMiddleware(incommingPOsReducer ,railsProps);
    return store;
};


export default configureStore;