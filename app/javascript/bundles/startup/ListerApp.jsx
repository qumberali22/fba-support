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
import ListingSkuContainer from '../containers/lister/ListingSkuContainer'

// See documentation for https://github.com/reactjs/react-redux.
// This is how you get props from the Rails view into the redux store.
// This code here binds your smart component to the redux store.

const url = new URL(window.location.href);
const pathname = url.pathname;
let urlPath = '';
(
  pathname === '/react/lister/upload' || pathname === '/react/lister/profitable_matches' ||
  pathname === '/react/lister/approve_matches' || pathname === '/react/lister/listing_sku' ||
  pathname === '/react/lister/restricted_brands' ||
  pathname === '/react/drop-ships/upload'
  // || pathname === '/react/lister/inventory'
) && (urlPath = pathname)

const splitUrlTabs = pathname.split('/');
class InvoicesApp extends React.Component {
  state = {
    activeTab: (this.props?.currentUser.id == 5 && splitUrlTabs[2] !== 'lister') ? 'approve_matches' : splitUrlTabs[2] !== 'lister' || (splitUrlTabs[2] === 'lister' && splitUrlTabs[3] === 'upload') ? 'feed' : splitUrlTabs[3]
  }

  getContainer = () => {
    const { activeTab } = this.state;
    const { walmart_consumer_key, walmart_secret_key, id } = this.props?.currentUser || {};
    // if (activeTab === 'inventory') return <InventoryContainer key='5' />;

    if (activeTab === 'approve_matches') {
      if (id == 5) {
        return <ApproveMatches key='3' />
      }
      else {
        window.location = "https://www.sales.support/react/catalog_jobs"
      }
    }
    else if (activeTab === 'listing_sku') {
      if (id == 5) {
        return <ListingSkuContainer key='6' />
      }
      else {
        window.location = "https://www.sales.support/react/catalog_jobs"
      }
    }
    else if (walmart_consumer_key && walmart_secret_key) {
      if (activeTab === 'feed') return <InvoicesContainer key='1' />;
      if (activeTab === 'profitable_matches') return <ProfitableMatches key='2' />;
      if (activeTab === 'restricted_brands') return <RestrictedBrands key='4' />;
    }
    else {
      window.location = "https://sales.support/profile#edit-walmart-credentials"
      // window.location = "http://localhost:3000/profile#edit-walmart-credentials"
    }
  }

  render() {
    const { activeTab } = this.state;
    const activeStyle = { backgroundColor: '#23b7e5', color: 'white' };
    return (
      <Provider store={configureStore(this.props)}>
        <BrowserRouter>
          <Switch>
            <Route exact path={urlPath} render={() =>
              <div id='lister-tabs' style={{ height: '100%' }}>
                <PageHeader
                  style={{ height: '54px', width: '103%', marginLeft: '-20px', backgroundColor: '#d5dbe3' }}
                  title={<div style={{ paddingLeft: 5 }}>PLEASE USE THIS PAGE TO CREATE LISTINGS FOR AMAZON OR/AND WALMART!</div>}
                  extra={
                    <div>
                      <Button.Group value='feed' onClick={(e) => this.setState({ activeTab: e.target.value })}>
                        <Button style={activeTab === 'feed' ? activeStyle : {}} value="feed">Feed</Button>
                        <Button style={activeTab === 'profitable_matches' ? activeStyle : {}} value="profitable_matches">Profitable Matches</Button>
                        {this.props?.currentUser?.id == 5 && <Button style={activeTab === 'approve_matches' ? activeStyle : {}} value="approve_matches">Approve Matches</Button>}
                        {this.props?.currentUser?.id == 5 && <Button style={activeTab === 'listing_sku' ? activeStyle : {}} value="listing_sku">Loading SKUs</Button>}
                        {/* <Button style={activeTab === 'inventory' ? activeStyle : {}} value="inventory">Inventory</Button> */}
                        <Button style={activeTab === 'restricted_brands' ? activeStyle : {}} value="restricted_brands">Restricted Brands</Button>
                      </Button.Group>
                    </div>
                  }
                />
                <div>(To create listings, you need to add the URL for the listing you want to create on Amazon or Walmart. Download sample file)</div>
                <div style={{ height: "calc(100% - 70px)" }}>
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
