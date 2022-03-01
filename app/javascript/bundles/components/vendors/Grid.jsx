import React from "react";
import _, { round, find } from "lodash";
import moment from "moment";

import {
  Tooltip,
  Spin,
  Pagination,
  PageHeader,
  Input,
  Row,
  Col,
  Button,
  Drawer,
  Icon,
  Modal,
  Select
} from "antd";
import { AgGridReact } from "ag-grid-react";
import UpdateVendor from './UpdateVendor.jsx';

const { Option } = Select;
const { confirm } = Modal;

const formatAmount = amount => {
  let value = "N/A";
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }

  return value;
};

const sideBar = {
  toolPanels: [
    {
      id: "columns",
      labelDefault: "Columns",
      labelKey: "columns",
      iconKey: "columns",
      toolPanel: "agColumnsToolPanel",
      toolPanelParams: {
        suppressPivots: true,
        suppressPivotMode: true,
        suppressValues: true
      }
    },
    {
      id: "filters",
      labelDefault: "Filters",
      labelKey: "filters",
      iconKey: "filter",
      toolPanel: "agFiltersToolPanel"
    }
  ],
  defaultToolPanel: false
};

class Grid extends React.Component {

  state = {
    isDrawerVisible: false,
    selectedVendor: null
  }

  columnDefinitions = [
    {
      headerName: "Name",
      field: "name",
      width: 200,
      filter: false,
      sortable: true
    },
    {
      headerName: "User Category",
      field: "vendor_category_id",
      width: 150,
      filter: false,
      cellRenderer: (params) => {
        let { value } = params;

        let { categories } = this.props;
        categories = categories || [];
        const category = find(categories, { id: value })

        return (category && category.name) || 'N/A';
      },
    },
    {
      headerName: "Amazon Category",
      field: "amazon_category",
      width: 150,
      filter: false,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: "Lead Time",
      width: 160,
      filter: false,
      children: [
        {
          headerName: 'Min',
          field: "leadtime_min",
          width: 80,
          cellRenderer: ({ value }) => value || 'N/A'
        },
        {
          headerName: 'Max',
          field: "leadtime_max",
          width: 80,
          cellRenderer: ({ value }) => value || 'N/A'
        },
      ]
    },
    {
      headerName: "Phone NO.",
      field: "phone",
      width: 150,
      filter: false,
      cellRenderer: (params) => {
        let { value } = params;
        return (value || 'N/A');
      },
    },
    {
      headerName: "Email",
      field: "email",
      width: 150,
      filter: false,
      cellRenderer: (params) => {
        let { value } = params;
        return (value || 'N/A');
      },
    },
    {
      headerName: "Total POs",
      field: "total_pending_po_indices",
      width: 150,
      filter: false,
      cellRenderer: (params) => {
        let { value } = params;
        return (value || 'N/A');
      },
    },
    {
      headerName: "Account status",
      field: "account_status",
      width: 150,
      filter: false,
      cellRenderer: (params) => {
        let { value } = params;
        return (value || 'N/A');
      },
    },
    {
      headerName: "Vendor Note",
      field: "vendor_note",
      width: 220,
      filter: false,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Default Address',
      children: [
        {
          headerName: 'Name',
          width: 130,
          cellRenderer: (params) => {
            const { addresses } = params.data;
            const address = find(addresses, { default_address: true });
            const value = address && address.title;
            return (value || 'N/A');
          }
        },
        {
          headerName: 'Address Line 1',
          width: 120,
          cellRenderer: (params) => {
            const { addresses } = params.data;
            const address = find(addresses, { default_address: true });
            const value = address && address.address_line_1;
            return (value || 'N/A');
          }
        },
        {
          headerName: 'City',
          width: 100,
          cellRenderer: (params) => {
            const { addresses } = params.data;
            const address = find(addresses, { default_address: true });
            const value = address && address.city;
            return (value || 'N/A');
          }
        },
        {
          headerName: 'State',
          width: 100,
          cellRenderer: (params) => {
            const { addresses } = params.data;
            const address = find(addresses, { default_address: true });
            const value = address && address.state_or_province;
            return (value || 'N/A');
          }
        },
        {
          headerName: 'Zip Code',
          width: 100,
          cellRenderer: (params) => {
            const { addresses } = params.data;
            const address = find(addresses, { default_address: true });
            const value = address && address.zipcode;
            return (value || 'N/A');
          }
        },
      ]
    },
    {
      headerName: 'Actions',
      width: 130,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { id } = params.data;

        return (
          <div>
            <Tooltip title='Edit Vendor'>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => this.showVendorCreateOrUpdateDrawer(id)}
              >
                <Icon type='edit' />
              </Button>
            </Tooltip>
            <Tooltip title='Delete Vendor'>
              <Button
                style={{ width: 35 }}
                size='small'
                onClick={() => this.showVendorDeleteConfirm(id)}
              >
                <Icon type='delete' />
              </Button>
            </Tooltip>
          </div>
        )
      }
    }
  ];

  componentDidMount() {
    const { getVendors } = this.props;
    getVendors();
  }

  showVendorDeleteConfirm = (vendorId) => {
    const { removeVendor, getVendors } = this.props;

    confirm({
      okText: 'Yes',
      cancelText: 'No',
      title: 'Are you sure you want to delete this vendor?',
      onOk() {
        removeVendor(vendorId).then(() => {
          getVendors();
        });
      },
      onCancel() {
      },
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getVendors } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getVendors();
  };

  onPageChange = pageNumber => {
    const { setPageNumber, getVendors } = this.props;
    setPageNumber(pageNumber);
    getVendors();
  };

  onKeywordFilterChange = _.debounce(function (event) {
    const {
      addToFilters,
      setPageNumber,
      getVendors
    } = this.props;
    const keyword = event.target.value;
    const filter = {
      field: 'keyword',
      operator: 'contains',
      value: keyword
    }
    addToFilters(filter);
    setPageNumber(1);
    getVendors();
  }, 500);

  onSortChange = params => {
    const { setSortOptions, getVendors } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort;
      });
    }

    setSortOptions(sortOptions);
    getVendors();
  };

  onFilterChange = params => {
    const {
      setPageNumber,
      setGridFilters,
      getVendors
    } = this.props;
    let filters = params.api.getFilterModel();

    filters = Object.keys(filters).map(key => {
      const { values } = filters[key];

      return {
        field: key,
        operator: "in",
        value: values
      };
    });

    setGridFilters(filters);
    setPageNumber(1);
    getVendors();
  };

  refreshGrid = () => {
    const { getVendors } = this.props;
    getVendors();
  };

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false,
    filterable: false
  };

  gridReady = params => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  };

  showVendorCreateOrUpdateDrawer = (vendorId) => {
    this.setState({
      isDrawerVisible: true,
      selectedVendor: vendorId
    });
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false,
      selectedVendor: null
    });
  }

  renderDrawerForVendorCreateOrUpdate = () => {
    const { isDrawerVisible, selectedVendor } = this.state;
    const { vendors } = this.props;
    let vendorObj = null;
    if (selectedVendor) {
      vendorObj = find(vendors, { id: selectedVendor });
    }

    return (
      <Drawer
        title={selectedVendor ? `Edit Vendor -> ${vendorObj.name}` : 'Create Vendor'}
        width='85%'
        bodyStyle={{ height: 'calc(100% - 55px)', backgroundColor: '#f0f2f5', margin: '-15px' }}
        style={{ marginTop: '55px' }}
        placement='right'
        closable={true}
        mask={false}
        onClose={this.clearLocalState}
        maskClosable={false}
        destroyOnClose={true}
        visible={isDrawerVisible}>
        <UpdateVendor
          selectedVendor={vendorObj}
          clearLocalState={this.clearLocalState}
          {...this.props}
        />
      </Drawer>
    )
  }
  onStatusChange = value => {
    const {
      setPageNumber,
      addToFilters,
      getVendors
    } = this.props;
    const filter = {
      field: 'account_status',
      operator: 'equals',
      value: value
    }
    addToFilters(filter);
    setPageNumber(1);
    getVendors();
  };
  render() {
    const { vendors, fetching, pagination, total } = this.props;
    return (
      <div id='mainDivForVendors' style={{ height: '100%', marginLeft: "-20px", marginRight: "-20px" }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Vendors"
          extra={[
            <Select
              key='account_status'
              style={{ width: '200px', marginRight: 10 }}
              onChange={(key) => this.onStatusChange(key)}
              allowClear
              placeholder='Select account status'>
              <Option key="Lead Prospect" value="Lead Prospect">Lead Prospect</Option>
              <Option key="Application sent" value="Application sent">Application sent</Option>
              <Option key="Account open" value="Account open">Account open</Option>
              <Option key="Account Closed" value="Account Closed">Account Closed</Option>
              <Option key="Account inactive" value="Account inactive">Account inactive</Option>
            </Select>,
            <Input
              key="1"
              onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }}
              placeholder="Search by Name"
              style={{ width: 310 }}
            />,
            <Button
              key="2"
              type="primary"
              icon="plus-circle"
              onClick={() => this.showVendorCreateOrUpdateDrawer(null)}
            >
              New Vendor
            </Button>
          ]}
        />
        <Spin tip="Loading..." spinning={fetching} style={{ height: "100%" }}>
          <div className='ag-theme-balham' style={{ height: '100%', padding: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection="multiple"
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={this.columnDefinitions}
              rowData={vendors}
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
          <div
            style={{ marginTop: "5px", marginBottom: "5px", height: "32px" }}
          >
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: "right" }}
                  current={pagination.pageNumber}
                  defaultPageSize={pagination.pageSize}
                  pageSizeOptions={["10", "25", "50", "100"]}
                  showSizeChanger
                  onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total}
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
                  />
                </div>
              </Col>
            </Row>
          </div>
          <div
            style={{
              height: "50px",
              backgroundColor: "#FAFAFA",
              borderTop: "1px",
              solid: "#DDDDDD",
              boxShadow: "0px 2px 3px rgba(0, 0, 0, 0.08) inset"
            }}
          />
        </Spin>
        {this.renderDrawerForVendorCreateOrUpdate()}
      </div>
    );
  }
}

export default Grid;
