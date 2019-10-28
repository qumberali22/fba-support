import PropTypes from 'prop-types';
import React from 'react';
import { round, isEmpty } from 'lodash';
import moment from 'moment';
import { Spin, Tooltip, Pagination, Icon, PageHeader, Input, Row, Col, List, Select, Checkbox, Button, Table, DatePicker } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import datePicker from './ag-grid/datePicker';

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

let nodeToBeUpdated;

class Grid extends React.Component {
  componentDidMount() {
    const { getCustomerInvoices,getUsers } = this.props;
    getCustomerInvoices().then(() => {
      getUsers();
    });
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

  state = {
  }

  // componentDidUpdate(prevProps) {
  //   if (!this.props.fetching && this.gridApi) {
  //     if (this.props.invoices && this.props.invoices.length > 0) {
  //       if (nodeToBeUpdated){
  //         nodeToBeUpdated.data = {
  //           bill_to: "Brandon Rudolph",
  //           box_labels: 11,
  //           created_at: "2019-10-25T08:16:13.000Z",
  //           discount: 0,
  //           fulfillment_center_id: "TEB6",
  //           id: 1,
  //             inbound_shipment: {
  //             address_line1: "36-16 29th street",
  //             address_line2: "",
  //             are_cases_required: false,
  //             checked_date: null,
  //             city: "Long Island City",
  //             country_code: "US",
  //             destination_fulfillment_center_id: "TEB6",
  //             id: 1,
  //             invoice_name: "",
  //             invoice_sent: false,
  //             invoice_status: false,
  //             label_prep_type: "SELLER_LABEL",
  //             mix_label_charges: 0,
  //             mix_label_count: 0,
  //             name: "Bra_03_07_2019_TEB6",
  //             new_box_count: 0,
  //             partnered_estimate: "0.0",
  //             postal_code: "11106",
  //             ship_cost: 0,
  //             ship_qty: 100,
  //             ship_to_address1: null,
  //             ship_to_address2: null,
  //             ship_to_city: null,
  //             ship_to_name: null,
  //             ship_to_postal_code: null,
  //             ship_to_state: null,
  //             shipment_id: "FBA15G71HMTG",
  //             shipment_name: "Bra_03_07_2019_TEB6",
  //             shipment_status: "CLOSED",
  //             sku_count: 1,
  //             sold_as_set_count: 0,
  //             state_or_province_code: "NY",
  //               user: {
  //                 active: false,
  //               aws_api_key: null,
  //               aws_api_secret_key: null,
  //               aws_associate_tag: null,
  //               company_id: 185,
  //               competitive_pricing_access: true,
  //               email: "rudolph.brandon22@gmail.com",
  //               financial_data_access: true,
  //               first_name: "Brandon",
  //               full_name: "Brandon Rudolph",
  //               id: 228,
  //               last_name: "Rudolph",
  //               lowest_offer_listing_access: true,
  //               matching_product_access: true,
  //               mws_access_acces_key: null,
  //               mws_access_key_id: null,
  //               mws_access_token: "amzn.mws.62b47603-59cd-7ca9-f779-3ca2d0674d62",
  //               mws_key_valid: true,
  //               mws_market_place_id: "ATVPDKIKX0DER",
  //               role_id: 1,
  //               seller_id: "A3N7FPTWTVRIWC",
  //               sku_prefix: "",
  //               skynet_api_enabled: false,
  //               skynet_api_user_id: null,
  //               skynet_key: "",
  //               subscription_id: null,
  //               warehouse_address_line1: "7001 Anpesil Dr",
  //               warehouse_address_line2: "Custom Spaces, UNIT C5",
  //               warehouse_city: "North Bergen",
  //               warehouse_country_code: "US",
  //               warehouse_name: "New Jersey",
  //               warehouse_postal_code: "07047",
  //               warehouse_state_or_province_code: "NJ",
  //               },
  //             user_id: 228
  //             },
  //           inbound_shipment_id: 1,
  //           mix_2d_labels: 0,
  //           name: "BHUAHAHAHDHSAHDASASDH",
  //           new_boxes: 0,
  //           paid_date: "2019-10-25T11:17:00.000Z",
  //           pallete_labels: 8,
  //           pallets: 2,
  //           ship_to: "SHIP TO ADDRESS HERE",
  //           shipment_id: "FBA15G71HMTG",
  //           shipment_name: "Bra_03_07_2019_TEB6",
  //           shipping_handling_fee: 0,
  //           sold_as_set_count: 0,
  //           tax_rate: 0,
  //           updated_at: "2019-10-25T08:16:13.000Z"
  //         };
  //       }
  //       this.gridApi.redrawRows({
  //         rowNodes: [nodeToBeUpdated]
  //       });
  //       // if (nodeToBeUpdated && this.props.updatedInvoice && (!(isEmpty(this.props.updatedInvoice)))) {
  //       //   nodeToBeUpdated.data = this.props.updatedInvoice;
  //       //   this.gridApi.redrawRows({
  //       //     rowNodes: [nodeToBeUpdated]
  //       //   });

  //       //   nodeToBeUpdated = undefined;
  //       //   const { clearUpdatedRow } = this.props;
  //       //   clearUpdatedRow();
  //       // }
  //     }
  //   }
  // }

  updatePaidDate = (params) => {
    const newUpdatedDate = moment(params.newValue).format('LL');
    const oldDate = moment(params.oldValue).format('LL');
    if (newUpdatedDate !== oldDate) {
      const { data, colDef, node } = params;
      const { field } = colDef;
      const { id } = data;

      nodeToBeUpdated = node;
      const { updateInvoice } = this.props;
      // updateInvoice(id,field,newUpdatedDate);
      return true;
    }

    return false;
  }

  openInvoiceEditor = (invoiceId) => {
    this.props.history.push({
      pathname: '/react/invoices',
      search: `?id=${invoiceId}`
    });
  }

  columnDefinitions = [
    {
      headerName: 'Invoice',
      field: 'name',
      width: 250,
      sortable: true,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 160,
      sortable: true,
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'User',
      field: 'bill_to',
      width: 200,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Shipment ID',
      field: 'shipment_id',
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Shipment Name',
      field: 'shipment_name',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Paid Date',
      field: 'paid_date',
      width: 180,
      sortable: true,
      // editable: true,
      // valueSetter: this.updatePaidDate,
      // cellRendererFramework: datePicker
      cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
    }, {
      headerName: 'Total SKUs',
      field: 'inbound_shipment.sku_count',
      width: 130,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    }, {
      headerName: 'Cost',
      field: 'inbound_shipment.ship_cost',
      width: 100,
      cellRenderer: ({ value }) => {
        return this.formatAmount(value);
      }
    }, {
      headerName: 'Quantity',
      field: 'inbound_shipment.ship_qty',
      width: 100,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return 'N/A';
      }
    },{
      headerName: 'Actions',
      width: 85,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ data }) => {
        const { id } = data;
        return (
          <div style={{textAlign:'center'}}>
            {/* <Tooltip title='Download invoice'>
              <Button
                style={{width:50,marginRight:5}}
                size='small'
                >
                <Icon type='download' />
              </Button>
            </Tooltip> */}
            <Tooltip title='Edit invoice'>
              <Button
                style={{width:50}}
                size='small'
                onClick={() => {
                  this.openInvoiceEditor(id);
                }}>
                <Icon type='edit' />
              </Button>
            </Tooltip>
          </div>
        );
      }
    }
  ];

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getCustomerInvoices } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getCustomerInvoices();
  }

  onPageChange = (pageNumber) => {
    const { getCustomerInvoices,setPageNumber } = this.props;
    setPageNumber(pageNumber);
    getCustomerInvoices();
  }

  onSortChange = (params) => {
    const { setSortOptions, getCustomerInvoices } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getCustomerInvoices();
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
    const { getCustomerInvoices } = this.props;
    getCustomerInvoices();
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

  setKeywordFilter = _.debounce(function (event) {
    const { setKeywordFilter, setPageNumber, getCustomerInvoices } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getCustomerInvoices();
  }, 500)

  selectUserFilter = (userId) => {
    const { setUserFilter, setPageNumber, getCustomerInvoices } = this.props;
    
    setUserFilter(Number(userId));
    setPageNumber(1);
    getCustomerInvoices();
  } 

  render() {
    const { users, pagination, total_records, invoices,fetching } = this.props;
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
      <div id='mainDivForCustomerInvoices' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Customer Invoices'
          extra={[
            // <Select
            //     key='1'
            //     maxTagTextLength={10}
            //     showSearch
            //     allowClear
            //     optionFilterProp='children'
            //     style={{ width: '250px', marginRight: 10 }}
            //     placeholder='Search by Users'
            //     onChange={this.selectUserFilter}>
            //     {usersList && usersList}
            // </Select>,
            <Input key='2' onChange={(e) => { e.persist(); this.setKeywordFilter(e); }} placeholder="Search by Invoice/ShipmentID/Shipment Name" style={{ width: 330 }} />,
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
              rowData={invoices}
              rowHeight={30}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onSelectionChanged={this.handleSelectionChange}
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



