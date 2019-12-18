import React from 'react';
import { Provider } from 'react-redux';

import configureStore from '../../store/admin/adminUsers';
import AdminUsersContainer from '../../containers/admin/usersContainer';

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
const AdminUsersApp = (props) => (
  <Provider store={configureStore(props)}>
    <AdminUsersContainer />
  </Provider>
);

export default AdminUsersApp;
