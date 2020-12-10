import React from 'react';
import { round, filter } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, DatePicker, Tag, Popconfirm, Pagination, Range, Icon, PageHeader, Input, Row, Col, Select, Button, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import pendingPosStatus from '../../constants/posStatuses';
import { exportData } from './export';

const { Option } = Select;
const { RangePicker } = DatePicker;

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

class allOrdersGrid extends React.Component {
  componentDidMount() {
    const { getPendingPos, getVendors, getUsers } = this.props;
    getPendingPos();
    getVendors();
    getUsers();
  }

  state = {
    selectedVendor: null,
    userId: null,
    selectedRows: []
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

  pendingPosUpdate = (params) => {
    const { updatePendingPos, updateOrderId, getPendingPos } = this.props;
    let { newValue, oldValue , colDef, node } = params;
    let { field } = colDef;
    const { id, pending_po_index } = params.data;
    if(newValue == 'N/A'){
      newValue= '';
    }
    const pending_pos_index = {
    }
    pending_pos_index[field] = newValue;
    let isValueChanged = false;
    if (newValue || newValue == '') {
      if(field == "status"){
        newValue = newValue;
        oldValue = oldValue;
          params.data[field]= newValue;
          isValueChanged = true;
          updatePendingPos({
            id,
            updateObj: pending_pos_index
          }).then((payloads)=>{
            if (payloads) {
              const { payload } = payloads;
              node.data = payload.pending_po;
              this.gridApi.redrawRows({
                rowNodes: [node]
              });
            }
          });
      } else if (field == "pending_po_index.order_id" ) {
        newValue = newValue;
        oldValue = oldValue;
          isValueChanged = true;
          updateOrderId(pending_po_index.id, newValue).then(()=> {
            getPendingPos();
          }).catch(() => {
            getPendingPos();
          });
      } else{
        if(field == "cost"){
          newValue = parseFloat(newValue, 10);
          oldValue = parseFloat(oldValue, 10);
          if (newValue > 0 && newValue !== oldValue) {
            params.data[field]= newValue;
            isValueChanged = true;
            updatePendingPos({
              id,
              updateObj: pending_pos_index
            }).then((payloads)=>{
              if (payloads) {
                const { payload } = payloads;
                node.data = payload.pending_po;
                this.gridApi.redrawRows({
                  rowNodes: [node]
                });
              }
            });
          }
          else {
            notification.warning({
              message: 'Please Enter a Valid Cost Value',
              top: 60
            });
          }
        }
        else{
          newValue = parseInt(newValue, 10);
          oldValue = parseInt(oldValue, 10);
          if (newValue >= 0 && newValue !== oldValue) {
            params.data[field]= newValue;
            isValueChanged = true;
            updatePendingPos({
              id,
              updateObj: pending_pos_index
            }).then((payloads)=>{
              if (payloads) {
                const { payload } = payloads;
                node.data = payload.pending_po;
                this.gridApi.redrawRows({
                  rowNodes: [node]
                });
              }
            });
          }
        }

      }
      
    }

    return isValueChanged;
  }

  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      sortable: false,
      headerCheckboxSelection: true
    },
    {
      headerName: 'Customer',
      field: 'customer',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'PO #',
      field: 'pending_po_index.po_code',
      width: 150,
      cellRenderer: ({ value, data }) => {
        const { po_name } = data.pending_po_index;

        return (value || po_name || 'N/A');
      }
    }, {
      headerName: 'Product Name',
      field: 'vendortitle',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Seller SKU',
      field: 'sku',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'ASIN',
      field: 'asin',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return `<a target="_blank" href='https://sellercentral.amazon.com/productsearch?q=${value}'>${value}</a>`;
        }
        return 'N/A';
      }
    },{
      headerName: 'Vendor SKU',
      field: 'vendor_sku',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Status',
      field: 'status',
      width: 135,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Active';
        }
        return 'Inactive';
      }
    }, {
      headerName: "PO Status",
      field: "status",
      width: 120,
      editable: true,
      cellEditor: 'agSelectCellEditor',
      cellEditorParams: {
        values: ['N/A', 'Backorder', 'Mismatch', 'Confirmed', 'Discontinued', 'Cancelled', 'Completed'],
       },
      cellRendererFramework: (params) => {
        const { value } = params;
        if (value) {
          return (
            <div>
              <Tag
                color={
                  value === "Completed"
                    ? "#23C220"
                    : value === "Backorder"
                    ? "#EA9604"
                    : value === "Discontinued"
                    ? "#3033F7"
                    : value === "Cancelled"
                    ? "#E53838"
                    : value === "Confirmed"
                    ? "#9A34EA"
                    : value === "Mismatch"
                    ? "#EF62DE"
                    : "#40A2FF"
                }
              >
                {value}
              </Tag>
            </div>
          );
        }
        return <div>N/A</div>;
      },
      valueSetter: this.pendingPosUpdate,
    }, {
      headerName: 'Created',
      field: 'created_at',
      sortable: true,
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Vendor',
      field: 'vendor',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Quantity',
      children: [
        {
          headerName: 'Bundle',
          field: 'bundle_quantity',
          sortable: true,
          width: 100,
          editable: true,
          cellRendererFramework: (params) => {
            let { value } = params;

            return (
              <div>
                {(value && (value > 0)) ? value : 'N/A'}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          },
          valueSetter: this.pendingPosUpdate
        },
        {
          headerName: 'Ordered',
          field: 'order_quantity',
          sortable: true,
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Received',
          field: 'received_quantity',
          sortable: true,
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }, {
          headerName: 'In Shipment Qty',
          field: 'shipped_to_amz',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },{
          headerName: 'Paid',
          field: 'paid_qty',
          sortable: true,
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }, {
          headerName: 'Confirmed',
          field: 'confirmed_qty',
          sortable: true,
          width: 110,
          editable: true,
          cellRendererFramework: (params) => {
            let { value } = params;

            return (
              <div>
                {value ? value : 0}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          },
          valueSetter: this.pendingPosUpdate
        }
      ]
    }, {
      headerName: 'Order Id',
      field: 'pending_po_index.order_id',
      width: 150,
      editable: true,
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <div>
            {value ? value : 'N/A'}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.pendingPosUpdate
    }, {
      headerName: 'Cost',
      children: [
        {
          headerName: 'Unit',
          field: 'cost',
          sortable: true,
          width: 100,
          editable: true,
          comparator: function (number1, number2) { 
            if (number1 === null && number2 === null) {
                return 0;
            }
            if (number1 === null) {
              return -1;
            }
            if (number2 === null) {
                return 1;
            }
            return number1 - number2;
          },
          cellRendererFramework: (params) => {
            let { value } = params;

            value = this.formatAmount(value);

            return (
              <div>
                {value}
                <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
              </div>
            );
          },
          valueSetter: this.pendingPosUpdate
        },
        {
          headerName: 'Order',
          field: 'order_cost',
          sortable: true,
          width: 100,
          comparator: function (number1, number2) { 
            if (number1 === null && number2 === null) {
                return 0;
            }
            if (number1 === null) {
              return -1;
            }
            if (number2 === null) {
                return 1;
            }
            return number1 - number2;
          },
          cellRenderer: ({ value }) => {
            return this.formatAmount(value);
          }
        },
        {
          headerName: 'Confirmed',
          field: 'confirmed_cost',
          sortable: true,
          width: 100,
          comparator: function (number1, number2) { 
            if (number1 === null && number2 === null) {
                return 0;
            }
            if (number1 === null) {
              return -1;
            }
            if (number2 === null) {
                return 1;
            }
            return number1 - number2;
          },
          cellRenderer: ({ value }) => {
            return this.formatAmount(value);
          }
        }
      ]
    }, {
      headerName: 'Date',
      field: 'created_at',
      width: 120,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Tracking #',
      field: 'pending_po_index.tracking_number',
      width: 130,
      cellRenderer: ({ value }) => (value || 'N/A')
    }, {
      headerName: 'Invoice #',
      field: 'invoice_number',
      width: 130,
      cellRenderer: ({ value }) => (value || 'N/A')
    }, {
      headerName: 'Vendor Invoice',
      field: 'pending_po_index.invoice_file.url',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return `<a href=${value} target="_blank"> ${value} </a>`;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Prep Fee',
      children: [
        {
          headerName: 'Labeling',
          field: 'lebeling_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Bubble',
          field: 'bubble_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },

        {
          headerName: 'Polybag',
          field: 'polybag_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Bundle',
          field: 'bundle_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Box',
          field: 'box_fee',
          width: 90,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }]
    }, {
      headerName: 'Date invoiced',
      field: 'date_invoiced',
      width: 120,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Remaining',
      field: 'remained',
      sortable: true,
      width: 100,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Actions',
      width: 85,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({
        data: {
          id, received_quantity, pending_po_index
        }
      }) => {
        const showDeleteButton = () => {
          const { charged } = pending_po_index;
          const message = charged ? 'it is charged' : 'some quantity has already been recieved';
          if(received_quantity > 0 || charged){
            return (
<<<<<<< Updated upstream
              <Tooltip title = {`You cannot delete as ${ message }`}>
=======
<<<<<<< HEAD

              <Tooltip title="You cannot delete as some quantity has already been recieved">
=======
              <Tooltip title = {`You cannot delete as ${ message }`}>
>>>>>>> 439dd76e5c8637a5fbd76626225231a727222b60
>>>>>>> Stashed changes
              <Button style={{ width: 35, marginRight: 5 }} size="small" disabled>
                <Icon type="delete" />
              </Button>
            </Tooltip>
            );
          }
          else {
            return(
              <Popconfirm
                placement="left"
                title="Do you want to delete this pending po?"
                onConfirm={() => this.handleDeletePO(id)}
                okText="Yes"
                cancelText="No"
              >
                <Tooltip title="Delete Pending Po">
                  <Button style={{ width: 35, marginRight: 5 }} size="small">
                    <Icon type="delete" />
                  </Button>
                </Tooltip>
              </Popconfirm>
            );
          }
        }
        return (
          <div style={{ textAlign: "center" }}>
            {showDeleteButton()}
          </div>
        );
      }
     
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPendingPos } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getPendingPos();
  }

  handleDeletePO = (id) => {
    const { deletePendingPO, getPendingPos } = this.props;
    deletePendingPO(id).then(() => {
      getPendingPos();
    });
  }

  onPageChange = (pageNumber) => {
    const { getPendingPos,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getPendingPos();
  }

  onSortChange = (params) => {
    const { setSortOptions, getPendingPos } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPendingPos();
  }

  refreshGrid = () => {
    const { getPendingPos } = this.props;
    getPendingPos();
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

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPendingPos } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getPendingPos();
  }, 1000)

  selectPosStatus = (status) => {
    const { setPosStatusFilter, setPageNumber, getPendingPos } = this.props;
    setPosStatusFilter(status);
    setPageNumber(1);
    getPendingPos();
  }

  selectVendorFilter = (vendorId) => {
    const { setVendorNameFilter, setPageNumber, getPendingPos } = this.props;
    const { vendors } = this.props;
    if(vendorId){
      this.setState({ selectedVendor: vendorId });
      setVendorNameFilter(Number(vendorId));
      setPageNumber(1);
      getPendingPos();
    }
    else {
      this.setState({ selectedVendor: null });
      setVendorNameFilter(Number(vendorId));
      setPageNumber(1);
      getPendingPos();
    }

  }
  selectUserFilter = (userId) => {
    this.setState({ selectedVendor: null });
    const { setUserNameFilter, setPageNumber, getPendingPos } = this.props;
    this.setState({ userId: (userId || null) });
    setUserNameFilter(Number(userId));
    setPageNumber(1);
    getPendingPos();
  }
  handleDateChange = (date, dateString) => {
    const { setPosDateRangeFilter, getPendingPos, setPageNumber } = this.props;

    let [startDate, endDate] = date;

    setPosDateRangeFilter(startDate, endDate);
    setPageNumber(1);
    getPendingPos();
  };

  onBtnExport = () => {
    const { selectedRows } = this.state;
    exportData({ gridData: selectedRows });
  };

  handleRowSelected = () => {
    const rows = this.gridApi.getSelectedRows();
    this.setState({ selectedRows: rows });
  }

  render() {
    const {
      pagination,
      vendors,
      total_records,
      pendingPos,
      users,
      fetching,
      currentUser,
      fetchingVendor,
      fetchingUser
    } = this.props;
    const isAdmin = currentUser && (currentUser.owner_worker || currentUser.is_admin || currentUser.is_affiliate_manager || currentUser.worker_of_affiliate);

    const { selectedVendor, userId, selectedRows } = this.state;
    let vendorNamesList = [];
    const statuses = pendingPosStatus.map(({ key, value }) => {
      return <Option key={key}>{value}</Option>;
    });
    if (vendors && vendors.length) {
      let filteredVendors = vendors;
      if(userId){
        filteredVendors = vendors.filter(({ user_id }) => user_id == userId);
      }
      vendorNamesList = filteredVendors.map(({id, name}) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    
    let usersList = [];
    if (users && users.length) {
      usersList = users.map(({id, full_name}) => {
        let user_name;
        if (full_name && full_name !== " "){
          let user_name;
          user_name = full_name.trim();
          return <Option key={id} value={id} label={user_name}> <div>{user_name}</div> </Option>
        } 
      });
    }

    return (
      <div
        id="mainDivForPendingPos"
        style={{ height: "100%", marginLeft: "-20px", marginRight: "-20px" }}
      >
        <PageHeader
          style={{ height: "54px" }}
          title="Pending Pos"
          extra={[
            <Select
              key="1"
              showSearch
              allowClear
              optionFilterProp="children"
              style={{ width: "150px", marginRight: 5 }}
              placeholder="Select Pos Status"
              onChange={this.selectPosStatus}
            >
              {statuses}
            </Select>,
            <Select
              key="2"
              allowClear
              showSearch
              loading={fetchingVendor}
              value={ selectedVendor || undefined }
              optionFilterProp="children"
              style={{ width: "200px", marginRight: 5 }}
              placeholder="Search by Vendors"
              onChange={this.selectVendorFilter}
            >
              {vendorNamesList && vendorNamesList}
            </Select>,
            isAdmin
            && (
              <Select
                key="3"
                allowClear
                showSearch
                loading={fetchingUser}
                optionFilterProp="label"
                style={{ width: "200px", marginRight: 5 }}
                placeholder="Search by User"
                onChange={this.selectUserFilter}>
                {usersList && usersList}
              </Select>
            ),
            <Input
              suffix={
                <Tooltip title="Product Name/Seller Sku/ASIN/PO #/Order ID/Tracking #">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              key="4"
              onChange={(e) => {
                e.persist();
                this.onKeywordFilterChange(e);
              }}
              placeholder="Search ..."
              style={{ width: 200, marginRight: 5 }}
            />,
            <Tooltip key="5" title="Select Date Range:">
              <RangePicker
                format={"MM/DD/YYYY"}
                allowClear={true}
                style={{ width: 250, marginRight: 5 }}
                onChange={this.handleDateChange}
              />
            </Tooltip>,
            <Button
              key="6"
              type="primary"
              disabled={!selectedRows || !selectedRows.length}
              onClick={this.onBtnExport}>
              Export
            </Button>
          ]}
        />
        <Spin tip="Loading..." spinning={fetching}>
          <div
            className="ag-theme-balham"
            style={{ height: "100%", padding: "10px" }}
          >
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection="multiple"
              deltaRowDataMode={true}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={pendingPos}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              onRowSelected={this.handleRowSelected}
              sideBar={sideBar}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: "5px", marginBottom: "3px", height: "33px" }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: "right" }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={["25", "50", "100"]}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total_records}
                onChange={this.onPageChange}
                showTotal={(total, range) =>
                  `${range[0]}-${range[1]} of ${total} items`
                }
              />
            </Col>
            <Col span={1}>
              <div>
                <Button
                  onClick={this.refreshGrid}
                  key="2"
                  type="primary"
                  icon="reload"
                ></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    );
  }
}
export default allOrdersGrid;



