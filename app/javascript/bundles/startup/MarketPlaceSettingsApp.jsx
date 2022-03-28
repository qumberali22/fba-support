import React from 'react';
import { Provider } from 'react-redux';
import configureStore from '../store/marketPlaceSettingsStore';
import MarketPlaceSettingsContainer from '../containers/marketPlaceSettingsContainer';

function MarketPlaceSettingsApp(props) {
  return (
    <Provider store={configureStore(props)}>
      <MarketPlaceSettingsContainer {...props} />
    </Provider>
  );
}

export default MarketPlaceSettingsApp;
