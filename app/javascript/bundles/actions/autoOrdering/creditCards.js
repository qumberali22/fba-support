import axios from 'axios';
import { notification } from 'antd';

export const getCreditCards = () => (dispatch, getState) => {
  // const { pagination, search_term } = getState().profitableMatches;
  dispatch({ type: 'FETCHING_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'GET',
    url: `http://localhost:4000/api/v1/credit_card/all`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    }
  }).then(({ data }) => {
    if (data) {
      const { getRes: cards } = data || {};
      return dispatch({ type: 'FETCHING_CREDIT_CARD_SUCCESS', payload: { cards, total: cards.length } })
    }
  }).catch((error) => {
    notification.error({
      message: 'FETCHING Credit Cards FAILED',
      description: error.message || 'Fetching Data Failed',
      top: 65
    })
    dispatch({ type: 'FETCHING_CREDIT_CARD_FALSE' })
    return { error }
  })
}

export const addCreditCard = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;
  const { cardHolderName, cardNo, cardCVC, cardExpiryDate, addressId } = values;
  const settledValues = { cardHolderName, encryptedData: JSON.stringify({ cardNo, cardCVC, cardExpiryDate }), addressId };

  dispatch({ type: 'ADDING_CREDIT_CARD_REQUEST' });
  return axios({
    method: 'POST',
    url: `http://localhost:4000/api/v1/credit_card/add`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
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
  const { id } = getState().currentUser;
  dispatch({ type: 'UPDATING_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'PUT',
    url: `http://localhost:4000/api/v1/credit_card/update/${values.id}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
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

export const deleteCreditCard = (cardId) => (dispatch, getState) => {
  dispatch({ type: 'DELETE_CREDIT_CARD_REQUEST' })
  return axios({
    method: 'DELETE',
    url: `http://localhost:4000/api/v1/credit_card/${cardId}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    // data: {
    //   userId: id,
    //   ...values
    // }
  }).then(({ data }) => {
    console.log({ del: data });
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
  dispatch({ type: 'FETCHING_ADDRESS_REQUEST' })
  return axios({
    method: 'GET',
    url: `http://localhost:4000/api/v1/address/all`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    // params: {
    //   per_page: per_page || 25,
    //   page: page_num || 1,
    //   search_term: search_term || ''
    // }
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
    dispatch({ type: 'FETCHING_ADDRESS_FALSE' })
    return { error }
  })
}

export const addAddress = (values) => (dispatch, getState) => {
  const { id } = getState().currentUser;
  dispatch({ type: 'CREATING_ADDRESS_REQUEST' })
  return axios({
    method: 'POST',
    url: `http://localhost:4000/api/v1/address/add`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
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
  const { id } = getState().currentUser;
  dispatch({ type: 'UPDATING_ADDRESS_REQUEST' })
  return axios({
    method: 'PUT',
    url: `http://localhost:4000/api/v1/address/update/${values.id}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    data: {
      userId: id,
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
  const { id } = getState().currentUser;
  dispatch({ type: 'DELETE_ADDRESS_REQUEST' })
  return axios({
    method: 'DELETE',
    url: `http://localhost:4000/api/v1/address/${addressId}`,
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJlbWFpbCI6ImFiY0BxYmF0Y2guY29tIiwicGFzc3dvcmQiOiIxMjM0NTY3ODkiLCJpYXQiOjE2MTYxNTQ4MzF9.OuhZjwJGfqdIACvgJPNQZw1Eql70VHf_3v1HPklfSj0`
    },
    // data: {
    //   userId: id,
    //   ...values
    // }
  }).then(({ data }) => {
    console.log({ del: data });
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

// export const getPreSignedUrl = (file_name, uploadedItems) => (dispatch) => {
//   dispatch({ type: 'GET_PRESIGNED_URL' });
//   return axios({
//     method: 'GET',
//     url: '/api/v2/pos/presiged_url',
//     params: {
//       file_name
//     }
//   }).then(({ data }) => {
//     if (data) {
//       const { url } = data || {};
//       uploadToS3({ url, uploadedItems }).then((res) => {
//         notification.success({
//           message: 'UPLOAD TO S3 SUCCESSFULL',
//           description: 'Uploading To s3 Successfull',
//           top: 65
//         });
//       })
//       return { url };
//     }
//   }).catch((error) => {
//     dispatch({ type: 'GET_PRESIGNED_URL_FAILED' });
//     return { error }
//   })
// }

// const uploadToS3 = ({ url, uploadedItems }) => {
//   return axios({
//     method: 'PUT',
//     url,
//     headers: {
//       'Content-Type': 'application/json'
//     },
//     data: JSON.stringify(uploadedItems)
//   }).then(({ data }) => {
//     if (data) {
//       return data
//     } else {
//       return;
//     }
//   }).catch((error) => {
//     notification.error({
//       message: 'UPLOADING TO S3',
//       description: error.message || 'Uploading to s3 Failed'
//     });
//     return { error }
//   })
// }

// export const saveToDataBase = (url, uploadType) => (dispatch, getState) => {
//   return axios({
//     method: 'POST',
//     url: '/api/v2/file_uploads/potential_matches',
//     data: {
//       url: url,
//       source_type: uploadType
//     }
//   }).then(({ data }) => {
//     const { message, success } = data || {}
//     if (success) {
//       return dispatch({ type: 'GET_PRESIGNED_URL_SUCCESS', payload: success });
//     } else {
//       notification.error({
//         message: 'URL SAVED IN DATABASE FAILED',
//         description: message || 'Url Saved in Database Failed',
//         top: 65
//       });
//       return dispatch({ type: 'GET_PRESIGNED_URL_FAILED', payload: success });
//     }
//   }).catch((error) => {
//     notification.error({
//       message: 'URL SAVED IN DATABASE FAILED',
//       description: error.message || 'Url Saved in Database Failed',
//       top: 65
//     });
//     dispatch({ type: 'GET_PRESIGNED_URL_FAILED' });
//   })
// }
// export const approve = ({ match_id, id, destination_identifier }) => (dispatch) => {

//   dispatch({ type: 'APPROVE_REQUEST' })
//   return axios({
//     method: 'POST',
//     url: `${process.env.LISTER_BASE_URL}/api/potential_matches/${id}/approve`,
//     headers: {
//       'Authorization': process.env.LISTER_AUTH_TOKEN
//     },
//     data: {
//       match_id,
//       destination_identifier
//     }
//   }).then(({ data }) => {
//     const { success, message, data: returnedData } = data || {}
//     if (success) {
//       return dispatch({ type: 'APPROVE_REQUEST_SUCCESS', payload: { returnedData } })
//     }
//   }).catch((error) => {
//     notification.error({
//       message: 'APPROVE REQUEST FAILED',
//       description: error.message || 'Cannot Approve',
//       top: 65
//     });
//     return dispatch({ type: 'APPROVE_REQUEST_FAILED', payload: { error } })
//   })
// }

// export const disapprove = ({ match_id, id }) => (dispatch) => {
//   dispatch({ type: 'DIS-APPROVE_REQUEST' })
//   return axios({
//     method: 'POST',
//     url: `${process.env.LISTER_BASE_URL}/api/potential_matches/${id}/disapprove`,
//     headers: {
//       'Authorization': process.env.LISTER_AUTH_TOKEN
//     },
//     data: {
//       match_id
//     }
//   }).then(({ data }) => {
//     const { success, message, data: returnedData } = data || {}
//     if (success) {
//       return dispatch({ type: 'DIS-APPROVE_REQUEST_SUCCESS', payload: { returnedData } })
//     }
//   }).catch((error) => {
//     notification.error({
//       message: 'APPROVE REQUEST FAILED',
//       description: error.message || 'Cannot Approve',
//       top: 65
//     });
//     return dispatch({ type: 'DIS-APPROVE_REQUEST_FAILED', payload: { error } })
//   })
// }

// export const changePageSize = (per_page) => (dispatch) => {
//   dispatch({ type: 'CHANGE_PER_PAGE', payload: { per_page } })
// }
// export const changePage = (page_num) => (dispatch) => {
//   dispatch({ type: 'CHANGE_PAGE_NUM', payload: { page_num } })
// }

// export const setSuggestionMatches = (matches) => (dispatch) => {
//   dispatch({ type: 'SET_SUGGESTION_MATCHES', payload: matches })
// }
// export const clearSuggestionMatches = () => (dispatch) => {
//   dispatch({ type: 'CLEAR_SUGGESTION_MATCHES' })
// }

// export const keywordFilter = (value) => (dispatch) => {
//   dispatch({ type: 'SET_FILTER', payload: { search_term: value } })
// }
