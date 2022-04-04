import axios from 'axios';
import { notification } from 'antd';

export const getCreditCards = () => (dispatch, getState) => {
  const { currentUser: {authToken}, creditCard: { pagination } } = getState();

  dispatch({ type: 'FETCHING_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/credit_card/all/?pagenum=${pagination.page_num}&perpage=${pagination.per_page}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: cards, count: total } = data || {};
      return dispatch({ type: 'FETCHING_CREDIT_CARD_SUCCESS', payload: { cards, total } })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Credit Cards FAILED',
      description: error.message || 'Fetching Data Failed',
      top: 65
    })
    dispatch({ type: 'FETCHING_CREDIT_CARD_FAILED' })
    return { error }
  })
}


export const getAssociatedCreditCards = () => (dispatch, getState) => {
  const { currentUser: {authToken}, creditCard: { pagination } } = getState();

  dispatch({ type: 'FETCHING_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/credit_card/names`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: cards, count: total } = data || {};
      return dispatch({ type: 'FETCHING_CREDIT_CARD_SUCCESS', payload: { cards, total } })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Credit Cards FAILED',
      description: error.message || 'Fetching Data Failed',
      top: 65
    })
    dispatch({ type: 'FETCHING_CREDIT_CARD_FAILED' })
    return { error }
  })
}



export const addCreditCard = (values) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  const { cardHolderName, cardNo, cardCVC, cardExpiryDate, addressId } = values;
  const settledValues = { cardHolderName, encryptedData: JSON.stringify({ cardNo, cardCVC, cardExpiryDate }), addressId };

  dispatch({ type: 'ADDING_CREDIT_CARD_REQUEST' });
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/credit_card/add`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    data: {
      ...settledValues
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'ADDING_CREDIT_CARD_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Adding Credit Card FAILED',
      description: error.message || 'Adding Credit Card Failed',
      top: 65
    })
    dispatch({ type: 'ADDING_CREDIT_CARD_FALSE' })
    return { error }
  })
}

export const updateCreditCard = (values) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'UPDATING_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'PUT',
    url: `${process.env.AO_API_URL}/credit_card/update/${values.id}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    data: {
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATING_CREDIT_CARD_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Updating Credit Card FAILED',
      description: error.message || 'Updating Credit Card Failed',
      top: 65
    })
    dispatch({ type: 'UPDATING_CREDIT_CARD_FALSE' })
    return { error }
  })
}

export const setDefaultCreditCard = (id) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'SET_DEFAULT_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/credit_card/set_default/${id}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'SET_DEFAULT_CREDIT_CARD_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Set Default Credit Card FAILED',
      description: error.message || 'Set Default Credit Card Failed',
      top: 65
    })
    dispatch({ type: 'SET_DEFAULT_CREDIT_CARD_FALSE' })
    return { error }
  })
}


export const deleteCreditCard = (cardId) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'DELETE_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'DELETE',
    url: `${process.env.AO_API_URL}/credit_card/${cardId}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    }
  }).then(({ data }) => {
    if (data) {
      notification.success({
        message: 'Delete Credit Card',
        description: 'Successfully Deleted Credit Card',
        top: 65
      });
      return dispatch({ type: 'DELETE_CREDIT_CARD_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'Deleting Card FAILED',
      description: error.message || 'Deleting Card Failed',
      top: 65
    });
    dispatch({ type: 'DELETE_CREDIT_CARD_FALSE' });
    return { error };
  });
}

export const getAddresses = () => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'FETCHING_ADDRESS_REQUEST' })
  return axios({
    method: 'GET',
    url: `${process.env.AO_API_URL}/address/all`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
  }).then(({ data }) => {
    if (data) {
      const { getRes: addresses } = data || {};
      return dispatch({ type: 'FETCHING_ADDRESS_SUCCESS', payload: { addresses } })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Credit Cards FAILED',
      description: error.message || 'Fetching Data Failed',
      top: 65
    })
    dispatch({ type: 'FETCHING_ADDRESS_FAILED' })
    return { error }
  })
}

export const addAddress = (values) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'CREATING_ADDRESS_REQUEST' })
  return axios({
    method: 'POST',
    url: `${process.env.AO_API_URL}/address/add`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    data: {
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'CREATING_ADDRESS_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Adding Address FAILED',
      description: error.message || 'Adding Address Failed',
      top: 65
    })
    dispatch({ type: 'CREATING_ADDRESS_FALSE' })
    return { error }
  })
}

export const updateAddress = (values) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'UPDATING_ADDRESS_REQUEST' })
  return axios({
    method: 'PUT',
    url: `${process.env.AO_API_URL}/address/update/${values.id}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    data: {
      ...values
    }
  }).then(({ data }) => {
    if (data) {
      return dispatch({ type: 'UPDATING_ADDRESS_SUCCESS' })
    }
  }).catch((error) => {
    notification.error({
      message: 'Updating Address FAILED',
      description: error.message || 'Updating Address Failed',
      top: 65
    })
    dispatch({ type: 'UPDATING_ADDRESS_FALSE' })
    return { error }
  })
}

export const deleteAddress = (addressId) => (dispatch, getState) => {
  const { authToken } = getState().currentUser;

  dispatch({ type: 'DELETE_ADDRESS_REQUEST' })
  return axios({
    method: 'DELETE',
    url: `${process.env.AO_API_URL}/address/${addressId}`,
    headers: {
      'Authorization': `Bearer ${authToken}`
    },
    // data: {
    //   userId: id,
    //   ...values
    // }
  }).then(({ data }) => {
    if (data) {
      notification.success({
        message: 'Delete Address',
        description: 'Successfully Delete Address',
        top: 65
      });
      return dispatch({ type: 'DELETE_ADDRESS_SUCCESS' });
    }
  }).catch((error) => {
    notification.error({
      message: 'Adding Address FAILED',
      description: error.message || 'Adding Address Failed',
      top: 65
    });
    dispatch({ type: 'DELETE_ADDRESS_FALSE' });
    return { error };
  });
}

export const setPageNum = (page_num) => (dispatch) => {
  dispatch({ type: 'SET_CREDIT_CARD_PAGE_NO', payload: { page_num } })
}

export const setPerPage = (per_page) => (dispatch) => {
  dispatch({ type: 'SET_CREDIT_CARD_PER_PAGE', payload: { per_page } })
}
