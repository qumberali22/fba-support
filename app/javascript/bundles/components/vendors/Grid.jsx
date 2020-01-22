import React from "react";
import { round } from "lodash";
import moment from "moment";
import {
  Spin,
  Pagination,
  PageHeader,
  Input,
  Row,
  Col,
  Button,
  Drawer,
  Icon
} from "antd";

import { AgGridReact } from "ag-grid-react";
import UpdateVendor from './UpdateVendor.jsx';

const formatAmount = amount => {
  let value = "N/A";
  if (amount || amount === 0) {
    value = round(amount, 2).toFixed(2);
    value = `$${value}`;
  }

  return value;
};

const columnDefinitions = [
  {
    headerName: "Name",
    field: "seller_sku.user.full_name",
    width: 150,
    filter: false
  },
  {
    headerName: "Category",
    field: "request_date",
    width: 150,
    filter: false,
    cellRenderer: ({ value }) => (value ? moment(value).format("LL") : "N/A")
  },
  {
    headerName: "Lead Time",
    field: "order_id",
    width: 100,
    filter: false
  },
  {
    headerName: "Email",
    field: "seller_sku.sku",
    width: 170,
    filter: false
  },
  {
    headerName: 'Actions',
    width: 130,
    sortable: false,
    pinned: 'right',
    cellRendererFramework: (params) => {
      return (
        <div>
          <Tooltip title='Edit Vendor'>
            <Button
              style={{width:35}}
              size='small'
              // onClick={() => this.showApproveConfirm(id,node)}
              >
              <Icon type='edit'/>
            </Button>
          </Tooltip>
          <Tooltip title='Delete Vendor'>
            <Button
              style={{width:35}}
              size='small'
              // onClick={() => this.showApproveConfirm(id,node)}
              >
              <Icon type='delete'/>
            </Button>
          </Tooltip>
        </div>
      )
    }
  }
];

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
    isDrawerVisible: false
  }

  componentDidMount() {
    const { getVendors } = this.props;
    getVendors();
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

  onKeywordFilterChange = event => {
    const {
      setKeywordFilter,
      setPageNumber,
      getVendors
    } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getVendors();
  };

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
    sortable: true
  };

  gridReady = params => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  };

  showVendorCreateOrUpdateDrawer = () => {
    this.setState({
      isDrawerVisible: true
    });
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false
    });
  }


  renderDrawerForVendorCreateOrUpdate = () => {
    const { isDrawerVisible } = this.state;

    return (
      <Drawer
        title='Edit Vendor'
        width='85%'
        bodyStyle={{height: 'calc(100% - 55px)', backgroundColor: '#f0f2f5'}}
        style={{marginTop:'55px'}}
        placement='right'
        closable={true}
        mask={false}
        onClose={this.clearLocalState}
        maskClosable={false}
        destroyOnClose={true}
        visible={isDrawerVisible}>
          <UpdateVendor />
      </Drawer>
    )
  } 

  render() {
    const { items, fetching, pagination, total } = this.props;

    return (
      <div id='mainDivForVendors' style={{ height: '100%', marginLeft: "-20px", marginRight: "-20px" }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Vendors"
          extra={[
            <Input
              key="1"
              onChange={this.onKeywordFilterChange}
              placeholder="Search by Name"
              style={{ width: 310 }}
            />,
            <Button
              key="2"
              type="primary"
              icon="plus-circle"
              onClick={this.showVendorCreateOrUpdateDrawer}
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
              columnDefs={columnDefinitions}
              rowData={items}
              rowHeight={30}
              getRowNodeId={({ _id }) => _id}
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
