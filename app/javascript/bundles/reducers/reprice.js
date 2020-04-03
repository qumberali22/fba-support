import { combineReducers } from 'redux';

const initialStateStrategy = {
  fetching: false,
  isViewing: false,
  isEditing: false,
  strategies: [],
  filters: [],
  hashToLoad: {},
  sortOptions: {},
  selectedItems: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  totalStartegies: 0
};

const initialStateProduct = {
  fetching: false,
  products: [],
  strategies: [],
  // strategiesList: [],
  // strategiesName: [''],
  filters: [],
  sortOptions: {},
  selectedItems: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  totalProducts: 0
};

const Strategies = (state = initialStateStrategy, action) => {
  switch (action.type) {
    case 'SET_IS_VIEWING_FLAG': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_EDIT_STRATEGY': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'SET_PAGINATION_STRATEGIES': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'SET_SELECTED_ITEMS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'LOAD_HASH_TO_FORM': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_STRATEGIES_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_STRATEGIES_SUCCESS': {
      const { total_records: totalStartegies, strategies } = action.payload;
      return {
        ...state,
        fetching: false,
        totalStartegies,
        strategies
      };
    }
    case 'GET_STRATEGIES_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'ADD_STRATEGY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'ADD_STRATEGY_SUCCESS': {
      const { strategy } = action.payload;
      const { strategies } = state;
      strategies.push(strategy);
      return {
        ...state,
        fetching: false,
        strategies,
        totalStartegies: strategies.length
      };
    }
    case 'ADD_STRATEGY_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'UPDATE_STRATEGY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATE_STRATEGY_SUCCESS': {
      const { strategy } = action.payload;
      let { strategies } = state;
      strategies = strategies.filter((strtgy) => {
        return (strtgy._id !== strategy._id);
      });
      strategies.push(strategy);
      return {
        ...state,
        fetching: false,
        strategies,
        totalStartegies: strategies.length
      };
    }
    case 'UPDATE_STRATEGY_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'DELETE_STRATEGY_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'DELETE_STRATEGY_SUCCESS': {
      const { id } = action.payload;
      let { strategies } = state;
      strategies = strategies.filter((strtgy) => (strtgy._id !== id));
      return {
        ...state,
        fetching: false,
        strategies,
        totalStartegies: strategies.length
      };
    }
    case 'DELETE_STRATEGY_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }

    default:
      return state;
  }
};


const Products = (state = initialStateProduct, action) => {
  switch (action.type) {
    case 'GET_PRODUCTS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_PRODUCTS_SUCCESS': {
      let { totalProducts, products } = action.payload;
      products = products.map((pro) => {
        const proDup = pro;
        if (!pro.reprice) {
          proDup.reprice = {};
        }
        return proDup;
      });
      return {
        ...state,
        fetching: false,
        totalProducts,
        products
      };
    }
    case 'GET_PRODUCTS_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'SET_PAGINATION_PRODUCTS': {
      return {
        ...state,
        pagination: {
          ...state.pagination,
          ...action.payload
        }
      };
    }
    case 'UPDATE_PRODUCT_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'UPDATE_PRODUCT_SUCCESS': {
      const { product } = action.payload;
      const proDup = product;
      if (!product.reprice) {
        proDup.reprice = {};
      }
      const { products } = state;
      const duplicateProducts = products;
      for (let i = 0; i < products.length; i += 1) {
        if (products[i]._id === product._id) {
          duplicateProducts.splice(i, 1, proDup);
        }
      }
      return {
        ...state,
        fetching: false,
        products: [...duplicateProducts]
      };
    }
    case 'UPDATE_PRODUCT_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_STRATEGIES_FOR_DROPDOWN_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_STRATEGIES_FOR_DROPDOWN_SUCCESS': {
      const { strategies } = action.payload;
      // const strategiesList = [];
      // const strategiesName = [''];
      // strategies.forEach((strategy) => {
      //   strategiesList.push({ name: strategy.name, _id: strategy._id });
      //   strategiesName.push(strategy.name);
      // });
      return {
        ...state,
        fetching: false,
        strategies
        // strategiesList,
        // strategiesName
      };
    }
    case 'GET_STRATEGIES_FOR_DROPDOWN_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }

    default:
      return state;
  }
};

const repriceReducer = combineReducers({
  Strategies,
  Products,
  current_user: (state = initialStateStrategy) => state
});

export default repriceReducer;
