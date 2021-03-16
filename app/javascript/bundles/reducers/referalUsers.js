
import { combineReducers } from 'redux';

const initialState = {
  lodaing: false
}


const referals = (state = initialState, action) => {
  switch (action.type) {
    case 'REFERAL_USERS_REQUEST': {
      return {
        ...state
      }
    }
    default: {
      return {
        ...state
      }
    }
  }
}


const referalUsers = combineReducers({ referals, current_user: (state = initialState) => state });

export default referalUsers;