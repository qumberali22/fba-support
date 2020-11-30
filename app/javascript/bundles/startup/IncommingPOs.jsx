import React from 'react';
import {Provider} from 'react-redux';
import {BrowserRouter, Route, Switch} from 'react-router-dom';
import IncommingPOsContainer from '../containers/incommingPOs/incommingPOs';
import configureStore from '../store/incommingPOs';            

const IncommingPOs = (props) => (
    <Provider store={configureStore(props)}>
        <BrowserRouter>
            <Switch>
                <Route exact path="/react/incomming_pos" component={IncommingPOsContainer}/>
            </Switch>
        </BrowserRouter>
    </Provider>
)

export default IncommingPOs;