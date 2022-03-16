import React from 'react';
import _, { round } from 'lodash';
import moment from 'moment';
import { Spin, Drawer, Modal, Typography, Tooltip, Divider, Pagination, Icon, Tag, PageHeader, Input, Row, Col, Button, Carousel } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import CustomDropDown from '../ag-grid/dropDownSelector.jsx';

const { Text } = Typography;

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

class Grid extends React.Component {
  componentDidMount() {
    const { getUserRemovals } = this.props;
    getUserRemovals();
  }

  state = {
    textForQuantityFilter: 'All',
    selectedRow: {},
    isDrawerVisible: false,
    isModalVisible: false,
    asin: '',
    sku: '',
    isAsinVefired: false
  }

  showRelistButton = (status, data) => {
    const { inventory_action, inventory_action_completed } = data;
    if (inventory_action_completed) {
      return (
        <Tooltip key="approve" title='You cannot relabel now as Inventory action has been performed!'>
          <Button
            style={{marginRight:5}} disabled size='small' icon='retweet'>
            Relabel
          </Button>
        </Tooltip>
      );
    }

    if (['Completed', 'Pending'].includes(status)) {
      return (
        <Tooltip key="approve" title='You can relabel only once !'>
          <Button
            style={{marginRight:5}} disabled size='small' icon='retweet'>
            Relabel
          </Button>
        </Tooltip>
      );
    }

    if (inventory_action !== 'SHIP_BACK') {
      return (
        <Tooltip key="approve" title='Please select inventory action SHIP_BACK to relabel product !'>
          <Button
            style={{marginRight:5}} disabled size='small' icon='retweet'>
            Relabel
          </Button>
        </Tooltip>
      );
    }

    return (
      <Button
        style={{marginRight:5}}
        size='small'
        onClick={() => this.showModalForReList(data)}
        icon='retweet'>
        Relabel
      </Button>
    );

  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  formatPercent = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  }

  componentDidUpdate() {
  }

  updateInventoryAction = (params) => {
    const { newValue, oldValue } = params;
    if (newValue !== oldValue) {
      const { data, colDef, node } = params;
      const { field } = colDef;
      const { id } = data;

      const { relist_asin, relist_status } = data;
      if (newValue === 'SHIP_BACK') {
        if (!relist_asin || (relist_asin && relist_status === 'Error')) {
          this.setState({ isModalVisible: true, selectedRow: data });
          return false;
        }
        this.skipRelisting({ selectedRow: data });
      } else {
        const { updateRemovalShipment, getUserRemovals } = this.props;
        updateRemovalShipment(id, field, newValue).then(() => {
          getUserRemovals();
        });

        data.inventory_action = newValue;
        return true;
      }
    }

    return false;
  }

  columnDefinitions = [
    {
      headerName: 'Title',
      width: 250,
      pinned: 'left',
      cellRenderer: ({ data }) => {
        const { small_image, item_name } = data.label_data || {};
        return `<img style='margin-right:10px' width='30px' height='30px' src='${small_image ? small_image : '/assets/no-image.png'}' />${item_name || 'N/A'}`;
      }
    },
    {
      headerName: 'Order',
      children: [
        {
          headerName: 'Tracking ID',
          field: 'tracking_number',
          width: 170,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'FNSKU',
          field: 'seller_sku.fnsku',
          width: 120,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'SKU',
          field: 'seller_sku.sku',
          width: 130,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'ID',
          field: 'order_id',
          width: 100,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }
      ]
    }, {
      headerName: 'Recent Vendor',
      field: 'seller_sku.recent_vendor',
      width: 130,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    }, {
      headerName: 'Disposition',
      field: 'disposition',
      width: 100,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    },{
      headerName: 'Relabel',
      children: [
        {
          headerName: 'Status',
          field: 'relist_status',
          width: 90,
          cellRendererFramework: ({value}) => {
            return (
              <div>
                {value ?
                  <Tag color={value === 'Pending' ? '#FF7F21' : (value === 'Completed' ? '#4DC300': '#FF5555')}>{value}</Tag>
                  : 'N/A'
                }
              </div>
            );
          }
        },
        {
          headerName: 'Message',
          field: 'relist_message',
          width: 150,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        },{
          headerName: 'New ASIN',
          field: 'relist_asin',
          width: 120,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        },{
          headerName: 'New SKU',
          field: 'relist_sku',
          width: 130,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }
      ]
    },{
      headerName: 'Shipped',
      field: 'shipped_quantity',
      width: 90,
      cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
    },{
      headerName: 'Received Quantity',
      children: [
        {
          headerName: 'Total',
          field: 'received_quantity',
          width: 80,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Sellable',
          field: 'sellable_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Unsellable',
          field: 'unsellable_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }
      ]
    },{
      headerName: 'Date',
      children: [
        {
          headerName: 'Updated',
          field: 'updated_at',
          width: 150,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }, {
          headerName: 'Requested',
          field: 'request_date',
          width: 120,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }
      ]
    }, {
      headerName: 'Inventory Action',
      field: 'inventory_action',
      width: 190,
      pinned: 'right',
      valueSetter: this.updateInventoryAction,
      cellRendererFramework: (params) => {
        const { inventory_action_completed, inventory_action } = params.data;

        if (inventory_action_completed) {
          return (<div>{inventory_action || 'PUT_TO_STORAGE'}</div>);
        }

        return (<CustomDropDown {...params} />);
      }
    }, {
      headerName: 'Actions',
      width: 160,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { relist_status, fnsku } = data;
        return (
          <div>
              {this.showRelistButton(relist_status, data)}
              <Tooltip title='Show Details'>
                <Button
                  style={{width:40, marginRight:5}}
                  size='small'
                  onClick={() => this.showImages(data)}
                  >
                  <Icon type='info-circle' />
                </Button>
              </Tooltip>
          </div>
        );
      }
    }
  ];

  showImages = (selectedRow) => {
    this.setState({
      selectedRow,
      isDrawerVisible: true,
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getUserRemovals } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUserRemovals();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getUserRemovals } = this.props;
    setPageNumber(pageNumber);
    getUserRemovals();
  }

  onSortChange = (params) => {
  }

  onFilterChange = (params) => {
  }

  refreshGrid = () => {
    const { getUserRemovals } = this.props;
    getUserRemovals();
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  clearLocalState = () => {
    const { clearRelistSKU } = this.props;
    this.setState({
      selectedRow: {},
      isDrawerVisible: false,
      isModalVisible: false,
      asin: '',
      sku: '',
      isAsinVefired: false
    });

    clearRelistSKU();
  }

  saveForRelisting = (assign_to_same_shipments) => {
    const { saveReListing, getUserRemovals, updateRemovalShipment } = this.props;
    const { selectedRow, asin, sku } = this.state;
    const { id } = selectedRow;

    saveReListing(id, asin, sku, assign_to_same_shipments).then(() => {
      updateRemovalShipment(id, 'inventory_action', 'SHIP_BACK').then(() => {
        this.clearLocalState();
        getUserRemovals();
      });
    }).catch(() => {
      this.clearLocalState();
      getUserRemovals();
    });
  };

  skipRelisting = ({ selectedRow }) => {
    const { sendToPO, getUserRemovals, updateRemovalShipment } = this.props;

    if (!selectedRow) {
      ({ selectedRow } = this.state);
    }
    const { id } = selectedRow;

    sendToPO(id).then(() => {
      updateRemovalShipment(id, 'inventory_action', 'SHIP_BACK').then(() => {
        this.clearLocalState();
        getUserRemovals();
      });
    });
  }

  showModalForReList = (selectedRow) => {
    this.setState({
      isModalVisible: true,
      selectedRow
    });
  };

  extractImagesFromShipments = (fba_removal_shipments) => {
    const images = [];
    if (fba_removal_shipments && fba_removal_shipments.length){
      fba_removal_shipments.forEach(({rs_images}) => {
        if (rs_images && rs_images.length){
          rs_images.map((image) => {
            images.push(image);
          });
        }
      });
      return images;
    } else {
      return images;
    }
  }

  renderDrawerContent = () => {
    const { selectedRow } = this.state;
    const {
      tracking_number,
      seller_sku,
      request_date,
      disposition,
      received_quantity,
      unsellable_quantity,
      sellable_quantity,
      shipped_quantity,
      user_note,
      rs_images: images
    } = selectedRow;

    return (
      <div style={{height: 'calc(100% - 30px)'}}>
        <div style={{height:'calc(100% - 250px)', overflowY: 'auto'}}>
          <Row type='flex' justify='center'>
            <Col span={12}><b>SKU: </b>{seller_sku ? seller_sku.sku : 'N/A'}</Col>
            <Col span={12}><b>FNSKU: </b>{seller_sku ? seller_sku.fnsku : 'N/A'}</Col>
          </Row>
          <Row type='flex' justify='center'>
            <Col span={12}><b>Disposition: </b>{disposition ? disposition : 'N/A'}</Col>
            <Col span={12}><b>Tracking ID: </b>{tracking_number ? tracking_number : 'N/A'}</Col>
          </Row>
          <Row>
            <Col span={12} offset={6}><b>Requested Date: </b>{request_date ? moment(request_date).format('LL') : 'N/A'}</Col>
          </Row>

          <Divider>Shipped Quantity</Divider>

          <Row type='flex' justify='center' style={{marginBottom:10}}>
            <Col span={8}><b>Total: </b>{(shipped_quantity || shipped_quantity === 0) ? shipped_quantity : 'N/A'}</Col>
          </Row>

          <Divider>Received Quantity</Divider>

          <Row type='flex' justify='center' style={{marginBottom:10}}>
            <Col span={8}><b>Total: </b>{(received_quantity || received_quantity === 0) ? received_quantity : 'N/A'}</Col>
            <Col span={8}><b>Sellable: </b>{(sellable_quantity || sellable_quantity === 0) ? sellable_quantity : 'N/A'}</Col>
            <Col span={8}><b>Unsellable: </b>{(unsellable_quantity || unsellable_quantity === 0) ? unsellable_quantity : 'N/A'}</Col>
            <Col span={24}><b>Note: </b>{ user_note ? user_note : 'N/A'}</Col>
          </Row>

        </div>
        <div style={{ height: '250px' }}>
          <Carousel>
            {(images && images.length) ? images.map(({id,url}) => {
              return (
                <div key={id}>
                  <img style={{ maxHeight: '200px', display: 'inline-block' }} src={url}></img>
                </div>
              );
            }) : <div><h2>Image not available</h2></div>}
          </Carousel>
        </div>
      </div>
    );
  }

  lookupListing = (e) => {
    const { lookupExistingListing } = this.props;
    const asin = e.target.value;

    if (asin && asin.length === 10) {
      lookupExistingListing(asin).then(() => {
        this.setState({ isAsinVefired: true });
        this.setState({ asin });
      });
    } else {
      this.setState({ isAsinVefired: false });
      this.setState({ asin: '' });
    }
  }

  modelContent = (seller_sku) => {
    const { isAsinVefired, selectedRow } = this.state;
    const { relist_sku, fetching } = this.props;

    const showSKUField = () => {
      if (isAsinVefired) {
        if (relist_sku) {
          return (<Input key='existingSKU' disabled value={relist_sku} addonBefore='Existing SKU'></Input>)
        }

        return (<Input key='newSKU' addonBefore='New SKU' onChange={(e) => this.setState({ sku: e.target.value })}></Input>)
      }

      return (<div> Please enter valid ASIN !</div>);
    }

    return (
      <div>
        <Spin tip='Loading...' spinning={fetching}>
          <p>
            Use this form if you want to relabel the {seller_sku ? seller_sku.sku : 'N/A'} with a different ASIN.
          </p>
          <Input addonBefore='New ASIN' style={{marginBottom:10}} onChange={this.lookupListing}></Input>
          <div style={{textAlign: 'center'}}>
            {showSKUField()}
          </div>
        </Spin>
      </div>
    );
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getUserRemovals } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUserRemovals();
  }, 500)

  render() {
    const { fba_removal_shipments, fetching, total_records, pagination } = this.props;
    const { isModalVisible, asin, isDrawerVisible, selectedRow, textForQuantityFilter, isAsinVefired } = this.state;
    const { order_id, seller_sku } = selectedRow;
    const { pageSize, pageNumber } = pagination;

    return (
      <div id='mainDivForUserRemovals' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='User Removals'
          extra={[
            // <Text key='1' strong style={{marginRight:10}}>{textForQuantityFilter}</Text>,
            <Input key='3' style={{width:'320px'}} onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder='Search by FNSKU/SKU/OrderID/Tracking ID'></Input>
          ]}
        />
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={fba_removal_shipments}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pageNumber}
                defaultPageSize={pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total_records}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
        <Modal
          title='SHIPBACK -> RELABEL PRODUCT'
          visible={isModalVisible}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          footer={[
            <Tooltip key="cancel" title='Cancel ..'>
              <Button onClick={this.clearLocalState} style={{ marginRight: '5px' }}>
                CANCEL
              </Button>
            </Tooltip>,
            <Tooltip key="skip" title='Skip re labeling step.'>
              <Button onClick={this.skipRelisting} style={{ marginRight: '5px' }}>
                SKIP
              </Button>
            </Tooltip>,
            <Tooltip key="relabel" title='Re label current product.'>
              { isAsinVefired
                ? (<Button style={{ marginRight: '5px' }} onClick={() => this.saveForRelisting(false)}>
                    RELABEL
                  </Button>)
                : (<Button style={{ marginRight: '5px' }} disabled>
                    RELABEL
                  </Button>)
              }
            </Tooltip>,
            <Tooltip key="relabel_all" title='Re label product for all shipments which include this product.'>
              { isAsinVefired
                ? (<Button onClick={() => this.saveForRelisting(true)}>
                    RELABEL ALL
                  </Button>)
                : (<Button disabled>
                    RELABEL ALL
                  </Button>)
              }
            </Tooltip>
          ]}
          >
            {this.modelContent(seller_sku)}
        </Modal>
        <Drawer
          title={`Removal -> ${order_id ? order_id : 'N/A'}`}
          style={{marginTop:'55px'}}
          width='60%'
          placement='right'
          closable={true}
          onClose={this.clearLocalState}
          maskClosable={false}
          destroyOnClose={true}
          visible={isDrawerVisible}>
          {this.renderDrawerContent()}
        </Drawer>
      </div>
    );
  }
}

export default Grid;



