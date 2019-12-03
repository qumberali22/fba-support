import PropTypes from 'prop-types';
import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Tag, Spin, Pagination, Tooltip, Switch, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;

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
    const { getMasterRemovalOrders, getUsers } = this.props;
    getMasterRemovalOrders();
    getUsers();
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

  showSendToPOButton = (id, sellable_quantity, inventory_action) => {
    if (inventory_action === 'SHIP_BACK' && sellable_quantity > 0) {
      return (
        <Tooltip title='Send to PO'>
          <Button
            style={{marginRight:5}}
            size='small'
            icon='plus-circle'
            onClick={() => {
              this.sendForOrderPlacement(id);
            }}
          >
          PO
          </Button>
        </Tooltip>
      )
    }

    if (inventory_action !== 'SHIP_BACK') {
      return (
        <Tooltip title='You can ADD TO PO only if inventory action is SHIP_BACK'>
          <Button disabled style={{marginRight:5}} size='small' icon='plus-circle'>
            PO
          </Button>
        </Tooltip>
      )
    }

    return (
      <Tooltip title='Received sellable quantity must be greater than 0'>
        <Button disabled style={{marginRight:5}} size='small' icon='plus-circle'>
          PO
        </Button>
      </Tooltip>
    )
  }

  columnDefinitions = [
    {
      headerName: 'User',
      field: 'user.full_name',
      width: 120,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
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
      headerName: 'Disposition',
      field: 'disposition',
      width: 100,
      cellRenderer: ({ value }) => (value ? value : 'N/A')
    },{
      headerName: 'Relabeled as',
      children: [
        // {
        //   headerName: 'Status',
        //   field: 'relist_status',
        //   width: 90,
        //   cellRendererFramework: ({value}) => {
        //     return (
        //       <div>
        //         {value ? 
        //           <Tag color={value === 'Pending' ? '#FF7F21' : (value === 'Completed' ? '#4DC300': '#FF5555')}>{value}</Tag> 
        //           : 'N/A'
        //         }
        //       </div>
        //     );
        //   }
        // },
        // {
        //   headerName: 'Message',
        //   field: 'relist_message',
        //   width: 150,
        //   cellRenderer: ({ value }) => (value ? value : 'N/A')
        // },{
        {
          headerName: 'New ASIN',
          field: 'relist_asin',
          width: 120,
          cellRenderer: ({ value, data }) => {
            const { relist_status } = data;

            if (!relist_status || relist_status === 'Completed') {
              return (value ? value : 'N/A')
            }
            return 'N/A';
          }
        },{
          headerName: 'New SKU',
          field: 'relist_sku',
          width: 130,
          cellRenderer: ({ value, data }) => {
            const { relist_status } = data;

            if (!relist_status || relist_status === 'Completed') {
              return (value ? value : 'N/A')
            }
            return 'N/A';
          }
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
      headerName: 'Inventory Action',
      field: 'inventory_action',
      width: 130,
      pinned: 'right',
      cellRenderer: ({ value }) => (value ? value : 'N/A')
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
      headerName: 'Actions',
      width: 155,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        const { inventory_action, id, sellable_quantity } = data;
        return (
          <div>
            {/* <Tooltip title='Mark as Complete'>
              <Button 
                size='small'
                onClick={() => this.attachStatus(id)} 
                icon='check-circle'/>
            </Tooltip> */}
            {this.showSendToPOButton(id, sellable_quantity, inventory_action)}

            {/* {
              inventory_action === 'SHIP_BACK' && (
                <div style={{float:'left'}}> */}
                  {/* <Tooltip title='Download'>
                    <Button
                      style={{marginRight:5}}
                      size='small'
                      onClick={() => {
                        this.downloadFnksu(id);
                      }}
                      >
                      <Icon type='download' />
                    </Button>
                  </Tooltip> */}
                {/* </div> */}
              {/* ) */}
            {/* } */}
          </div>
        );
      }
    }
  ];


  attachStatus = (id) => {
    console.log('Confirmed status ', id);
  }

  sendForOrderPlacement = (id) => {
    if (id){
      const { sendToPO } = this.props;
      sendToPO(id);
    } else {
      notification.warning({
        message: 'SEND TO PO',
        description: 'removal shipment ID does not exist',
        top: 65
      });
    }
  }

  downloadFnksu = (id) => {
    console.log('download is ', id);
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getMasterRemovalOrders } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getMasterRemovalOrders();
  }

  onPageChange = (pageNumber) => {
    const { getMasterRemovalOrders,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getMasterRemovalOrders();
  }

  onSortChange = (params) => {
    // const { setSortOptions, getCustomerInvoices } = this.props;
    // const sort = params.api.getSortModel();
    // let sortOptions = {};
    // if (sort.length > 0) {
    //   sort.forEach(({ colId, sort }) => {
    //     sortOptions[colId] = sort
    //   });
    // }

    // setSortOptions(sortOptions);
    // getCustomerInvoices();
  }

  onFilterChange = (params) => {
    // const { startDate, endDate } = this.state;
    // const { setPageNumber, setGridFilters, getProducts } = this.props;
    // let filters = params.api.getFilterModel();
    // filters = Object.keys(filters).map((key) => {
    //   let { values } = filters[key];
    //   if (values.length !== 0) {
    //     return {
    //       field: key,
    //       operator: 'in',
    //       value: values
    //     }
    //   }
    // });
    // filters = filters.filter((filter) => {
    //   return filter && filter.value;
    // });
    // setGridFilters(filters);
    // setPageNumber(1);
    // getProducts(startDate, endDate);
  }

  refreshGrid = () => {
    const { getMasterRemovalOrders } = this.props;
    getMasterRemovalOrders();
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

  selectInventoryActionFilter = (inventoryAction) => {
    const { setInventoryActionFilter, getMasterRemovalOrders, setPageNumber } = this.props;
    setInventoryActionFilter(inventoryAction);
    setPageNumber(1);
    getMasterRemovalOrders();
  }

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getMasterRemovalOrders } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getMasterRemovalOrders();
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getMasterRemovalOrders } = this.props;

    setUserFilter(Number(userId));
    setPageNumber(1);
    getMasterRemovalOrders();
  }

  render() {
    const { pagination, total_records, fba_removal_shipments, fetching, users } = this.props;
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({id, full_name}) => {
        let user_name;
        if (full_name){
          user_name = full_name.trim();
        } else {
          user_name = 'N/A';
        }
        return <Option key={id}>{user_name ? user_name : 'N/A'}</Option>;
      });
    }
    return (
      <div id='mainDivForMasterRemovalOrdersModule' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Removals'
          extra={[
            <Select
              key='1'
              maxTagTextLength={10}
              showSearch
              allowClear
              optionFilterProp='children'
              style={{ width: '180px', marginRight: 10 }}
              placeholder='Search by Users'
              onChange={this.selectUserFilter}
              >
              {usersList && usersList}
            </Select>,
            <Select
              key='2'
              allowClear
              style={{ width: '208px', marginRight: 10 }}
              placeholder='Search by Inventory action'
              onChange={this.selectInventoryActionFilter}>
              <Option value='PUT_TO_STORAGE'>PUT TO STORAGE</Option>
              <Option value='DISPOSE'>DISPOSE</Option>
              <Option value='SHIP_BACK'>SHIP BACK</Option>
            </Select>,
            <Input key='3' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by FNSKU/SKU/OrderID/Tracking ID" style={{ width: 289 }} />,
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
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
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
      </div>
    );
  }
}

export default Grid;



