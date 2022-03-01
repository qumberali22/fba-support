import PropTypes from 'prop-types';
import React from 'react';
import _, { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, notification, Tag, Switch, Descriptions, Popconfirm, Modal, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { downloadPurchaseOrderPDF } from '../../actions/utils/generatePDF';
import pendingPoStatus from '../../constants/poStatuses';
import { exportAsXlsx } from '../../actions/utils/export';
import { DECIMAL, wholeNumber } from '../../../utils/regex';
import { formatDefaultCurrency } from '../../../utils/format';
const { confirm } = Modal;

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
    const { getPendingPoDetails, getTotalQuantities, match } = this.props;
    const { params } = match || {};
    const { id } = params || {};

    getPendingPoDetails(id)
      .then(() => getTotalQuantities([], id));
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

  selectPendingRow = () => {
    const selectedPendingIdList = [];
    this.gridApi.forEachNodeAfterFilter((node) => {
      const { data } = node;
      if (node.selected) {
        selectedPendingIdList.push(data.id);
      }
    });

    const { getTotalQuantities, match } = this.props;
    const { params } = match || {};
    const { id } = params || {};

    getTotalQuantities(selectedPendingIdList, id);
  }

  columnDefinitions = [
    {
      headerName: '',
      field: 'checkboxColumn',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
    },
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
      cellRenderer: ({ data }) => {
        const { vendoritem } = data || {};
        const { seller_sku, vendortitle, vendorasin } = vendoritem || {};
        const { name } = vendorasin || {};
        const { item_name } = seller_sku || {};
        return (item_name || vendortitle || name || 'N/A')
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
    },
    {
      headerName: 'Fnsku',
      field: 'vendoritem.seller_sku.fnsku',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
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
      field: 'vendoritem.vendorasin.upc',
      width: 120,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Vendor UPC',
      field: 'vendoritem.upc',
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
      headerName: 'Missing',
      field: 'missing',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value || value >= 0) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: '@Vendor',
      children: [{
        headerName: 'On Order',
        field: 'order_quantity',
        width: 100,
        editable: () => this.props?.pending_PoIndex?.charged ? false : true,
        cellRendererFramework: (params) => {
          let { value } = params;
          return (
            <div>
              {value ? value : 0}
              {!this.props?.pending_PoIndex?.charged && <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />}
            </div>
          );
        },
        valueSetter: ({ oldValue, newValue, data }) => {
          if (oldValue == newValue || !wholeNumber.test(newValue)) return false;
          data.order_quantity = newValue;
          return true;
        }
      }, {
        headerName: 'On Invoice',
        field: 'quantity_on_invoice',
        width: 120,
        editable: true,
        exportRenderer: ({ value }) => value || 0,
        cellRendererFramework: (params) => {
          let { value } = params;
          return (
            <div>
              {value || 0}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: ({ oldValue, newValue, data }) => {
          if (newValue.length > 8) {
            notification.error({
              message: 'Value is Too Long',
              top: 65
            })
            return false
          }
          if (oldValue == newValue || !wholeNumber.test(newValue)) {
            return false
          };
          data.quantity_on_invoice = newValue;
          return true;
        }
      }]
    }, {
      headerName: '@3PL',
      children: [{
        headerName: 'Recieved',
        field: 'received_quantity',
        width: 100,
        filter: false,
        cellStyle: (params) => {
          const { data, value } = params;
          const { quantity_on_invoice } = data;
          if (value && value == quantity_on_invoice) {
            return {
              "background-color": "green",
              color: "white"
            }
          }
          else {
            return null;
          }
        },
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }, {
        headerName: 'Pending',
        field: 'warehouse_pending_quantity_in_units',
        width: 100,
        cellRenderer: ({ value }) => {
          if (value || value >= 0) {
            return value;
          }
          return 'N/A';
        },
      }, {
        headerName: 'Shipped',
        children: [{
          headerName: 'In Units',
          field: 'shipped_to_amz_in_units',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0) {
              return value;
            }
            return 'N/A';
          },
        }, {
          headerName: 'Bundle',
          field: 'shipped_to_amz',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0) {
              return value;
            }
            return 'N/A';
          }
        },]
      }]
    }, {
      headerName: '@Amazon',
      children: [{
        headerName: 'Received',
        children: [{
          headerName: 'In Units',
          field: 'amz_received_quantity_in_units',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0) {
              return value;
            }
            return 'N/A';
          },
        }, {
          headerName: 'Bundle',
          field: 'amz_received_quantity',
          width: 100,
          cellRenderer: ({ value }) => {
            if (value || value >= 0) {
              return value;
            }
            return 'N/A';
          }
        },]
      }, {
        headerName: 'Reimbursed',
        field: 'reimbursed',
        width: 120,
        editable: true,
        exportRenderer: ({ value }) => value || 'N/A',
        cellRendererFramework: (params) => {
          let { value } = params;
          return (
            <div>
              {value ? value : "N/A"}
              <Icon
                type="edit"
                style={{ float: "right", fontSize: "16px", marginTop: "5px" }}
              />
            </div>
          );
        },
        valueSetter: ({ oldValue, newValue, data }) => {
          if (oldValue == newValue || !DECIMAL.test(newValue)) return false;
          data.reimbursed = newValue;
          return true;
        }
      }]
    }, {
      headerName: 'Cost',
      children: [{
        headerName: 'Unit',
        field: 'cost',
        width: 100,
        editable: true,
        exportRenderer: ({ value }) => this.formatAmount(value),
        cellRendererFramework: (params) => {
          let { value } = params;

          return (
            <div>
              {this.formatAmount(value)}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: ({ oldValue, newValue, data }) => {
          if (oldValue == newValue || !DECIMAL.test(newValue)) return false;
          data.cost = newValue;
          return true;
        }
      }, {
        headerName: 'Ship Fee',
        field: 'ship_fee',
        width: 100,
        editable: true,
        filter: false,
        exportRenderer: ({ value }) => this.formatAmount(value),
        cellRendererFramework: (params) => {
          let { value } = params;

          return (
            <div>
              {this.formatAmount(value)}
              <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
            </div>
          );
        },
        valueSetter: ({ oldValue, newValue, data }) => {
          if (oldValue == newValue || !DECIMAL.test(newValue)) return false;
          data.ship_fee = newValue;
          return true;
        }
      }, {
        headerName: 'On Order',
        field: 'order_cost',
        width: 100,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }, {
        headerName: 'On Invoice',
        field: 'invoice_cost',
        width: 110,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }, {
        headerName: 'Bundle',
        field: 'bundle_cost',
        width: 100,
        cellRenderer: ({ value }) => this.formatAmount(value)
      }]
    }, {
      headerName: "Invoice #",
      field: "invoice_number",
      width: 130,
      editable: true,
      filter: false,
      exportRenderer: ({ value }) => value || 'N/A',
      cellRendererFramework: (params) => {
        let { value } = params;

        return (
          <div>
            {value ? value : 'N/A'}
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
          </div>
        );
      },
      valueSetter: ({ oldValue, newValue, data }) => {
        if (oldValue == newValue) return false;
        data.invoice_number = newValue;
        return true;
      }
    }, {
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
        if (value || value >= 0) {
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
        if (value || value >= 0) {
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
        if (value || value >= 0) {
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
        if (value || value >= 0) {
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
        if (value || value >= 0) {
          return value;
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Vendor Credit',
      field: 'vendor_credit',
      width: 150,
      editable: true,
      exportRenderer: ({ value }) => value || 0,
      valueSetter: ({ oldValue, newValue, data }) => {
        if (oldValue == newValue || !DECIMAL.test(newValue)) return false;
        data.vendor_credit = newValue;
        return true;
      },
      cellRendererFramework: ({ value }) => (
        <div>
          {formatDefaultCurrency({ value })}
          <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
        </div>
      )
    },
    {
      headerName: 'Notes',
      field: 'notes',
      width: 120,
      editable: true,
      exportRenderer: ({ value }) => value || 'N/A',
      valueSetter: ({ oldValue, newValue, data }) => {
        if (oldValue == newValue) return false;
        data.notes = newValue;
        return true;
      },
      cellRendererFramework: ({ value }) => (
        <div>
          {value || 'N/A'}
          <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
        </div>
      )
    },
    {
      headerName: 'Corrective Action',
      field: 'corrective_action',
      width: 230,
      editable: true,
      exportRenderer: ({ value }) => value || 'N/A',
      valueSetter: ({ oldValue, newValue, data }) => {
        if (oldValue == newValue) return false;
        data.corrective_action = newValue;
        return true;
      },
      cellRendererFramework: ({ value }) => (
        <div>
          {value || 'N/A'}
          <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
        </div>
      )
    },
    {
      headerName: 'Amazon Corrective Actions',
      field: 'amazon_corrective_actions',
      width: 170,
      editable: true,
      exportRenderer: ({ value }) => value || 'N/A',
      valueSetter: ({ oldValue, newValue, data }) => {
        if (oldValue == newValue) return false;
        data.amazon_corrective_actions = newValue;
        return true;
      },
      cellRendererFramework: ({ value }) => (
        <div>
          {value || 'N/A'}
          <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px' }} />
        </div>
      )
    },
    {
      headerName: "Actions",
      width: 100,
      sortable: false,
      pinned: "right",
      cellRendererFramework: (params) => {
        const { data } = params;
        const { id, received_quantity } = data;
        const { pending_PoIndex } = this.props || {};
        const { charged } = pending_PoIndex || {};
        return (
          <Tooltip title={charged ? "You cannot delete as PO is already charged" : received_quantity > 0 ? "You cannot remove as some quantity is already received." : "delete"}>
            <Button
              disabled={(received_quantity > 0) || charged ? true : false}
              onClick={() => this.handleDeletePo(id)}
              style={{ width: 35, marginRight: "5px" }}
              size="small"
            >
              <Icon type="delete" />
            </Button>
          </Tooltip>
        )
      }
    },
  ];
  handleDeletePo = (poId) => {
    const { deletePendingPO, getPendingPoDetails, getTotalQuantities, match } = this.props;
    const { params } = match || {};
    const { id } = params || {};
    confirm({
      okText: 'Delete',
      cancelText: 'Cancel',
      title: 'Are you sure you want to remove this Pending Po?',
      onOk() {
        deletePendingPO(poId).then(() => {
          getPendingPoDetails(id)
            .then(() => getTotalQuantities([], id));
        });
      },
      onCancel() { },
    });
  }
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
    const { setSortOptions, getPendingPoIndices, getPendingPoDetails } = this.props;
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
    const { getPendingPoDetails, getTotalQuantities } = this.props;
    const { pending_PoIndex } = this.props;
    const { id } = pending_PoIndex;
    getPendingPoDetails(id);
    getTotalQuantities([], id);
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
    const { pendingPos } = this.props;
    const columns = this.columnApi
      .getAllDisplayedColumns()
      .map(({ colDef }) => colDef)
      .filter(({ headerName }) => headerName && headerName !== 'Actions');

    exportAsXlsx({
      gridData: pendingPos,
      columns,
      sheetName: 'Pending POs',
      fileName: `Pending_POs_${Date.now()}`,
    });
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

  handleOnChangedCell = ({ colDef, newValue, node, oldValue }) => {
    const { updatePendingPo } = this.props;
    const { field } = colDef;
    const { data } = node;

    updatePendingPo({
      id: data.id,
      updateObj: { [field]: newValue }
    })
      .then(({ payload }) => {
        if (!payload) {
          node.data[field] = oldValue;
          this.gridApi.refreshCells({
            rowNodes: [node],
            force: true
          });
          return;
        }

        node.data = payload.pending_po;
        this.gridApi.refreshCells({
          rowNodes: [node],
          force: true
        });

      });
  }

  render() {
    const { pagination, total_records, pendingPos, fetching, stats } = this.props;
    const { amz_received_cost,
      amz_received_quantity,
      cost_on_invoice,
      order_cost,
      order_quantity,
      quantity_on_invoice,
      reimbursed_cost,
      reimbursed_quantity,
      shipped_to_amz_cost,
      shipped_to_amz_quantity,
      warehouse_pending_cost,
      warehouse_pending_quantity,
      warehouse_received_cost,
      warehouse_received_quantity } = stats || {};

    return (
      <div id='mainDivForPendingPos' style={{ height: '80%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '65px' }}
          title='Pending POs'
          extra={[
            <Input
              key='3'
              onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }}
              placeholder='Search ...'
              suffix={
                <Tooltip key='3a' title="Search by ASIN/UPC/Vendor UPC/Vendor title/Fnsku">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              style={{ width: 260 }} />,
            <Button type="primary" onClick={this.onBtnExport}>Export</Button>
          ]}
        />
        <div style={{ textAlign: 'center' }}>
          <Spin tip='Loading...' spinning={fetching}>
            <Row>
              <Col span={8}>
                <Descriptions bordered title="@Vendor" size="small" column={1}>
                  <Descriptions.Item label="Total Ordered">{order_quantity ? `${order_quantity} Units,  ` : `0 Units  ,`}{order_cost ? `${this.formatAmount(order_cost)}` : `$0.00`}</Descriptions.Item>
                  <Descriptions.Item label="Total On Invoice">{quantity_on_invoice ? `${quantity_on_invoice} Units,  ` : `0 Units  ,`}{cost_on_invoice ? `${this.formatAmount(cost_on_invoice)}` : `$0.00`}</Descriptions.Item>
                </Descriptions>
              </Col>
              <Col span={8}>
                <Descriptions bordered title="@3PL" size="small" column={1}>
                  <Descriptions.Item label="Total Received">{warehouse_received_quantity ? `${warehouse_received_quantity} Units  ,` : `0 Units  ,`}{warehouse_received_cost ? `${this.formatAmount(warehouse_received_cost)}` : `$0.00`}</Descriptions.Item>
                  <Descriptions.Item label="Total Shipped">{shipped_to_amz_quantity ? `${shipped_to_amz_quantity} Units,  ` : `0 Units  ,`}{shipped_to_amz_cost ? `${this.formatAmount(shipped_to_amz_cost)}` : `$0.00`}</Descriptions.Item>
                  <Descriptions.Item label="Total Pending">{warehouse_pending_quantity ? `${warehouse_pending_quantity} Units  ,` : `0 Units  ,`}{warehouse_pending_cost ? `${this.formatAmount(warehouse_pending_cost)}` : `$0.00`}</Descriptions.Item>
                </Descriptions>
              </Col>
              <Col span={8}>
                <Descriptions bordered title="@Amazon" size="small" column={1}>
                  <Descriptions.Item label="Total Received">{amz_received_quantity ? `${amz_received_quantity} Units,  ` : `0 Units  ,`}{amz_received_cost ? `${this.formatAmount(amz_received_cost)}` : `$0.00`}</Descriptions.Item>
                  <Descriptions.Item label="Total Reimbursed">{reimbursed_quantity ? `${reimbursed_quantity} Units,  ` : `0 Units  ,`}{reimbursed_cost ? `${this.formatAmount(reimbursed_cost)}` : `$0.00`}</Descriptions.Item>
                </Descriptions>
              </Col>
            </Row>
          </Spin>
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
              onCellValueChanged={this.handleOnChangedCell}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              onSelectionChanged={this.selectPendingRow}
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

