import React from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter, Route, Switch } from 'react-router-dom';
import { PageHeader, Button } from 'antd';
import configureStore from '../store/listerStore';
import InvoicesContainer from '../containers/lister/ListerContainer';
import InventoryContainer from '../containers/lister/listerInventoryContainer';
import ProfitableMatches from '../containers/lister/ProfitableMatches'
import RestrictedBrands from '../containers/lister/RestrictedBrands'
import ApproveMatches from '../containers/lister/ApproveMatches'

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.
class InvoicesApp extends React.Component {
  state = {
    activeTab: 'feed'
  }

  getContainer = () => {
    const { activeTab } = this.state;
    if (activeTab === 'feed') return <InvoicesContainer key='1' />;
    if (activeTab === 'profitable_matches') return <ProfitableMatches key='2' />;
    if (activeTab === 'approve_matches') return <ApproveMatches key='3' />;
    if (activeTab === 'restricted_brands') return <RestrictedBrands key='4' />;
    if (activeTab === 'inventory') return <InventoryContainer key='5' />;
  }

  render() {
    const { activeTab } = this.state;
    const activeStyle = { backgroundColor: '#23b7e5', color: 'white' };
    return (
      <Provider store={configureStore(this.props)}>
        <BrowserRouter>
          <Switch>
            <Route exact path="/react/drop-ships/upload" render={() =>
              <div id='lister-tabs' style={{ height: '100%' }}>
                <PageHeader
                  style={{ height: '54px', width: '103%', marginLeft: '-20px', backgroundColor: '#d5dbe3' }}
                  title={<div style={{ paddingLeft: 10 }}>Walmart</div>}
                  extra={
                    <div>
                      <Button.Group value='feed' onClick={(e) => this.setState({ activeTab: e.target.value })}>
                        <Button style={activeTab === 'feed' ? activeStyle : {}} value="feed">Feed</Button>
                        <Button style={activeTab === 'profitable_matches' ? activeStyle : {}} value="profitable_matches">Profitable Matches</Button>
                        {this.props?.currentUser?.is_owner && <Button style={activeTab === 'approve_matches' ? activeStyle : {}} value="approve_matches">Approve Matches</Button>}
                        {/* <Button style={activeTab === 'inventory' ? activeStyle : {}} value="inventory">Inventory</Button> */}
                        <Button style={activeTab === 'restricted_brands' ? activeStyle : {}} value="restricted_brands">Restricted Brands</Button>
                      </Button.Group>
                    </div>
                  }
                />
                <div style={{ height: "calc(100% - 43px)" }}>
                  {this.getContainer()}
                </div>
              </div>
            } />
          </Switch>
        </BrowserRouter>
      </Provider>
    );
  }
}

export default InvoicesApp;
