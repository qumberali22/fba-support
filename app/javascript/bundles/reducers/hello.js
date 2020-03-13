import { combineReducers } from 'redux';

const initialState = {
  count: 0
};

const hello = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_COUNT_INCREMENT': {
      return {
        count: parseInt(state.count, 10) + 1
      };
    }
    case 'SET_COUNT_DECREMENT': {
      return {
        count: parseInt(state.count, 10) - 1
      };
    }

    default:
      return state;
  }
};

const helloReducer = combineReducers({
  hello,
  currentUser: (state = initialState) => state
});

export default helloReducer;
