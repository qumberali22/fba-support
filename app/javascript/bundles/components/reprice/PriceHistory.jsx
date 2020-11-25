import React from 'react';
import { Input, Tooltip, List, PageHeader, Tag, Row, Col, Drawer, Divider, Button, Pagination, Card, Statistic, Spin, Avatar, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';
import moment from 'moment';

import { getChangeType, REPRICE_CHANGE_TREE_CODES } from '../../constants/reprice';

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
    showSyncSpin: false,
    isDrawerVisible: false,
    hashForDrawer: null
  }

  componentDidMount() {
    this.props.isDataSynced()
      .then(() => {
        if (this.props.Setting.dataSynced === true) {
          this.props.getPriceHistories();
          this.props.getStrategiesForDropdown();
        } else if (this.props.Setting.dataSynced === false) {
          this.setState({ showSyncSpin: true });
        }
      });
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
      // headerName: '',
      // field: '',
      // menuTabs: [],
      // pinned: true,
      // width: 40,
      // checkboxSelection: true,
      // headerCheckboxSelection: true,
      // sortable: false,
    // }, {
      headerName: 'Title',
      field: 'title',
      width: 230,
      sortable: false,
      cellRenderer: ({ data, value }) => {
        const { imageUrl } = data;
        return `<img style='margin-right:10px' width='30px' height='30px' src='${imageUrl ? `https://images-na.ssl-images-amazon.com/images/I/${imageUrl}` : '/assets/no-image.png'}' />${value}`;
      }
    }, {
      headerName: 'Date',
      field: 'updatedAt',
      filter: true,
      width: 160,
      cellRenderer: ({ value }) => moment(value).format('MM/DD/YYYY HH:mm:ss')
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 120,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'SKU',
      field: 'sellerSku',
      width: 120,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Repricer',
      field: 'type',
      width: 100,
      // cellRenderer: ({ value }) => value,
      cellRendererFramework: ({ value, data }) => {
        if (value === 'history') {
          return <span>Live</span>;
        } else if (value === 'suggestion') {
          return <span>Test</span>;
        }
      }
    }, {
      headerName: 'Status',
      field: 'feedStatus',
      width: 100,
      cellRendererFramework: ({ value, data }) => {
        if (data.type !== 'suggestion') {
          if (value === 'Done') {
            return (<Tag color={'teal'}>Completed</Tag>);
          } else if (value === 'Error') {
            return (<Tag color={'red'}>Error</Tag>);
          }

          return (<Tag color={'blue'}>Processing</Tag>);
        }

        return (<div>N/A</div>);
      }
    }, {
      headerName: 'Error',
      field: 'error',
      width: 100,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return (<Tooltip placement="leftBottom" title={value}>{value}</Tooltip>)
        }

        return (<div>N/A</div>);
      }
    }, {
      headerName: 'Price',
      children: [{
        headerName: 'Current',
        field: 'currentPrice',
        width: 120,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }, {
        headerName: 'Change',
        width: 120,
        cellRendererFramework: ({ data }) => {
          const { currentPrice, newPrice } = data;
          return (<span>{this.formatAmount(newPrice - currentPrice)}</span>);
        }
      }, {
        headerName: 'New',
        field: 'newPrice',
        width: 110,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }]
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

  defaultColDef = {
    resizable: true,
  }

  priceBreakdownString = (hashForDrawer) => {
    if (hashForDrawer.competitionInsights) {
      return (
        <h5>
          Your price was set to <b>${hashForDrawer.newPrice}</b> depending on <b>{getChangeType(REPRICE_CHANGE_TREE_CODES, hashForDrawer.changeType)}</b> to compete against the seller <b>{hashForDrawer.competitionInsights && hashForDrawer.competitionInsights.sellerId || 'N/A'}</b> at <b>${hashForDrawer.competitionInsights && hashForDrawer.competitionInsights.costPrice || 'N/A'}</b>.
        </h5>
      );
    }

    return (
      <h5>
        Your price was set to <b>${hashForDrawer.newPrice}</b> depending on <b>{getChangeType(REPRICE_CHANGE_TREE_CODES, hashForDrawer.changeType)}</b>.
      </h5>
    );
  }

  getStrategyName = (strategyId) => {
    const { strategies } = this.props.History;
    const ourStrategy = strategies.filter((str) => str._id === strategyId);
    return ourStrategy.length !== 0 ? ourStrategy[0].name : 'N/A';
  }

  viewDrawerForPriceHistoryDetail = () => {
    const { isDrawerVisible, hashForDrawer } = this.state;

    return hashForDrawer ? (
      <div>
        <Drawer
          // title='Summary'
          width='70%'
          bodyStyle={{height:'calc(100% - 70px)'}}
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
              <Col span={2}>
                <Avatar
                  // style={{ paddingTop: '20px' }}
                  src={hashForDrawer.imageUrl ? `https://images-na.ssl-images-amazon.com/images/I/${hashForDrawer.imageUrl}` : '/assets/no-image.png'}
                  shape="square"
                  size={75}
                  icon="user"
                />
              </Col>
              <Col span={1}/>
              <Col span={21}>
                <Row>
                  <Statistic style={{ padding: '2px' }} valueStyle={{ fontSize: '15px' }} value={hashForDrawer.title} />
                </Row>
                <Row gutter={24}>
                  <Col span={8}>
                    <Statistic valueStyle={{ fontSize: '15px', marginTop: '-12px' }} title="ASIN" value={hashForDrawer.asin} />
                  </Col>
                  <Col span={8}>
                    <Statistic valueStyle={{ fontSize: '15px', marginTop: '-12px' }} title="Seller SKU" value={hashForDrawer.sellerSku} />
                  </Col>
                  <Col span={8}>
                    <Statistic valueStyle={{ fontSize: '15px', marginTop: '-12px' }} title="Condition" value='New' />
                  </Col>
                </Row>
              </Col>
            </Row>

            <Divider style={{ margin: '5px' }} />

            <h6 style={{color: 'grey'}}>
              On <b>{hashForDrawer.timeOfOfferChange}</b> a price revision was made.
            </h6>

            <h3>${hashForDrawer.currentPrice} => ${hashForDrawer.newPrice} </h3>

            {this.priceBreakdownString(hashForDrawer)}

            <div style={{ padding: '5px' }}/>

            <Card
              bordered={false}
              bodyStyle={{
                padding: '5px'
              }}
            >
              <h4>Repricing Insight</h4>
              <List
                dataSource={[
                  { 
                    title: 'Strategy Name',
                    value: this.getStrategyName(hashForDrawer.strategyId)
                  },
                  {
                    title: 'Change Amount',
                    value: `$${(hashForDrawer.newPrice - hashForDrawer.currentPrice).toFixed(2)}`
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
              // style={{
              //   boxShadow: 'deepskyblue -4px -1px 1px',
              //   borderRadius: '8px',
              //   textAlign: 'center'
              // }}
              bordered={false}
              bodyStyle={{
                padding: '5px'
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

          {/* <div  style={{ height: '110px' }}/>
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
            </div> */}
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

  handleKeywordFilterChange = (key) => {
    this.props.setPriceHistoryKeywordFilter(key);
    this.props.setHistoryPageNumber(1);
    this.props.getPriceHistories();
  }

  refreshGrid = () => {
    this.props.getPriceHistories();
  }

  render() {
    const { fetching, pagination, priceHistories, totalHistories, totalRecords } = this.props.History;
    const { showSyncSpin } = this.state;
    return (
      <div id="mainDivForRepriceModule" style={{ height: 'calc(100% - 15px)', marginLeft: '-20px', marginRight: '-20px' }}>
      <Spin
        style={{ color: 'red', fontSize: 16 }}
        tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
        spinning={showSyncSpin}
        indicator={<div style={{margin: '-60px'}} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}
      >
        <PageHeader
          style={{ height: '54px' }}
          title='Reprice/PriceHistory'
          extra={[
            <Input key='filter' style={{width: '250px'}} placeholder='Search by ASIN/Seller Sku' onChange={(e) => this.handleKeywordFilterChange(e.target.value) }/>
          ]}
        />
        <div id='nested-spin' style={{ height: 'calc(100% - 54px)' }}>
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
                enableCellTextSelection={true}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                sideBar={sideBar}
                defaultColDef={this.defaultColDef}
              />
            </div>
          </Spin>
        </div>
        <div style={{ marginTop: '5px', height: '20px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={totalRecords}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} Price Histories`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
        {this.viewDrawerForPriceHistoryDetail()}

      </Spin>
      </div>
    )
  }
}

export default PriceHistory;
