import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Drawer, Modal, Typography, Tooltip, Divider, Switch, Pagination, Icon, Tag, PageHeader, Input, Row, Col, Button, Carousel } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import customDropDown from '../ag-grid/dropDownSelector';
import generateFnskuLabels from '../../../utils/utils';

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

let nodeToBeUpdated;

class Grid extends React.Component {
  componentDidMount() {
    const { getRemovalOrders, setReceivedQuantityFilter } = this.props;
    // setReceivedQuantityFilter(false);
    getRemovalOrders();
  }

  state = {
    textForQuantityFilter: 'All',
    selectedRow: {},
    isDrawerVisible: false,
    isModalVisible: false,
    asin: '',
    sku: ''
  }

  showRelistButton = (status, data) => {
    const { inventory_action } = data;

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

  componentDidUpdate(prevProps) {
    const { fetching, fba_removal_orders, updatedRemovalOrder } = this.props;
    if (!fetching && this.gridApi) {
      if (fba_removal_orders && fba_removal_orders.length > 0) {
        if (nodeToBeUpdated && updatedRemovalOrder && (!(isEmpty(updatedRemovalOrder)))) {
          nodeToBeUpdated.data = updatedRemovalOrder;
          this.gridApi.redrawRows({
            rowNodes: [nodeToBeUpdated]
          });

          nodeToBeUpdated = undefined;
          const { clearUpdatedRow } = this.props;
          clearUpdatedRow();
        }
      }
    }
  }

  printLabels = (fnsku) => {
    generateFnskuLabels(fnsku);
  }

  updateInventoryAction = (params) => {
    const { newValue, oldValue } = params;
    if (newValue !== oldValue) {
      const { data, colDef, node } = params;
      const { field } = colDef;
      const { id } = data;
      
      nodeToBeUpdated = node;
      const { updateRemovalOrder } = this.props;
      updateRemovalOrder(id,field,newValue);
      return true;
    }

    return false;
  }

  columnDefinitions = [
    {
      headerName: 'Order',
      children: [
        {
          headerName: 'FNSKU',
          field: 'fnsku',
          width: 120,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'SKU',
          field: 'sku',
          width: 130,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'ID',
          field: 'order_id',
          width: 100,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }, {
          headerName: 'Status',
          field: 'order_status',
          width: 90,
          cellRenderer: ({ value }) => (value ? value : 'N/A')
        }
      ]
    }, {
      headerName: 'Disposition',
      field: 'disposition',
      width: 100,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    }, {
      headerName: 'Removal Fee',
      field: 'removal_fee',
      width: 100,
      cellRenderer: ({value}) => this.formatAmount(value),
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
      children: [
        {
          headerName: 'Requested',
          field: 'requested_quantity',
          width: 100,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Shipped',
          field: 'shipped_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Cancelled',
          field: 'cancelled_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Disposed',
          field: 'disposed_quantity',
          width: 80,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 0)
        }, {
          headerName: 'In process',
          field: 'in_process_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }
      ]
    },{
      headerName: 'Received Quantity',
      children: [
        {
          headerName: 'Sellable',
          field: 'received_quantity.sellable_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Total',
          field: 'received_quantity.total',
          width: 80,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }, {
          headerName: 'Unsellable',
          field: 'received_quantity.unsellable_quantity',
          width: 90,
          cellRenderer: ({ value }) => ((value || value === 0) ? value : 'N/A')
        }
      ]
    },{
      headerName: 'Date',
      children: [
        {
          headerName: 'Updated',
          field: 'last_updated_date',
          width: 170,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }, {
          headerName: 'Requested',
          field: 'request_date',
          width: 170,
          cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
        }
      ]
    }, {
      headerName: 'Inventory Action',
      field: 'inventory_action',
      width: 190,
      pinned: 'right',
      valueSetter: this.updateInventoryAction,
      cellRendererFramework: customDropDown
    }, {
      headerName: 'Actions',
      width: 190,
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
              <Tooltip title='Print Fnsku Labels'>
                <Button
                  style={{width:40}}
                  size='small'
                  onClick={() => this.printLabels(fnsku)}
                  >
                  <Icon type='barcode' />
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
    const { setPageNumber, setPageSize, getRemovalOrders } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getRemovalOrders();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getRemovalOrders } = this.props;
    setPageNumber(pageNumber);
    getRemovalOrders();
  }

  onSortChange = (params) => {
  }

  onFilterChange = (params) => {
  }

  refreshGrid = () => {
    const { getRemovalOrders } = this.props;
    getRemovalOrders();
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
    this.setState({
      selectedRow: {},
      isDrawerVisible: false,
      isModalVisible: false,
      asin: '',
      sku: ''
    });
  }

  saveForRelisting = e => {
    const { saveReListing, getRemovalOrders  } = this.props;
    const { selectedRow, asin, sku } = this.state;
    const { id } = selectedRow;

    saveReListing(id, asin, sku).then(() => {
      this.clearLocalState();
      getRemovalOrders();
    }).catch(() => {
      this.clearLocalState();
      getRemovalOrders();
    });
  };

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
    const { sku, order_status, request_date, removal_fee, disposition, requested_quantity, received_quantity, shipped_quantity, cancelled_quantity, disposed_quantity, in_process_quantity, fba_removal_shipments } = selectedRow;
    const { sellable_quantity, total, unsellable_quantity } = received_quantity || 'N/A';
    
    const images = this.extractImagesFromShipments(fba_removal_shipments);
    return (
      <div style={{height: 'calc(100% - 30px)'}}>
        <div style={{height:'calc(100% - 250px)', overflowY: 'auto'}}>
          <Row type='flex' justify='center'>
            <Col span={12}><b>SKU: </b>{sku ? sku : 'N/A'}</Col>
            <Col span={12}><b>Order status: </b>{order_status ? order_status : 'N/A'}</Col>
          </Row>
          <Row type='flex' justify='center'>
            <Col span={12}><b>Removal fee: </b>{this.formatAmount(removal_fee)}</Col>
            <Col span={12}><b>Disposition: </b>{disposition ? disposition : 'N/A'}</Col>
          </Row>
          <Row>
            <Col span={12} offset={6}><b>Requested Date: </b>{request_date ? moment(request_date).format('LL') : 'N/A'}</Col>
          </Row>

          <Divider>Shipped</Divider>

          <Row type='flex' justify='center'>
            <Col span={8}><b>Requested: </b>{(requested_quantity || requested_quantity === 0) ? requested_quantity : 'N/A'}</Col>
            <Col span={8}><b>Shipped: </b>{(shipped_quantity || shipped_quantity === 0) ? shipped_quantity : 'N/A'}</Col>
            <Col span={8}><b>Cancelled: </b>{(cancelled_quantity || cancelled_quantity === 0) ? cancelled_quantity : 'N/A'}</Col>
          </Row>
          <Row type='flex'>
            <Col span={8}><b>Disposed: </b>{(disposed_quantity || disposed_quantity === 0) ? disposed_quantity : 0}</Col>
            <Col span={8}><b>In process: </b>{(in_process_quantity || in_process_quantity === 0) ? in_process_quantity : 'N/A'}</Col>
          </Row>

          <Divider>Received</Divider>

          <Row type='flex' justify='center' style={{marginBottom:10}}>
            <Col span={8}><b>Sellable: </b>{(sellable_quantity || sellable_quantity === 0) ? sellable_quantity : 'N/A'}</Col>
            <Col span={8}><b>Total: </b>{(total || total === 0) ? total : 'N/A'}</Col>
            <Col span={8}><b>Unsellable: </b>{(unsellable_quantity || unsellable_quantity === 0) ? unsellable_quantity : 'N/A'}</Col>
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

  toggleQuantityFilter = (isFilterForQuantityEnabled) => {
    const { getRemovalOrders, setReceivedQuantityFilter } = this.props;

    if (isFilterForQuantityEnabled){
      this.setState({textForQuantityFilter:'Received quantity greater than 0'});
      setReceivedQuantityFilter(true);
      // getRemovalOrders();
    } else {
      this.setState({textForQuantityFilter:'All'});
      setReceivedQuantityFilter(false);
      // getRemovalOrders();
    }
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getRemovalOrders } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getRemovalOrders();
  }, 500)

  render() {
    const { fba_removal_orders, fetching, total_records, pagination } = this.props;
    const { isModalVisible, asin, isDrawerVisible, selectedRow, textForQuantityFilter } = this.state;
    const { order_id, fnsku } = selectedRow;
    const { pageSize, pageNumber } = pagination;
    return (
      <div id='mainDivForRemovalOrders' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Removal Orders'
          extra={[
            // <Text key='1' strong style={{marginRight:10}}>{textForQuantityFilter}</Text>,
            // <Switch key='2' style={{marginRight:15}} onChange={this.toggleQuantityFilter}/>,
            <Input key='3' style={{width:'250px'}} onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder='Search by FNSKU/SKU/OrderID'></Input>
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
              rowData={fba_removal_orders}
              rowHeight={30}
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
          title='RELABLE PRODUCT'
          visible={isModalVisible}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.saveForRelisting}
          okButtonProps={(!(/^[0-9A-Za-z]{10}$/.test(asin))) ? {disabled: true} : {disabled: false,loading:fetching}}
          okText='Save'
          onCancel={this.clearLocalState}
          cancelText='Close'>
            <div>
              <p>
                Enter following details to relabel {fnsku ? fnsku : 'N/A'} product
              </p>
            </div>
            <Input addonBefore='New ASIN' style={{marginBottom:10}} onChange={(e) => this.setState({asin:e.target.value})}></Input>
            <Input addonBefore='New SKU' onChange={(e) => this.setState({sku:e.target.value})}></Input>
        </Modal>
        <Drawer
          title={`Removal Order -> ${order_id ? order_id : 'N/A'}`}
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



