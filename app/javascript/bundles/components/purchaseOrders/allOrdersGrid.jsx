import PropTypes from 'prop-types';
import React from 'react';
import { round } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Form, Modal, Popconfirm, notification, Tag, Switch, Descriptions, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { downloadPurchaseOrderPDF } from '../../actions/utils/generatePDF';
import pendingPosStatus from '../../constants/posStatuses';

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

class allOrdersGrid extends React.Component {
  constructor() {
    super();
    this.state = {
      selectedVendorInvoice: null,
      isModalVisible: false
    };
  }
  componentDidMount() {
    const { getPendingPos, getVendors, getUsers } = this.props;
    getPendingPos();
    getVendors();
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
  pendingPosUpdate = (params) => {
    const { updatePendingPos } = this.props;
    let { newValue, oldValue , colDef, node } = params;
    let { field } = colDef;
    const { id } = params.data;
    const pending_pos_index = {
    }
    pending_pos_index[field] = newValue;
    let isValueChanged = false;
    if (newValue) {
      if(field == "order_id"){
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

    return isValueChanged;
  }

  columnDefinitions = [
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
      headerName: 'Created',
      field: 'created_at',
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
          headerName: 'Ordered',
          field: 'order_quantity',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        },
        {
          headerName: 'Confirmed',
          field: 'confirmed_qty',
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
        },
        {
          headerName: 'Received',
          field: 'received_quantity',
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
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
        }, {
          headerName: 'Bundle',
          field: 'bundle_quantity',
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
        }
      ]
    }, {
      headerName: 'Cost',
      children: [
        {
          headerName: 'Unit',
          field: 'cost',
          width: 100,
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
        },
        {
          headerName: 'Order',
          field: 'order_cost',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0){
              return value;
            }
            return 'N/A';
          }
      }]
    }, {
      headerName: 'Shipped Packs',
      field: 'shipped_packs',
      width: 110,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Date',
      field: 'created_at',
      width: 158,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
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
      headerName: 'Vendor Invoice',
      field: 'pending_po_index.invoice_file.url',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return <a href={value} target="_blank"> {value} </a>;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Date invoiced',
      field: 'date_invoiced',
      width: 120,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Remaining',
      field: 'remained',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Order Id',
      field: 'order_id',
      width: 100,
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
      headerName: 'Actions',
      width: 85,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({
        data: {
          id, received_quantity
        }
      }) => {
        const showDeleteButton = () => {
          if(received_quantity > 0){
            return (
              
              <Tooltip title="You cannot delete as some quantity has already been recieved">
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

  handleVendorInvoiceClick = () => {
    this.setState({
      isModalVisible: true
    });
  }
  closeAddressModal = () => {
    this.setState({
      isModalVisible: false,
      selectedVendorInvoice: null
    });
  };
  cancelVendorInvoiceUpdate = () => {
    this.closeAddressModal();
    this.props.form.resetFields();
  };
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
  }, 500)

  selectPosStatus = (status) => {
    const { setPosStatusFilter, setPageNumber, getPendingPos } = this.props;
    setPosStatusFilter(status);
    setPageNumber(1);
    getPendingPos();
  }

  selectVendorFilter = (vendorId) => {
    const { setVendorNameFilter, setPageNumber, getPendingPos } = this.props;
    setVendorNameFilter(Number(vendorId));
    setPageNumber(1);
    getPendingPos();
  }
  selectUserFilter = (userId) => {
    const { setUserNameFilter, setPageNumber, getPendingPos } = this.props;
    setUserNameFilter(Number(userId));
    setPageNumber(1);
    getPendingPos();
  }

  render() {
    const { pagination, vendors, total_records, pendingPos, users, fetching } = this.props;
    // const { orders, fetching, total_records, pagination } = allOrders;
    const { getFieldDecorator } = this.props.form;
    let vendorNamesList = [];
    const statuses = pendingPosStatus.map(({ key, value }) => {
      return <Option key={key}>{value}</Option>;
    });
    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({id, name}) => {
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
              optionFilterProp="children"
              style={{ width: "220px", marginRight: 5 }}
              placeholder="Search by Vendors"
              onChange={this.selectVendorFilter}
            >
              {vendorNamesList && vendorNamesList}
            </Select>,
            <Select
            key="3"
            allowClear
            showSearch
            optionFilterProp="children"
            style={{ width: "220px", marginRight: 5 }}
            placeholder="Search by User"
            onChange={this.selectUserFilter}
          >
            {usersList && usersList}
          </Select>,
            <Input
              suffix={
                <Tooltip title="Product Name/Seller Sku/ASIN/PO #/Order ID">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              key="4"
              onChange={(e) => {
                e.persist();
                this.onKeywordFilterChange(e);
              }}
              placeholder="Search ..."
              style={{ width: 250 }}
            />,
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
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={pendingPos}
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
        <Modal
          visible={this.state.isModalVisible}
          style={{ width: "55%" }}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="25%"
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.cancelVendorInvoiceUpdate}
        >
          <div style={{ textAlign: "center" }}>
            <Form layout="vertical">
              <Row gutter={24}>
                <Col span={24}>
                  <Form.Item label="Name">
                    {getFieldDecorator("name", {
                      initialValue:
                        this.state.selectedVendorInvoice != null
                          ? this.state.selectedVendorInvoice.title
                          : null,
                      rules: [
                        {
                          required: true,
                          max: 180,
                          type: "string",
                          message: "Enter a valid address name",
                        },
                      ],
                    })(<Input />)}
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={24}>
                <Col>
                  <Form.Item label="Quantity">
                    {getFieldDecorator("quantity", {
                      initialValue:
                        this.state.selectedVendorInvoice != null
                          ? this.state.selectedVendorInvoice.address_line_1
                          : null,
                      rules: [
                        {
                          required: true,
                          max: 180,
                          type: "string",
                          message: "Enter a valid quantity",
                        },
                      ],
                    })(<Input type="number" />)}
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={24}>
                <Col>
                  <Form.Item label="Cost">
                    {getFieldDecorator("cost", {
                      initialValue:
                        this.state.selectedVendorInvoice != null
                          ? this.state.selectedVendorInvoice.address_line_1
                          : null,
                      rules: [
                        {
                          required: true,
                          max: 180,
                          type: "string",
                          message: "Enter a valid cost",
                        },
                      ],
                    })(<Input type="number" />)}
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </div>
        </Modal>
        <div style={{ marginTop: "5px", marginBottom: "3px", height: "33px" }}>
          <Row gutter={24}>
            {/* <Col span={12}>
              <Descriptions>
                <Descriptions.Item label="Total Quantity without Invoice:">
                  2331
                </Descriptions.Item>
                <Descriptions.Item label="Total Cost without Invoice:">
                  2132
                </Descriptions.Item>
              </Descriptions>
            </Col> */}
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
const Grid = Form.create({ name: "grid_orders_form" })(allOrdersGrid);
export default Grid;



