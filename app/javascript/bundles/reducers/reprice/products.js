import moment from 'moment';

const initialState = {
  fetching: false,
  products: [],
  strategies: [],
  strategiesNames: [],
  filters: [],
  sortOptions: [],
  selectedItems: [],
  pagination: {
    pageNumber: 1,
    pageSize: 25
  },
  totalProducts: 0,
  allExistingProducts: null,
  productDetails: [],
  graphFilter: {
    startDate: moment().subtract(1, 'day')
  },
  allProductStat: {
    totalProducts: 0,
    totalSkusReprice: 0,
    minMaxRequired: 0,
    atMin: 0,
    atMax: 0,
    atLowest: 0
  }
};

const Products = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_PRODUCTS_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_PRODUCTS_SUCCESS': {
      const { totalProducts, strategies, allExistingProducts } = action.payload;
      let { products } = action.payload;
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
        products,
        strategies,
        allExistingProducts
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
    case 'GET_ALL_PRODUCT_STATS_GRAPH_REQUEST':
    case 'GET_PRODUCT_DETAILS_GRAPH_REQUEST':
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
    case 'SET_KEYWORD_FILTER_FOR_PRODUCTS': {
      const { filters } = action.payload;
      return {
        ...state,
        filters
      };
    }
    case 'SET_SELECTED_ITEMS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_DATA_SYNCED_FLAG_REQUEST': {
      return {
        ...state,
        fetching: true
      };
    }
    case 'GET_DATA_SYNCED_FLAG_SUCCESS': {
      return {
        ...state,
        ...action.payload
      };
    }
    case 'GET_DATA_SYNCED_FLAG_FAILED': {
      return {
        ...state,
        fetching: false
      };
    }
    case 'GET_ALL_PRODUCT_STATS_GRAPH_ERROR':
    case 'GET_ALL_PRODUCT_STATS_GRAPH_SUCCESS':
    case 'GET_PRODUCT_DETAILS_GRAPH_ERROR':
    case 'GET_PRODUCT_DETAILS_GRAPH_SUCCESS': {
      return {
        ...state,
        fetching: false,
        ...action.payload
      }
    }
    case 'SET_PRODUCT_GRAPH_FILTER': {
      return {
        ...state,
        ...action.payload
      }
    }

    default:
      return state;
  }
};

export default Products;
