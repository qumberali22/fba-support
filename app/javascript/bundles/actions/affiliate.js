import axios from "axios";
import { findIndex, round, extend } from "lodash";
import { notification } from "antd";

export const getUsers = () => (dispatch, getState) => {
  const { pageSize, pageNumber } = getState().affiliate.pagination;
  const { filters, sortOptions, affiliate_manager_id, userGridDateRange } = getState().affiliate;
  dispatch({ type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_REQUEST" });

  const { startDate, endDate } = userGridDateRange;

  let params = {};
  let url = '/api/v2/affiliates/all_affiliates';
  if (affiliate_manager_id) {
    extend(params, {
      affiliate_manager_id,
      page: pageNumber || 1,
      per_page: pageSize || 25,
      filters_hash: {
        filters: filters || [],
        sortOptions: sortOptions || {},
      },
      start_date: startDate.format("DD/MM/YYYY"),
      end_date: endDate.format("DD/MM/YYYY"),
    })
    url = `/api/v2/affiliates`
  }

  return axios({
    method: "get",
    url,
    params
  })
    .then(({ data }) => {
      const { status, message } = data;
      if (status === 404) {
        notification.error({
          message: "GET USERS",
          description: message,
          top: 65,
        });
        return dispatch({ type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_FAILED" });
      }

      return dispatch({
        type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_SUCCESS",
        payload: data,
      });
    })
    .catch((error) => {
      notification.error({
        message: "GET USERS",
        description: error.message,
        top: 65,
      });
      return dispatch({ type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_FAILED" });
    });
};

export const getUsersForFilter = (isOwner) => (dispatch, getState) => {
  const { affiliate_manager_id } = getState().affiliate;
  dispatch({ type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_REQUEST" });

  let params = {};
  let url = '/api/v2/affiliates/all_affiliates';
  if (affiliate_manager_id || !isOwner) {
    url = '/api/v2/affiliates/affiliate_users'
    extend(params, {
      affiliate_manager_id
    })
  }

  return axios({
    method: "get",
    url,
    params
  })
    .then(({ data }) => {

      const { status, message } = data;
      if (status === 404) {
        notification.error({
          message: "GET USERS",
          description: message,
          top: 65,
        });
        return dispatch({ type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_FAILED" });
      }

      if (affiliate_manager_id || !isOwner) {
        const { affiliate_users } = data || {}
        return dispatch({
          type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_SUCCESS",
          payload: { users: affiliate_users },
        });
      }

      return dispatch({
        type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_SUCCESS",
        payload: data,
      });
    })
    .catch((error) => {
      notification.error({
        message: "GET USERS",
        description: error.message,
        top: 65,
      });
      return dispatch({ type: "GET_AFFILIATE_USERS_FOR_ADMIN_DASHBOARD_FAILED" });
    });
};

export const setPageNumber = (pageNumber) => (dispatch) => {
  dispatch({ type: "SET_PAGINATION_ADMIN_USERS", payload: { pageNumber } });
};

export const setPageSize = (pageSize) => (dispatch) => {
  dispatch({ type: "SET_PAGINATION_ADMIN_USERS", payload: { pageSize } });
};

export const setAffiliateManagerId = (affiliate_manager_id) => (dispatch) => {
  dispatch({ type: "SET_AFFILIATE_ID", payload: { affiliate_manager_id } });
};

export const getAffiliateGraphData = (id) => (dispatch) => {
  dispatch({ type: "GET_AFFILIATES_GRAPH_DATA_REQUEST" });

  return axios({
    method: "get",
    url: `/api/v2/affiliates/${id}/affiliate_manager_graph_data`,
  })
    .then(({ data }) => {
      const {
        success,
        message,
        total_count,
        active_count,
        inactive_count,
        avg_units_sold,
        avg_profit,
        sales_data,
      } = data;

      const affiliateStatsObj = {
        total_count,
        active_count,
        inactive_count,
        avg_units_sold,
        avg_profit: avg_profit
          ? `$${round(avg_profit, 2).toFixed(2)}`
          : "$0.00",
      };
      if (success) {
        return dispatch({
          type: "GET_AFFILIATES_GRAPH_DATA_SUCCESS",
          payload: { affiliateStatsObj, sales_data },
        });
      }
      notification.error({
        message: "GET GRAPH DATA",
        description: message,
        top: 65,
      });
      return dispatch({ type: "GET_AFFILIATES_GRAPH_DATA_FAILED", success });
    })
    .catch((error) => {

      const { response } = error || {}
      const { data } = response || {}
      const { message } = data || {}

      notification.error({
        message: "GET GRAPH DATA",
        description: message || error.message,
        top: 65,
      });
      return dispatch({ type: "GET_AFFILIATES_GRAPH_DATA_FAILED" });
    });
};

export const setKeywordFilter = (keyword) => (dispatch, getState) => {
  const { filters } = getState().affiliate;

  const filterIndex = findIndex(filters, { field: "keyword" });
  if (filterIndex === -1) {
    if (keyword) {
      filters.push({
        field: "keyword",
        operator: "contains",
        value: keyword,
      });
    }
  } else if (keyword) {
    filters[filterIndex].value = keyword;
  } else {
    filters.splice(filterIndex, 1);
  }

  dispatch({ type: "SET_FILTERS_ADMIN", payload: { filters } });
};

export const setSortOptions = (sortOptions) => (dispatch) => {
  dispatch({ type: 'SET_SORT_OPTIONS_ADMIN_USERS', payload: { sortOptions } });
};

export const getAllUsers = () => (dispatch) => {
  dispatch({
    type: "GET_ALL_USERS_REQUEST",
  });

  axios({
    method: "get",
    url: "/api/v2/users",
  })
    .then(({ data }) => {
      dispatch({
        type: "GET_ALL_USERS_SUCCESS",
        payload: data,
      });
    })
    .catch((error) => {
      dispatch({
        type: "GET_ALL_USERS_FAILED",
        payload: error,
      });
    });
};

export const getSaleStats = () => (dispatch, getState) => {
  dispatch({
    type: "GET_SALE_STATS_REQUEST",
  });
  const { dateRange, selectedUser } = getState().affiliate;
  const { startDate, endDate } = dateRange;

  axios({
    method: "get",
    url: "/api/v2/reports/sales_stats",
    params: {
      user_id: selectedUser,
      start_date: startDate.format("DD/MM/YYYY"),
      end_date: endDate.format("DD/MM/YYYY"),
    },
  })
    .then(({ data }) => {
      const { status, data: stats } = data;
      if (status !== 200) {
        return dispatch({
          type: "GET_SALE_STATS_FAILED",
          payload: "Operation did not perform successfully",
        });
      }

      dispatch({
        type: "GET_SALE_STATS_SUCCESS",
        payload: stats,
      });
    })
    .catch((error) => {
      dispatch({
        type: "GET_SALE_STATS_FAILED",
        payload: error,
      });
    });
};

export const setDateRange = (startDate, endDate) => (dispatch) => {
  dispatch({
    type: "SET_DATE_RANGE_FILTER",
    payload: {
      startDate,
      endDate,
    },
  });
};

export const setUserDateRangeFilter = (startDate, endDate) => (dispatch) => {
  dispatch({
    type: "SET_USERS_DATE_RANGE_FILTER",
    payload: {
      startDate,
      endDate,
    },
  });
};

export const getInventoryStats = () => (dispatch, getState) => {
  dispatch({
    type: "GET_INVENTORY_STATS_REQUEST",
  });
  const { selectedUser } = getState().affiliate;
  axios({
    method: "get",
    url: "/api/v2/seller_skus/inventories_stats",
    params: {
      user_id: selectedUser,
    },
  })
    .then(({ data }) => {
      const { status, data: stats } = data;
      if (status !== 200) {
        return dispatch({
          type: "GET_INVENTORY_STATS_FAILED",
          payload: "Operation did not perform successfully",
        });
      }

      dispatch({
        type: "GET_INVENTORY_STATS_SUCCESS",
        payload: stats,
      });
    })
    .catch((error) => {
      dispatch({
        type: "GET_INVENTORY_STATS_FAILED",
        payload: error,
      });
    });
};
export const percentageChange = (user_id, profit_percentage) => (dispatch) => {
  dispatch({
    type: "PROFIT_PERCENTAGE_REQUEST",
  });
  return axios({
    method: "patch",
    url: "/api/v2/affiliates/update_profit_percentage",
    params: {
      user_id,
      profit_percentage,
    },
  })
    .then(({ data }) => {
      const { success, message } = data;
      if (success) {
        return dispatch({
          type: "PROFIT_PERCENTAGE_SUCCESS",
          payload: message,
        });
      } else {
        return dispatch({
          type: "PROFIT_PERCENTAGE_FAILED",
        });
      }
    })
    .catch((error) => {
      return dispatch({
        type: "PROFIT_PERCENTAGE_FAILED",
        payload: error,
      });
    });
};

export const setSelectedUser = (value) => (dispatch) => {
  dispatch({
    type: "SET_SELECTED_USER",
    payload: value,
  });
};

export const getPoStats = () => (dispatch, getState) => {
  dispatch({
    type: "GET_PO_STATS_REQUEST",
  });
  const { selectedUser } = getState().affiliate;

  axios({
    method: "get",
    url: "/api/v2/reports/pending_pos_stats",
    params: {
      user_id: selectedUser,
    },
  })
    .then(({ data }) => {
      const { status, data: stats } = data;
      if (status !== 200) {
        return dispatch({
          type: "GET_PO_STATS_FAILED",
          payload: "Operation did not perform successfully",
        });
      }

      dispatch({
        type: "GET_PO_STATS_SUCCESS",
        payload: stats,
      });
    })
    .catch((error) => {
      dispatch({
        type: "GET_PO_STATS_FAILED",
        payload: error,
      });
    });
};

export const getArrivedShipmentGraphData = () => (dispatch, getState) => {
  dispatch({
    type: 'GET_ARRIVED_SHIPMENT_GRAPH_DATA_REQUEST'
  });
  axios({
    method: 'get',
    url: '/api/v2/dashboard/arrived_shipments_units_graph'
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_ARRIVED_SHIPMENT_GRAPH_DATA_SUCCESS',
        payload: data
      });
    })
    .catch((error) => {
      dispatch({
        type: 'GET_ARRIVED_SHIPMENT_GRAPH_DATA_FAILED',
        payload: error
      });
    });
};

export const getShippedShipmentGraphData = () => (dispatch, getState) => {
  dispatch({
    type: 'GET_SHIPPED_SHIPMENT_GRAPH_DATA_REQUEST'
  });
  axios({
    method: 'get',
    url: '/api/v2/dashboard/shipped_shipments_units_graph'
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_SHIPPED_SHIPMENT_GRAPH_DATA_SUCCESS',
        payload: data
      });
    })
    .catch((error) => {
      dispatch({
        type: 'GET_SHIPPED_SHIPMENT_GRAPH_DATA_FAILED',
        payload: error
      });
    });
};

export const getDashboardSummaryData = () => (dispatch, getState) => {
  dispatch({
    type: 'GET_DASHBOARD_SUMMARY_DATA_REQUEST'
  });
  axios({
    method: 'get',
    url: '/api/v2/dashboard/dashboard_summary_for_current_user'
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_DASHBOARD_SUMMARY_DATA_SUCCESS',
        payload: data
      });
    })
    .catch((error) => {
      dispatch({
        type: 'GET_DASHBOARD_SUMMARY_DATA_FAILED',
        payload: error
      });
    });
};

export const getSummaryDataForPanel = () => (dispatch, getState) => {
  dispatch({
    type: 'GET_SUMMARY_DATA_FOR_PANEL_REQUEST'
  });
  axios({
    method: 'get',
    url: '/api/v2/dashboard/summary_for_panel'
  })
    .then(({ data }) => {
      dispatch({
        type: 'GET_SUMMARY_DATA_FOR_PANEL_SUCCESS',
        payload: data
      });
    })
    .catch((error) => {
      dispatch({
        type: 'GET_SUMMARY_DATA_FOR_PANEL_FAILED',
        payload: error
      });
    });
};
