import React from 'react';
import { Input, Tooltip, List, PageHeader, Tag, Row, Col, Drawer, Divider, Button, Pagination, Card, Statistic, Spin } from 'antd';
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
      // headerName: '',
      // field: '',
      // menuTabs: [],
      // pinned: true,
      // width: 40,
      // checkboxSelection: true,
      // headerCheckboxSelection: true,
      // sortable: false,
    // }, {
    //   headerName: 'Name',
    //   field: 'name',
    //   filter: true,
    //   width: 600,
    //   cellRenderer: ({ value }) => value
    // }, {
      headerName: 'Date',
      field: 'updatedAt',
      filter: true,
      width: 190,
      cellRenderer: ({ value }) => moment(value).format('MM/DD/YYYY HH:mm:ss')
    }, {
      headerName: 'Asin',
      field: 'asin',
      width: 120,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Reprice Type',
      field: 'type',
      width: 130,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Feed Status',
      field: 'feedStatus',
      width: 130,
      cellRendererFramework: ({ value, data }) => {
        if (data.type !== 'suggestion') {
          if (value === 'Done') {
            return (<Tag color={'teal'}>{value}</Tag>);
          } else if (value === 'Error') {
            return (<Tag color={'red'}>{value}</Tag>);
          }

          return (<Tag color={'blue'}>{value}</Tag>);
        }

        return (<div>N/A</div>);
      }
    }, {
      headerName: 'Error',
      field: 'error',
      width: 130,
      cellRendererFramework: ({ value }) => {
        if (value) {
          return (<Tooltip placement="leftBottom" title={value}>{value}</Tooltip>)
        }

        return (<div>N/A</div>);
      }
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

  viewDrawerForPriceHistoryDetail = () => {
    const { isDrawerVisible, hashForDrawer } = this.state;

    return hashForDrawer ? (
      <div>
        <Drawer
          title='Summary'
          width='70%'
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
              {/* <Col span={8}>
                <Avatar shape="square" size={100} icon="user" />
              </Col> */}
              <Col span={24}>
                {/* <Row>
                  <Statistic style={{ padding: '7px' }} value='Product Title' />
                </Row>
                <Divider style={{ margin: '1px 0px' }}/> */}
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

            {this.priceBreakdownString(hashForDrawer)}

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

  handleKeywordFilterChange = (key) => {
    this.props.setPriceHistoryKeywordFilter(key);
    this.props.setHistoryPageNumber(1);
    this.props.getPriceHistories();
  }

  refreshGrid = () => {
    this.props.getPriceHistories();
  }

  render() {
    const { fetching, pagination, priceHistories, totalHistories } = this.props.History;
    return (
      <div id="mainDivForRepriceModule" style={{ height: 'calc(100% - 15px)', marginLeft: '-20px', marginRight: '-20px' }}>

        <PageHeader
          style={{ height: '54px' }}
          title='Reprice/PriceHistory'
          extra={[
            <Input key='filter' style={{width: '200px'}} placeholder='Search by ASIN' onChange={(e) => this.handleKeywordFilterChange(e.target.value) }/>
          ]}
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
                total={totalHistories}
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

      </div>
    )
  }
}

export default PriceHistory;
