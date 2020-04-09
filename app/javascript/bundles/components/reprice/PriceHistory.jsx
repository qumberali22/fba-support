import React from 'react';
import { Tooltip, List, PageHeader, Avatar, Row, Col, Drawer, Divider, Button, Pagination, Card, Statistic, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';
import moment from 'moment';

import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

const REPRICE_CHANGE_TREE_CODES = {
  onlyLowest: {
    default: 1,
    belowMinimum: {
      dontReprice: 2,
      setMinimum: 3,
      byCompetition: 4
    },
    aboveMaximum: {
      dontReprice: 5,
      setMaximum: 6,
      byCompetition: 7
    },
    noCompetitor: {
      dontReprice: 8,
      setMaximum: 9,
      byCompetition: 10
    },
    ifYouAreOnlySeller: {
      dontReprice: 70,
      setMaximum: 71,
    }
  },
  onlyBuyBox: {
    default: 11,
    belowMinimum: {
      dontReprice: 12,
      setMinimum: 13,
      byCompetition: 14
    },
    aboveMaximum: {
      dontReprice: 15,
      setMaximum: 16,
      byCompetition: 17
    },
    noCompetitor: {
      dontReprice: 18,
      setMaximum: 19,
      byCompetition: 20
    },
    ifYouAreOnlySeller: {
      dontReprice: 72,
      setMaximum: 73,
    }
  },
  buyBoxThenLowest: {
    onlyBuyBox: {
      default: 21,
      belowMinimum: {
        dontReprice: 22,
        setMinimum: 23,
        byCompetition: 24
      },
      aboveMaximum: {
        dontReprice: 25,
        setMaximum: 26,
        byCompetition: 27
      },
      noCompetitor: {
        dontReprice: 28,
        setMaximum: 29,
        byCompetition: 30
      },
      ifYouAreOnlySeller: {
        dontReprice: 74,
        setMaximum: 75,
      }
    },
    onlyLowest: {
      default: 31,
      belowMinimum: {
        dontReprice: 32,
        setMinimum: 33,
        byCompetition: 34
      },
      aboveMaximum: {
        dontReprice: 35,
        setMaximum: 36,
        byCompetition: 37
      },
      noCompetitor: {
        dontReprice: 38,
        setMaximum: 39,
        byCompetition: 40
      },
      ifYouAreOnlySeller: {
        dontReprice: 76,
        setMaximum: 77,
      }
    }
  },
  lowestThenBuyBox: {
    onlyBuyBox: {
      default: 41,
      belowMinimum: {
        dontReprice: 42,
        setMinimum: 43,
        byCompetition: 44
      },
      aboveMaximum: {
        dontReprice: 45,
        setMaximum: 46,
        byCompetition: 47
      },
      noCompetitor: {
        dontReprice: 48,
        setMaximum: 49,
        byCompetition: 50
      },
      ifYouAreOnlySeller: {
        dontReprice: 78,
        setMaximum: 79,
      }
    },
    onlyLowest: {
      default: 51,
      belowMinimum: {
        dontReprice: 52,
        setMinimum: 53,
        byCompetition: 54
      },
      aboveMaximum: {
        dontReprice: 55,
        setMaximum: 56,
        byCompetition: 57
      },
      noCompetitor: {
        dontReprice: 58,
        setMaximum: 59,
        byCompetition: 60
      },
      ifYouAreOnlySeller: {
        dontReprice: 80,
        setMaximum: 81,
      }
    }
  },
  buyBoxWinner: {
    dontReprice: 61,
    byCompetition: {
      competitionBelowBuyBoxExists: 62,
      competitionBelowBuyBoxNotExists: 63
    },
    ifYouAreOnlySeller: {
      dontReprice: 82,
      setMaximum: 83,
    }
  },
  productOutOfStockSetMaximum: 64,
  setToMinimum: 65,
  setToMaximum: 66,
  setToMaximumForSleepMode: 67,
};
const REPRICE_MAPPING = {
  buyBoxThenLowest: 'Competition type buybox then lowest',
  lowestThenBuyBox: 'Competition type lowest then buybox',
  onlyBuyBox: 'Competition type BuyBox',
  onlyLowest: 'Competition type Lowest',
  default: 'Price calculation according to Strategy',
  belowMinimum: 'Competitor price is below minimum',
  aboveMaximum: 'Competitor price is above maximum',
  noCompetitor: 'No competitor found',
  ifYouAreOnlySeller: 'You are only seller',
  dontReprice: 'Do not reprice',
  setMinimum: 'Set price to minimum',
  setMaximum:  'Set price to maximum',
  byCompetition: 'Reprice by competiton',
  buyBoxWinner: 'You are buybox winner',
  competitionBelowBuyBoxExists: 'If offers below or equal buybox exist',
  competitionBelowBuyBoxNotExists: 'If offers below or equal buybox not exist',
  productOutOfStockSetMaximum: 'Set price to maximum because Out of stock',
  setToMinimum: 'Set price to minimum as price is below minimum',
  setToMaximum: 'Set price to maximum as price is above maximum',
  setToMaximumForSleepMode: 'set price to maximum during sleep mode of repricer'
}
let hash = [{
	"offers" : [
		{
			"sellerId" : "A3ID8N8ASRX3GC",
			"subCondition" : "new",
			"sellerFeedbackRating" : {
				"sellerPositiveFeedbackRating" : 85,
				"feedbackCount" : 157
			},
			"shippingTime" : {
				"minimumHours" : 0,
				"maximumHours" : 0,
				"availabilityType" : "NOW"
			},
			"listingPrice" : {
				"amount" : 8.59,
				"currencyCode" : "USD"
			},
			"shipping" : {
				"amount" : 0,
				"currencyCode" : "USD"
			},
			"isFulfilledByAmazon" : true,
			"isBuyBoxWinner" : false,
			"primeInformation" : {
				"isPrime" : true,
				"isNationalPrime" : true
			},
			"isFeaturedMerchant" : true,
			"shipsDomestically" : true,
			"landedPrice" : {
				"currencyCode" : "USD",
				"amount" : 8.59
			}
		},
		{
			"sellerId" : "A2FVWI1N0THHUF",
			"subCondition" : "new",
			"sellerFeedbackRating" : {
				"sellerPositiveFeedbackRating" : 82,
				"feedbackCount" : 159260
			},
			"shippingTime" : {
				"minimumHours" : 96,
				"maximumHours" : 120,
				"availabilityType" : "NOW"
			},
			"listingPrice" : {
				"amount" : 9.15,
				"currencyCode" : "USD"
			},
			"shipping" : {
				"amount" : 0,
				"currencyCode" : "USD"
			},
			"shipsFrom" : {
				"country" : "US",
				"state" : "IN"
			},
			"isFulfilledByAmazon" : false,
			"isBuyBoxWinner" : false,
			"primeInformation" : {
				"isPrime" : false,
				"isNationalPrime" : false
			},
			"isFeaturedMerchant" : true,
			"shipsDomestically" : true,
			"landedPrice" : {
				"currencyCode" : "USD",
				"amount" : 9.15
			}
		}
	],
	"userId" : "5e6651ad4388368051bd9e91",
	"asin" : "B001AZ71OW",
	"sellerSku" : "Phi_HUB18",
	"currentPrice" : 7.87,
	"newPrice" : 9.25,
	"minimumSellPrice" : 7,
	"maximumSellPrice" : 18,
	"strategyId" : "5e85b016f2bae419485e65a4",
	"changeType" : 31,
	"competitionInsights" : {
		"sellerId" : "A2FVWI1N0THHUF",
		"costPrice" : 9.15,
		"shippingCost" : 0,
		"isBuyBoxWinner" : false,
		"sellerRating" : 82,
		"isFeaturedMerchant" : true,
		"isFulfilledByAmazon" : false
	},
	"processingStartDate" : "2020-04-03T05:59:41.705Z",
	"processingEndDate" : "2020-04-03T05:59:41.946Z",
	"timeOfOfferChange" : "2020-04-03T05:59:21.068Z",
	"__v" : 0
}]

const getChangeType = (obj, endValue) => {
  const keys = Object.keys(obj);
  const totalKeys = keys.length;
  for (let i = 0; i < totalKeys; i += 1) {
    const key = keys[i];
    const v = obj[key];
    if (typeof v === 'object') {
      const childKey = getChangeType(v, endValue);
      if (childKey) {
        return (`${REPRICE_MAPPING[key]} , ${childKey}`);
      }
    } else if (v === endValue) {
      return REPRICE_MAPPING[key];
    }
  }
  return false;
}

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};


class PriceHistory extends React.Component {
  state = {
    isDrawerVisible: false,
    hashForDrawer: null
  }

  componentDidMount() {
    this.props.getPriceHistories();
  }

  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
    // }, {
    //   headerName: 'Name',
    //   field: 'name',
    //   filter: true,
    //   width: 600,
    //   cellRenderer: ({ value }) => value
    }, {
      headerName: 'Asin',
      field: 'asin',
      width: 180,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Current Price',
      field: 'currentPrice',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Change Price',
      width: 120,
      cellRendererFramework: ({ data }) => {
        const { currentPrice, newPrice } = data;
        return (<span>{this.formatAmount(newPrice - currentPrice)}</span>);
      }
    }, {
      headerName: 'New Price',
      field: 'newPrice',
      width: 110,
      cellRenderer: ({ value }) => this.formatAmount(value)
    }, {
      headerName: 'Change Type',
      field: 'changeType',
      width: 650,
      cellRendererFramework: ({ value }) => {
        return (
          <p>{getChangeType(REPRICE_CHANGE_TREE_CODES, value)}</p>
        )
      }
    }, {
      headerName: 'Last Modified',
      field: 'timeOfOfferChange',
      filter: true,
      width: 150,
      cellRenderer: ({ value }) => moment(value).format('LL')
    }, {
      headerName: "Actions",
      width: 120,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        return (
          <div style={{ textAlign: 'center' }}>
            <Tooltip placement='left' title='Detail'>
              <Button
                key='info'
                style={{ marginRight: 5 }}
                size='small'
                icon='info-circle'
                onClick={() => this.setState({ isDrawerVisible: true, hashForDrawer: data }) }
              />
            </Tooltip>
          </div>
        );
      },
    }
  ];

  viewDrawerForPriceHistoryDetail = () => {
    const { isDrawerVisible, hashForDrawer } = this.state;
    return hashForDrawer ? (
      <div>
        <Drawer
          title='Summary'
          width='50%'
          bodyStyle={{height:'calc(100% - 56px - 110px)'}}
          style={{marginTop:'55px'}}
          placement='right'
          closable={true}
          mask={true}
          onClose={this.clearLocalState}
          maskClosable={true}
          destroyOnClose={true}
          visible={isDrawerVisible}
        >
          <div>
            <Row gutter={24}>
              <Col span={8}>
                <Avatar shape="square" size={100} icon="user" />
              </Col>
              <Col span={16}>
                <Row>
                  <Statistic style={{ padding: '7px' }} value='Product Title' />
                </Row>
                <Divider style={{ margin: '1px 0px' }}/>
                <Row gutter={24}>
                  <Col span={8}>
                    <Statistic title="Asin" value={hashForDrawer.asin} />
                  </Col>
                  <Col span={8}>
                    <Statistic title="Seller SKU" value={hashForDrawer.sellerSku} />
                  </Col>
                  <Col span={8}>
                    <Statistic title="Condition" value='New' />
                  </Col>
                </Row>
              </Col>
            </Row>

            <Divider />

            <h5 style={{color: 'grey'}}>
              On <b>{hashForDrawer.timeOfOfferChange}</b> a price revision was made.
            </h5>

            <h2>${hashForDrawer.currentPrice} => ${hashForDrawer.newPrice} </h2>

            <h5>
              Your price was set to <b>${hashForDrawer.newPrice}</b> depending on <b>{getChangeType(REPRICE_CHANGE_TREE_CODES, hashForDrawer.changeType)}</b> to compete against the seller <b>{hashForDrawer.competitionInsights.sellerId}</b> at <b>${hashForDrawer.newPrice}</b>.
            </h5>

            <div style={{ padding: '10px' }}/>

            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px',
                textAlign: 'center'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h4>Repricing Insight</h4>
              <List
                dataSource={[
                  { 
                    title: 'Strategy ID',
                    value: hashForDrawer.strategyId
                  },
                  {
                    title: 'Change Amount',
                    value: `$${hashForDrawer.newPrice - hashForDrawer.currentPrice}`
                  },
                  {
                    title: 'Marketplace',
                    value: 'Amazon'
                  },
                  {
                    title: 'Min Price',
                    value: `$${hashForDrawer.minimumSellPrice}`
                  },
                  {
                    title: 'Max Price',
                    value: `$${hashForDrawer.maximumSellPrice}`
                  }
                ]}
                renderItem={item => (
                  <List.Item style={{ width: '100%', padding: '0px' }}>
                    <div style={{ fontSize: '14px', width: '50%', textAlign: 'left' }}>
                      <b>{item.title}</b>
                    </div>
                    <div style={{ fontSize: '12px', width: '50%', textAlign: 'left' }}>
                      {item.value}
                    </div>
                  </List.Item>
                )}
                split={true}
              />
            </Card>

            <div style={{ padding: '10px' }}/>
            
            {hashForDrawer.competitionInsights ?
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px',
                textAlign: 'center'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h4>Competition Insight</h4>
              <List
                dataSource={[
                  { 
                    title: 'Seller ID',
                    value: hashForDrawer.competitionInsights.sellerId
                  },
                  {
                    title: 'Cost',
                    value: `$${hashForDrawer.competitionInsights.costPrice}`
                  },
                  {
                    title: 'Shipping',
                    value: `$${hashForDrawer.competitionInsights.shippingCost}`
                  },
                  {
                    title: 'Fulfillment Type',
                    value: (hashForDrawer.competitionInsights.isFulfilledByAmazon ? 'FBA' : 'FBM')
                  },
                  {
                    title: 'Seller Rating',
                    value: hashForDrawer.competitionInsights.sellerRating
                  },
                  {
                    title: 'Featured',
                    value: (hashForDrawer.competitionInsights.isFeaturedMerchant ? 'Yes' : 'No')
                  },
                  {
                    title: 'Buy Box',
                    value: (hashForDrawer.competitionInsights.isBuyBoxWinner ? 'Yes' : 'No')
                  },
                ]}
                renderItem={item => (
                  <List.Item style={{ width: '100%', padding: '0px' }}>
                    <div style={{ fontSize: '14px', width: '50%', textAlign: 'left' }}>
                      <b>{item.title}</b>
                    </div>
                    <div style={{ fontSize: '12px', width: '50%', textAlign: 'left' }}>
                      {item.value}
                    </div>
                  </List.Item>
                )}
                split={true}
              />
            </Card> : null
            }
          </div>

          <div  style={{ height: '110px' }}/>
            <div
              style={{
                height: '110px',
                position: 'absolute',
                bottom: 0,
                width: '100%',
                borderTop: '1px solid #e8e8e8',
                padding: '10px 16px',
                textAlign: 'right',
                left: 0,
                background: '#fff',
                borderRadius: '0 0 4px 4px',
              }}
            >
              <Button
                style={{marginRight:'20px'}}
                type='primary'
                onClick={this.clearLocalState}
              >
                Close
              </Button>
            </div>
        </Drawer>
      </div>
    ) : null;
  }

  onPageSizeChange = (current, pageSize) => {
    this.props.setHistoryPageSize(pageSize);
    this.props.getPriceHistories();
  }

  onPageChange = (pageNumber) => {
    this.props.setHistoryPageNumber(pageNumber);
    this.props.getPriceHistories();
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false,
      hashForDrawer: null
    });
  }

  render() {
    const { fetching, pagination, priceHistories, totalHistories } = this.props.History;
    return (
      <div id="mainDivForRepriceModule" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>

        <PageHeader
          style={{ height: '54px' }}
          title='Reprice -> PriceHistory'
        />
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={priceHistories}
              rowHeight={30}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
            />
          </div>
        </Spin>
        <div>
          <Pagination
            style={{ float: 'right' }}
            current={pagination.pageNumber}
            defaultPageSize={pagination.pageSize}
            pageSizeOptions={['25', '50', '100']}
            showSizeChanger
            onShowSizeChange={this.onPageSizeChange}
            // showQuickJumper
            total={totalHistories}
            onChange={this.onPageChange}
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} Price Histories`}
          />
        </div>
        {this.viewDrawerForPriceHistoryDetail()}

      </div>
    )
  }
}

export default PriceHistory;
