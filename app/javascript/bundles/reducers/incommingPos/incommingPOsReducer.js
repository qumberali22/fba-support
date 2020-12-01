import {combineReducers} from 'redux';


const initialState = {
    fetching : false,
    pagination : {
        page : 1,
        per_page : 25,
    },
    addresses : [],
    pending_po_indices : [],
    filters : [],
}



const incommingPOs = (state = initialState , action) => {
    switch(action.type){
        case 'FETCHING' : {
            return {
                ...state,
                fetching : true
            }
        }
        case 'GOT_ADDRESSES':{
            const {addresses , pending_po_indices} = action.payload.data;
            return {
                ...state,
                addresses,
                pending_po_indices,
                fetching : false
            }
        }
        case 'SET_PAGE_NUMBER' :
        case 'SET_PAGE_SIZE' : {
            return {
                ...state,
                pagination : {
                    ...state.pagination,
                    ...action.payload
                },
                fetching : false
            }
        }
        case 'SET_WAREHOUSE_ADMIN' :
        case 'SET_KEYWORD_FILTER'  : {
            return {
                ...state,
                ...action.payload,
                fetching : false
            }
        }
        default : {
            return {
                ...state   
            }
        }
        
    }
}



const incommingPOsReducer = combineReducers({
    incommingPOs,
    currentUser : (state = initialState) => state
});


export default incommingPOsReducer;