import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Tag, Switch, Descriptions, Popconfirm, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { downloadPurchaseOrderPDF } from '../../actions/utils/generatePDF';
import pendingPoStatus from '../../constants/poStatuses';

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
    const { getPendingPoDetails } = this.props;
    const queryString = location.pathname;
    const formattedQueryString = queryString.split('/');
    const poId = Number(formattedQueryString[3]);
    getPendingPoDetails(poId);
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
  pendingPoUpdate = (params) => {
    const { updatePendingPo } = this.props;
    let { newValue, oldValue , colDef, node } = params;
    let { field } = colDef;
    const { id } = params.data;

    const pending_po_index = {
    }
    pending_po_index[field] = newValue;
    let isValueChanged = false;
    if (newValue) {
      if(field == "invoice_number"){
        newValue = newValue;
        oldValue = oldValue;
          params.data[field]= newValue;
          isValueChanged = true;
          updatePendingPo({
            id,
            updateObj: pending_po_index
          }).then(({ payload }) => {
            if (payload) {
              node.data = payload.pending_po;
              this.gridApi.redrawRows({
                rowNodes: [node]
              });
            }
          });
      } else {
        if(field == "ship_fee" || field == "cost"){
          var isNumber = /^-?\d+\.?\d*$/.test(newValue);
          if (isNumber && !(isNaN(newValue)) && (!isEmpty(newValue)) && (!(newValue.trim() === ''))){
            newValue = parseFloat(newValue, 10);
            oldValue = parseFloat(oldValue, 10);
              if (newValue >= 0 && newValue !== oldValue) {
                params.data[field]= newValue;
                isValueChanged = true;
                updatePendingPo({
                  id,
                  updateObj: pending_po_index
                }).then(({ payload }) => {
                  if (payload) {
                    node.data = payload.pending_po;
                    this.gridApi.redrawRows({
                      rowNodes: [node]
                    });
                  }
                });
            }
        }
      } else {
          newValue = parseInt(newValue, 10);
          oldValue = parseInt(oldValue, 10);
          if (newValue >= 0 && newValue !== oldValue) {
            params.data[field]= newValue;
            isValueChanged = true;
            updatePendingPo({
              id,
              updateObj: pending_po_index
            }).then(({ payload }) => {
              if (payload) {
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
      headerName: 'ID',
      field: 'id',
      width: 70,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Name',
      field: 'vendortitle',
      width: 300,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'SKU',
      field: 'sku',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 160,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Active';
        }
        return 'Inactive';
      }
    }, {
      headerName: 'VendorSKU',
      field: 'vendor_sku',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'UPC',
      field: 'upc',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Quantity',
      children: [{
        headerName: 'Bundle',
        field: 'bundle_quantity',
        width: 100,
        cellRenderer: ({ value }) => (value || 0)
      }]
    }, {
      headerName: '@Vendor',
      children: [{
        headerName: 'On Order',
        field: 'order_quantity',
        width: 120,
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
        valueSetter: this.pendingPoUpdate
      }, {
        headerName: 'On Invoice',
        field: 'quantity_on_invoice',
        width: 100,
        editable: true,
        cellRendererFramework: (params) => {
          let { value } = params;
          return (
            <div>
              { value? value : 0 }
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: this.pendingPoUpdate
      }]
    }, {
      headerName: '@3PL',
      children: [{
        headerName: 'Recieved',
        field: 'received_quantity',
        width: 100,
        width: 120,
        filter: false,
        cellStyle: (params) => {
           const { data, value } = params;
           const { quantity_on_invoice } = data;
          if(value && value == quantity_on_invoice)
          {
            return {
              "background-color": "green",
              color: "white"
            }
          }
          else{
            return null;
          }
        },
        cellRenderer: ({ value }) => {
          if (value || value >= 0){
            return value;
          }
          return 'N/A';
        },
      },{
        headerName: 'Pending',
        field: 'warehouse_pending_quantity',
        width: 120,
        cellRenderer: ({ value }) => {
          if (value || value >= 0){
            return value;
          }
          return 'N/A';
        },
      }, {
        headerName: 'Shipped',
        field: 'in_shipment_quantity',
        width: 100,
        cellStyle: (params) => {
          const { data, value } = params;
          const { received_quantity } = data;
          if(value && value == received_quantity)
          {
            return {
              "background-color": "green",
              color: "white"
            }
          }
          else{
            return null;
          }
        },
       cellRenderer: ({ value }) => {
         if (value || value >= 0){
           return value;
         }
         return 'N/A';
       },
      }]
    }, {
      headerName: '@Amazon',
      children: [{
        headerName: 'Received',
        field: 'amz_received_quantity',
        width: 120,
        cellStyle: (params) => {
          const { data, value } = params;
          const { shipped } = data;
          if(value && value == shipped)
          {
            return {
              "background-color": "green",
              color: "white"
            }
          }
          else{
            return null;
          }
        },
       cellRenderer: ({ value }) => {
         if (value || value >= 0){
           return value;
         }
         return 'N/A';
       },
      }, {
        headerName: 'Reimbursed',
        field: 'reimbursed',
        width: 100,
        cellRenderer: ({ value }) => {
          if (value || value >= 0){
            return value;
          }
          return 'N/A';
        }
      }]
    }, {
      headerName: 'Cost',
      children: [{
        headerName: 'Unit',
        field: 'cost',
        width: 100,
        editable: true,
        cellRendererFramework: (params) => {
          let { value } = params;
     
          return (
            <div>
              { this.formatAmount(value) }
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: this.pendingPoUpdate
      }, {
        headerName: 'Ship Fee',
        field: 'ship_fee',
        width: 100,
        editable: true,
        filter: false,
        cellRendererFramework: (params) => {
          let { value } = params;
  
          return (
            <div>
              { this.formatAmount(value) }
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: this.pendingPoUpdate
      }, {
        headerName: 'Order',
        field: 'order_cost',
        width: 100,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }, {
        headerName: 'Bundle',
        field: 'bundle_cost',
        width: 100,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }]
    },{
      headerName: "Invoice #",
      field: "invoice_number",
      width: 130,
      editable: true,
      filter: false,
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <div>
            {value ? value : 'N/A'}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: this.pendingPoUpdate
    },{
      headerName: 'Date',
      field: 'created_at',
      width: 130,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    },
    {
      headerName: 'BBP',
      field: 'buy_box_price',
      width: 110,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'SalesRank',
      field: 'sales_rank',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Profit',
      field: 'profit',
      width: 110,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Margin',
      field: 'margin',
      width: 110,
      cellRenderer: ({ value }) => this.formatPercent(value)
    },
    {
      headerName: 'FBAfee',
      field: 'fba_fee',
      width: 110,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'ComPCT',
      field: 'commission_pct',
      width: 110,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'ComFee',
      field: 'commissiion_fee',
      width: 110,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'OFFER',
      field: 'total_offers',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'FBA',
      field: 'fba_offers',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'FBM',
      field: 'fbm_offers',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'ITEM ID',
      field: 'item_id',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value || value >= 0){
          return value;
        }
        return 'N/A';
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getPendingPoDetails } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    setPageNumber(1);
    setPageSize(pageSize);
    getPendingPoDetails(id);
  }

  onPageChange = (pageNumber) => {
    const { getPendingPoDetails, setPageNumber } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    setPageNumber(pageNumber);
    getPendingPoDetails(id);
  }

  onSortChange = (params) => {
    const { setSortOptions, getPendingPoIndices } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getPendingPoDetails(id);
  }

  refreshGrid = () => {
    const { getPendingPoDetails } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    getPendingPoDetails(id);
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
  onBtnExport = () => {
    var excelParams = {
      columnKeys: ['id', 'vendortitle', 'sku', 'asin'],
      allColumns: false,
      fileName: 'Pending Pos.csv',
      skipHeader: false
  }
    this.gridApi.exportDataAsCsv(excelParams);
  };

  onKeywordFilterChange = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getPendingPoDetails } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    const keyword = event.target.value;
    setKeywordFilter(keyword);
    setPageNumber(1);
    getPendingPoDetails(id);
  }, 500)

  render() {
    const { pagination, total_records, pendingPos, fetching } = this.props;
    // const {  } = pendingPos;
    
    return (
      <div id='mainDivForPendingPos' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '65px' }}
          title='Pending POs'
          extra={[
            <Input key='3' onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }} placeholder='Search by ASIN, SKU and Product Name' style={{ width: 260 }} />,
            <Button type="primary" onClick={this.onBtnExport}>Export</Button>
          ]}
        />
        <div style={{ textAlign:'center' }}>
          <Row>
            <Col span={8}>
              <Descriptions bordered title="@Vendor" size="small" column={1}>
                <Descriptions.Item label="Total Ordered">123</Descriptions.Item>
                <Descriptions.Item label="Total On Invoice">123</Descriptions.Item>
              </Descriptions>
            </Col>
            <Col span={8}>
              <Descriptions bordered title="@3PL" size="small" column={1}>
                <Descriptions.Item label="Total Received">123</Descriptions.Item>
                <Descriptions.Item label="Total Shipped">123</Descriptions.Item>
                <Descriptions.Item label="Total Pending">123</Descriptions.Item>
              </Descriptions>
              </Col>
            <Col span={8}>
              <Descriptions bordered title="@Amazon" size="small" column={1}>
                <Descriptions.Item label="Total Received">123</Descriptions.Item>
                <Descriptions.Item label="Total Reimbursed">123</Descriptions.Item>
              </Descriptions>
            </Col>
          </Row>
        </div>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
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

