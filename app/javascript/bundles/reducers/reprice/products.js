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
  allExistingProducts: 0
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
      const strategiesNames = strategies.map((strg) => strg.name);
      return {
        ...state,
        fetching: false,
        strategies,
        strategiesNames
      };
    }
    case 'GET_STRATEGIES_FOR_DROPDOWN_FAILED': {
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

    default:
      return state;
  }
};

export default Products;
