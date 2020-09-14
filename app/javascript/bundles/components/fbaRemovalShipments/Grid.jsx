import PropTypes from "prop-types";
import React from "react";
import { round } from "lodash";
import moment from "moment";
import { connect } from 'react-redux';
import {
  Spin,
  Pagination,
  PageHeader,
  Input,
  Row,
  Col,
  Statistic,
  Button
} from "antd";
import { AgGridReact } from "ag-grid-react";
import * as actions from '../../actions/fbaRemovalShipments/grid';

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
    headerName: "User",
    field: "seller_sku.user.full_name",
    width: 120,
    filter: false
  },
  {
    headerName: "Request Date",
    field: "request_date",
    width: 120,
    filter: false,
    cellRenderer: ({ value }) => (value ? moment(value).format("LL") : "N/A")
  },
  {
    headerName: "Order Id",
    field: "order_id",
    width: 120,
    filter: false
  },
  {
    headerName: "SKU",
    field: "seller_sku.sku",
    width: 120,
    filter: false
  },
  {
    headerName: "Shipment Date",
    field: "shipment_date",
    width: 125,
    filter: false,
    cellRenderer: ({ value }) => (value ? moment(value).format("LL") : "N/A")
  },
  {
    headerName: "Disposition",
    field: "disposition",
    width: 100,
    filter: false
  },
  {
    headerName: "Shipped Quantity",
    field: "shipped_quantity",
    width: 100,
    filter: false
  },
  {
    headerName: "Carrier",
    field: "carrier",
    width: 100,
    filter: false
  },
  {
    headerName: "Tracking Number",
    field: "tracking_number",
    width: 200,
    filter: false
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
  componentDidMount() {
    const { getFbaremovalshipments } = this.props;
    getFbaremovalshipments();
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getFbaremovalshipments } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getFbaremovalshipments();
  };

  onPageChange = pageNumber => {
    const { setPageNumber, getFbaremovalshipments } = this.props;
    setPageNumber(pageNumber);
    getFbaremovalshipments();
  };

  onKeywordFilterChange = event => {
    const {
      setKeywordFilter,
      setPageNumber,
      getFbaremovalshipments
    } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getFbaremovalshipments();
  };

  onSortChange = params => {
    const { setSortOptions, getFbaremovalshipments } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort;
      });
    }

    setSortOptions(sortOptions);
    getFbaremovalshipments();
  };

  onFilterChange = params => {
    const {
      setPageNumber,
      setGridFilters,
      getFbaremovalshipments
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
    getFbaremovalshipments();
  };

  refreshGrid = () => {
    const { getFbaremovalshipments } = this.props;
    getFbaremovalshipments();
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

  render() {
    const { items, fetching, pagination, total } = this.props;

    return (
      <div id='MainDivForFbaRemovalShipmentsGridModule' style={{ height: '100%', marginLeft: "-20px", marginRight: "-20px" }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Fba Removal Shipment"
          extra={[
            <Input
              key="1"
              onChange={this.onKeywordFilterChange}
              placeholder="Search by SKU/FNSKU"
              style={{ width: 310 }}
            />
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
              enableCellTextSelection={true}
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
      </div>
    );
  }
}

const mapStateToProps = ({ fbaremovalshipments }) => (fbaremovalshipments);
export default connect(mapStateToProps, actions, null, { forwardRef: true })(Grid);
