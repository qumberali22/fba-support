import React from "react";
import { Provider } from "react-redux";
import { BrowserRouter, Route, Switch } from "react-router-dom";
import IncommingPOsContainer from "../containers/incommingPOs/incommingPOs";
import configureStore from "../store/incommingPOs";
import { PersistGate } from "redux-persist/integration/react";
import { persistStore } from "redux-persist"

const IncommingPOs = (props) => {

  let persistor = persistStore(configureStore(props));
  return (
    <Provider store={configureStore(props)}>
      <PersistGate loading={null} persistor={persistor}>
        <BrowserRouter>
          <Switch>
            <Route exact path="/react/incomming_pos" component={IncommingPOsContainer} />
          </Switch>
        </BrowserRouter>
      </PersistGate>
    </Provider>
  )
};

export default IncommingPOs;
