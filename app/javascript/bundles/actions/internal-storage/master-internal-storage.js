import axios from 'axios';

export const getFbaremovalshipments = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().fbaremovalshipments.pagination;
  const { filters, sortOptions } = getState().fbaremovalshipments;
  dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_REQUEST' });

  axios({
    method: 'get',
    url: '/api/v2/fba_removal_shipments/get_records',
    params: {
      filters_hash: {
        pageNumber: (pageNumber || 1),
        limit: (pageSize || 25),
        filters: (filters || []),
        sortOptions: (sortOptions || {})
      }
    }
  }).then(({ data }) => {
    return dispatch({ type: 'GET_FBA_REMOVAL_SHIPMENT_SUCCESS', payload: data });
  });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FBA_REMOVAL_SHIPMENTS', payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: 'SET_PAGINATION_FBA_REMOVAL_SHIPMENTS', payload: { pageSize } });
};
