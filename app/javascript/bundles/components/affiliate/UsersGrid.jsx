import React from "react";
import _, { round } from "lodash";
import moment from "moment";
import { Spin, List, Badge, DatePicker, Modal, Card, Statistic, Drawer, Layout, Menu, Icon, Tooltip, Pagination, PageHeader, Input, Row, Col, Tag, Select, Button, notification } from "antd";
import { AgGridReact } from "ag-grid-react";
import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { isEmpty } from "lodash";
const { Option } = Select;
const { RangePicker } = DatePicker;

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
        suppressValues: true,
      },
    },
    {
      id: "filters",
      labelDefault: "Filters",
      labelKey: "filters",
      iconKey: "filter",
      toolPanel: "agFiltersToolPanel",
    },
  ],
  defaultToolPanel: false,
};

let nodeToBeUpdated;

class Grid extends React.Component {
  componentDidMount() {
    const { getUsers, setAffiliateManagerId, currentUser, getAffiliateGraphData } = this.props;
    if (currentUser.isOwner) {
      getUsers().then(({ payload }) => {
        const { affiliate_managers } = payload;
        if (affiliate_managers.length) {
          const affiliate_manager_id = affiliate_managers[0].id;
          this.onAffiliateManagerChange(affiliate_manager_id);
        }
      });
    } else {
      this.onAffiliateManagerChange(currentUser._id)
      // getUsers();
    }
  }

  state = {
    affiliateEmail: "",
    affiliateFirstName: "",
    affiliateLastName: "",
    affiliateText: "Show Affiliates",
    collapsed: false,
    isModalForAffiliatesOpen: false,
    selectedUserIdList: [],
  };

  onCollapse = (collapsed) => {
    this.setState({ collapsed });
  };

  goToCalculationManager = (affiliate_manager_id, userId) => {
    window.open(`/react/profit_calculation_manager/dashboard?affiliate_id=${affiliate_manager_id}&user_id=${userId}`);
  };

  formatAmount = (amount) => {
    let value = "N/A";
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  };

  formatPercent = (amount) => {
    let value = "N/A";
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  };

  downloadCSVFile = (userId) => {
    const { getAffiliateCSVFile } = this.props;
    getAffiliateCSVFile(userId);
  };
  profitPercentage = (params) => {
    let isValueChanged = false;
    const { percentageChange } = this.props;
    const { data } = params;
    const { id } = data;
    if (params.newValue != params.oldValue) {
      if (params.newValue && !isNaN(params.newValue) && !isEmpty(params.newValue) && !(params.newValue.trim() === "")) {
        const quantity = Number(params.newValue);
        if (quantity > 0 && quantity < 100) {
          data.profit_percentage = quantity;
          isValueChanged = true;
          percentageChange(id, quantity);
          return isValueChanged;
        } else {
          notification.error({
            message: "INVALID VALUE",
            top: 65,
          });
          isValueChanged = false;
          return isValueChanged;
        }
      }
    }

    return isValueChanged;
  };
  columnDefinitions = [
    {
      headerName: "Email",
      field: "email",
      width: 170,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      },
    },
    {
      headerName: "Name",
      field: "full_name",
      width: 150,
      cellRenderer: ({ value }) => {
        if (value.trim()) {
          return value;
        }
        return "N/A";
      },
    },
    {
      headerName: "Status",
      field: "active",
      width: 90,
      cellRenderer: ({ value }) => {
        if (value) {
          return "Active";
        }
        return "Inactive";
      },
    },

    {
      headerName: "FBA Active Inventory",
      field: "active_inventory",
      width: 150,
    },
    {
      headerName: "Total Cost Of Inventory",
      field: "total_cost_of_inventory",
      width: 160,
      cellRenderer: ({ value }) => {
        return "$" + round(value, 2).toFixed(2);
      },
    },
    {
      headerName: "POs",
      field: "total_pos",
      width: 70,
    },
    {
      headerName: "Total PO units",
      field: "total_po_units",
      width: 120,
    },
    {
      headerName: "Total Received units",
      field: "total_recieved_units",
      width: 140,
    },
    {
      headerName: "Total Sales Amount",
      field: "total_sales",
      width: 150,
      cellRenderer: ({ value }) => {
        return "$" + round(value, 2).toFixed(2);
      },
    },
    {
      headerName: "Prep Fee",
      field: "prep_fee",
      width: 150,
      cellRenderer: ({ value }) => {
        return "$" + round(value, 2).toFixed(2);
      },
      // }, {
      //   headerName: 'Prep Fee [Beta]',
      //   field: 'beta_prep_fee',
      //   width: 180,
      //   cellRenderer: ({ value }) => {
      //     return '$' + round(value, 2).toFixed(2);
      //   }
    },
    {
      headerName: "Total Profit Amount",
      field: "sale_price_profit",
      width: 150,
      cellRenderer: ({ value }) => {
        return "$" + round(value, 2).toFixed(2);
      },
      // }, {
      //   headerName: 'Total Profit Amount [Beta]',
      //   field: 'beta_sale_price_profit',
      //   width: 180,
      //   cellRenderer: ({ value }) => {
      //     return '$' + round(value, 2).toFixed(2);
      //   }
    },
    {
      headerName: "Profit for Skipped SKUs",
      field: "profit_without_missing_cost",
      width: 200,
      cellRenderer: ({ value }) => {
        return "$" + round(value, 2).toFixed(2);
      },
    },
    {
      headerName: "Sign Up At",
      field: "created_at",
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format("YYYY-MM-DD hh:mm:ss");
        }
        return "N/A";
      },
    },
    {
      headerName: "Last Login At",
      field: "last_sign_in_at",
      width: 200,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format("YYYY-MM-DD hh:mm:ss");
        }
        return "N/A";
      },
    },
    {
      headerName: 'Auto Ordering',
      children: [
        {
          headerName: "Label Generated",
          field: "labels_generated_count",
          sortable: true,
          width: 100,
          cellRendererFramework: (params) => {
            const { data } = params;
            const { labels_generated_count } = data;
            return (
              <div>
                {labels_generated_count || 0}
              </div>
            );
          },
        },
        {
          headerName: "Waiting to be matched",
          field: "unverified_order_items_count",
          sortable: true,
          width: 100,
          cellRendererFramework: (params) => {
            const { data } = params;
            const { unverified_order_items_count, id } = data;
            return (
              <div>
                {unverified_order_items_count && unverified_order_items_count > 0 ?
                  <Tooltip title="Impersonate">
                    <a rel="nofollow" data-method="post" href={`/users/${id}/impersonate?auto_ordering=true&tab=verify_match&prev=affiliate_users`}>
                      {unverified_order_items_count}
                    </a>
                  </Tooltip>
                  : 0
                }
              </div>
            );
          },
        },
        {
          headerName: "Due Today",
          field: "due_today_items",
          sortable: true,
          width: 100,
          cellRendererFramework: (params) => {
            const { data } = params;
            const { due_today_items, id } = data;
            return (
              <div>
                {due_today_items}
              </div>
            );
          },
        },
        {
          headerName: "Fulfilled",
          field: "fullfilled_order_items",
          sortable: true,
          width: 100,
          cellRendererFramework: (params) => {
            const { data } = params;
            const { fullfilled_order_items, id } = data;
            return (
              <div>
                {fullfilled_order_items && fullfilled_order_items > 0 ?
                  <Tooltip title="Impersonate">
                    <a rel="nofollow" data-method="post" href={`/users/${id}/impersonate?auto_ordering=true&tab=fulfilled&prev=affiliate_users`}>
                      {fullfilled_order_items}
                    </a>
                  </Tooltip>
                  : 0
                }
              </div>
            );
          },
        },
        {
          headerName: "Return Labels to be Uploaded",
          field: "return_order_items",
          sortable: true,
          width: 100,
          cellRendererFramework: (params) => {
            const { data } = params;
            const { return_order_items, id } = data;
            return (
              <div>
                {return_order_items && return_order_items > 0 ?
                  <Tooltip title="Impersonate">
                    <a rel="nofollow" data-method="post" href={`/users/${id}/impersonate?auto_ordering=true&tab=return_label&prev=affiliate_users`}>
                      {return_order_items}
                    </a>
                  </Tooltip>
                  : 0
                }
              </div>
            );
          },
        },
        {
          headerName: "Issue",
          field: "issues_order_items",
          sortable: true,
          width: 100,
          cellRendererFramework: (params) => {
            const { data } = params;
            const { issues_order_items, id } = data;
            return (
              <div>
                {issues_order_items && issues_order_items > 0 ?
                  <Tooltip title="Impersonate">
                    <a rel="nofollow" data-method="post" href={`/users/${id}/impersonate?auto_ordering=true&tab=issues&prev=affiliate_users`}>
                      {issues_order_items}
                    </a>
                  </Tooltip>
                  : 0
                }
              </div>
            );
          },
        },
      ]
    },
    {
      headerName: "Profit Percentage",
      field: "profit_percentage",
      width: 140,
      editable: true,
      pinned: 'right',
      valueSetter: this.profitPercentage,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value}
            <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
          </div>
        );
      },
    },
    {
      headerName: "Actions",
      width: 120,
      sortable: false,
      pinned: "right",
      cellRendererFramework: (params) => {
        const { data } = params;
        const { affiliate_manager_id, id } = data;

        return (
          <div>
            <Tooltip title="Impersonate">
              <a rel="nofollow" data-method="post" href={`/users/${id}/impersonate`}>
                <Button style={{ width: 40, marginRight: 5 }} size="small">
                  <Icon type="user" />
                </Button>
              </a>
            </Tooltip>
            <Tooltip title="Go to Profit Calculation Manager">
              <Button
                style={{ width: 40, marginRight: 5 }}
                size="small"
                onClick={() => this.goToCalculationManager(affiliate_manager_id, id)}
              >
                <Icon type="arrow-right" />
              </Button>
            </Tooltip>
          </div>
        );
      },
    },
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getUsers } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUsers();
  };

  onPageChange = (pageNumber) => {
    const { getUsers, setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getUsers();
  };

  onSortChange = (params) => {
    const { setSortOptions, getUsers } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort;
      });
    }

    setSortOptions(sortOptions);
    getUsers();
  };

  refreshGrid = () => {
    const { getUsers } = this.props;
    getUsers();
  };

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: false,
  };

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  };

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, getUsers, setPageNumber } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUsers();
  }, 500);

  onAffiliateManagerChange = (affiliate_manager_id) => {
    const { getUsers, setAffiliateManagerId, getAffiliateGraphData } = this.props;
    setAffiliateManagerId(affiliate_manager_id);
    getUsers();
    getAffiliateGraphData(affiliate_manager_id).then(() => {
      const { affiliate } = this.props;
      const { sales_data } = affiliate;

      const { profit_data, sales_amount_data, units_sold_data } = sales_data;

      this.setState({
        chartOptions: {
          title: "Affiliate Graph",
          tooltip: {
            shared: true,
            split: false,
            valueDecimals: 2,
            useHTML: true,
            formatter: function () {
              const formats = {
                hour: "%A, %b %e, %H:%M",
                day: "%A, %b %e, %Y",
                week: "Week from %A, %b %e, %Y",
                month: "%B %Y",
                year: "%Y",
              };

              let formatedString = "";
              this.points.forEach((index, point) => {
                const seriesName = point.series.name;
                const seriesType = point.series.type;
                const value = point.y;
                if (seriesType === "line") {
                  formatedString = `${formatedString} ${seriesName}: <b> ${value} </b> <br/>`;
                } else {
                  formatedString = `${formatedString} ${seriesName}: <b> $${value.toFixed(2)} </b> <br/>`;
                }
              });

              // const unit = $("input[name=frequency]:checked").val();
              const unit = undefined;
              const dateString = `<br/> <hr/> <b> ${Highcharts.dateFormat(formats[unit], this.x)} </b>`;

              return `${formatedString}  ${dateString}`;
            },
            borderColor: "black",
            borderRadius: 10,
            borderWidth: 3,
            crosshairs: [true],
          },
          xAxis: {
            type: "datetime",
            dateTimeLabelFormats: { day: "%e" },
            events: {
              setExtremes: (e) => {
                this.series.forEach((index, obj) => {
                  obj.options.dataGrouping.units = [["day", [1]]];
                });
              },
            },
          },
          yAxis: [
            {
              className: "highcharts-color-0",
              title: {
                text: "Amount($)",
              },
              opposite: false,
            },
            {
              className: "highcharts-color-1",
              opposite: true,
              title: {
                text: "Quantity",
              },
            },
          ],
          series: [
            {
              data: profit_data,
              type: "column",
              stack: "sale",
              name: "Total Profit",
              color: "#1679C1",
            },
            {
              data: sales_amount_data,
              type: "column",
              stack: "sale",
              name: "Total Sales",
              color: "#CF191A",
            },
            {
              data: units_sold_data,
              type: "line",
              stack: "sale",
              name: "Units Sold",
              color: "#1679C1",
              yAxis: 1,
            },
          ],
        },
      });
    });
  };

  showAffiliateManagerDropdown = () => {
    const { currentUser, affiliate } = this.props;
    let { affiliate_managers, affiliate_manager_id } = affiliate;
    const { isOwner } = currentUser;

    affiliate_managers = affiliate_managers || [];

    const managerOptions = affiliate_managers.map(({ id, name, email }) => {
      name = name === "" || name === " " ? null : name;

      let label = email;
      if (name) label = `${name}${email}`;

      return (
        <Option label={label} key={id} value={id}>
          <div>{name}</div>
          <div style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });

    if (isOwner) {
      return (
        <Tooltip key="1" title="Select Affiliate Manager:">
          <Select
            key="affiliate_manager"
            showSearch
            optionFilterProp="label"
            style={{ width: "200px", marginRight: 10 }}
            placeholder="Select Affiliate Manager"
            onChange={this.onAffiliateManagerChange}
            value={affiliate_manager_id}
            getPopupContainer={trigger => trigger.parentNode}
          >
            {managerOptions}
          </Select>
        </Tooltip>
      );
    }

    return null;
  };
  handleDateChange = (date, dateString) => {
    const { setUserDateRangeFilter, getUsers, setPageNumber } = this.props;

    let [startDate, endDate] = date;

    setUserDateRangeFilter(startDate, endDate);
    setPageNumber(1);
    getUsers();
  };

  render() {
    const { affiliate, currentUser } = this.props;
    const { chartOptions } = this.state;
    const { users, pagination, total_records, fetching, userGridDateRange, fetchingForGraphData, affiliateStatsObj } =
      affiliate;
    const { total_count, active_count, inactive_count, avg_units_sold, avg_profit } = affiliateStatsObj;
    const { startDate, endDate } = userGridDateRange;
    const data = [
      { key: "Active Users:", value: active_count, color: "blue" },
      { key: "InActive Users:", value: inactive_count, color: "grey" },
      { key: "Total Users:", value: total_count, color: "red" },
      {
        key: "Average Units Sold Per Active User:",
        value: avg_units_sold,
        color: "green",
      },
      {
        key: "Average Profit Per Active User:",
        value: avg_profit,
        color: "pink",
      },
    ];
    return (
      <div id="mainDivForAffiliate" style={{ height: "100%", marginLeft: "-20px", marginRight: "-20px" }}>
        <PageHeader
          style={{ height: "54px" }}
          title="Affiliate / Users"
          extra={[this.showAffiliateManagerDropdown()]}
        />
        <div style={{ height: "calc(100% - 54px)" }}>
          <Row style={{ height: "35%", borderTop: "2px solid" }}>
            <Spin tip="Loading..." spinning={fetchingForGraphData}>
              <Col span={7} style={{ height: "100%" }}>
                <List
                  size="small"
                  bordered
                  style={{ height: "100%", overflowY: "auto" }}
                  dataSource={data}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta title={item.key} />
                      <div style={{ textAlign: "right" }}>
                        <b>{item.value}</b>
                      </div>
                    </List.Item>
                  )}
                />
              </Col>
              <Col id="containerForGraph" span={17} style={{ height: "100%" }}>
                <HighchartsReact highcharts={Highcharts} options={chartOptions} />
              </Col>
            </Spin>
          </Row>
          <Row id="rowDivForUserGrid" style={{ height: "65%", borderTop: "2px solid" }}>
            <PageHeader
              style={{ height: "54px" }}
              title=""
              extra={[
                <Input
                  key="2"
                  onChange={(e) => {
                    e.persist();
                    this.setKeywordFilter(e);
                  }}
                  placeholder="Search User by name/email"
                  style={{ width: 200, marginRight: "5px" }}
                />,
                <Tooltip key="3" title="Select Date Range:">
                  <RangePicker
                    defaultValue={[startDate, endDate]}
                    format={"MM/DD/YYYY"}
                    allowClear={false}
                    onChange={this.handleDateChange}
                  />
                </Tooltip>,
              ]}
            />
            <Spin tip="Loading..." spinning={fetching}>
              <div className="ag-theme-balham" style={{ height: "calc(100%)", padding: "10px" }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  rowSelection="multiple"
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={this.columnDefinitions}
                  rowData={users}
                  rowHeight={30}
                  enableCellTextSelection={true}
                  getRowNodeId={({ id }) => id}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  sideBar={sideBar}
                  onSelectionChanged={this.selectUsersRow}
                  defaultColDef={this.defaultColDef}
                  onSortChanged={this.onSortChange}
                  onFilterChanged={this.onFilterChange}
                  getRowClass={this.rowClassRules}
                />
              </div>
            </Spin>
            <div style={{ marginTop: "5px", height: "20px" }}>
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
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;
