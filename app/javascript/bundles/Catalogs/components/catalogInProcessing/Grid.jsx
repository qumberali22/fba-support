import PropTypes from 'prop-types';
import React from 'react';
import { round, find, isEmpty } from 'lodash';
import moment from 'moment';
import { notification, Progress, Spin, Pagination, Modal, Icon, PageHeader, InputNumber, Input, Row, Col, Select, Checkbox, Button, Table } from 'antd';
import ReactOnRails from 'react-on-rails';
import axios from 'axios';
import { AgGridReact } from 'ag-grid-react';
import customDropDownFilter from './ag-grid/customDropdownFilter';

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
    const queryString = location.search;
    const fileId = queryString.split('=')[1];
    this.setState({fileId});

    const { getInProgressItemsForFile } = this.props;
    getInProgressItemsForFile(fileId);
  }

  state = {
    fileId: -1
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getInProgressItemsForFile } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);

    const { fileId } = this.state;
    getInProgressItemsForFile(fileId);
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getInProgressItemsForFile } = this.props;
    setPageNumber(pageNumber);

    const { fileId } = this.state;
    getInProgressItemsForFile(fileId);
  }

  onKeywordFilterChange = _.debounce(function (event) {
    // const { setKeywordFilter, setPageNumber, getProducts, getAggregateDataForProducts } = this.props;
    // const keyword = event.target.value;

    // setKeywordFilter(keyword);
    // setPageNumber(1);
    // getProducts();
    // getAggregateDataForProducts();
  }, 500)

  onSortChange = (params) => {
    const { setSortOptions, getInProgressItemsForFile } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    const { fileId } = this.state;

    setSortOptions(sortOptions);
    getInProgressItemsForFile(fileId);
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getProducts, getAggregateDataForProducts, vendors } = this.props;
    let filters = params.api.getFilterModel();
    filters = Object.keys(filters).map((key) => {
      let { values } = filters[key];
      if (values.length !== 0) {
        if (key === 'days_of_sale') {
          values = Number(values.sale_days_filter);
        }
        if (key === 'vendors_1') {
          values = Number(values.vendors_filter);
          key = 'vendor_id'
        }
        return {
          field: key,
          operator: 'in',
          value: values
        }
      }
    });
    filters = filters.filter((filter) => {
      return filter && filter.value;
    });
    setGridFilters(filters);
    setPageNumber(1);
    // getAggregateDataForProducts();
    // getProducts();
  }
  refreshGrid = () => {
    const { getInProgressItemsForFile } = this.props;
    getInProgressItemsForFile(this.state.fileId);
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  renderProcessingCatalogs = () => {
    const { fileId } = this.state;
    this.props.history.push({
      pathname: '/react/catalogs/processing',
      search: `?id=${fileId}`
    });
  }

  renderFailureCatalogs = () => {
    const { fileId } = this.state;
    this.props.history.push({
      pathname: '/react/catalogs/errors',
      search: `?id=${fileId}`
    });
  }

  renderProcessedCatalogs = () => {
    const { fileId } = this.state;
    this.props.history.push({
      pathname: '/react/catalogs/processed',
      search: `?id=${fileId}`
    });
  }


  sendDataForPo = () => {
  }

  exportData = () => {
  }

  calculatePercentageForItemsEntries = (errored_entries, processed_entries, processing_entries) => {
    const total_entries = errored_entries + processed_entries +  processing_entries;

    const errored_entries_percentage = (errored_entries/total_entries) * (100);
    const processed_entries_percentage = (processed_entries/total_entries) * (100);
    const processing_entries_percentage = (processing_entries/total_entries) * (100);

    return { errored_entries_percentage, processed_entries_percentage, processing_entries_percentage };
  }

  render() {
    const { vendor_items, items_entries, fetchingDataForPO, fetching, fetchingAggregateData, pagination, total_records, net_total, margin, aggregateData, vendors } = this.props;
    const { errored_entries, processed_entries, processing_entries } = items_entries;
    let entries_percentages = {};
    !(isEmpty(items_entries)) && (entries_percentages = this.calculatePercentageForItemsEntries(errored_entries, processed_entries, processing_entries));
    const { processing_entries_percentage, processed_entries_percentage, errored_entries_percentage } = entries_percentages;

    const vendorFilterList = vendors && vendors.map(({ id, name }) => ({
      key: name,
      value: id
    }));
    // const columnDefinitions = [
    //   {
    //     headerName: 'UPC',
    //     field: 'upc',
    //     width: 150
    //   }, {
    //     headerName: 'Cost',
    //     field: 'cost',
    //     width: 120
    //   }, {
    //     headerName: 'Item Name',
    //     field: 'item_name',
    //     width: 135
    //   }, {
    //     headerName: 'ASIN',
    //     field: 'asin',
    //     width: 120
    //   }, {
    //     headerName: 'Product Description',
    //     field: 'description',
    //     width: 200
    //   }
    //   , {
    //     headerName: 'Brand',
    //     field: 'brand',
    //     width: 100
    //   }, {
    //     headerName: 'Sales Rank',
    //     field: 'sales-rank',
    //     width: 130
    //   }, {
    //     headerName: 'Package Quantity',
    //     field: 'pack_quantity',
    //     width: 150
    //   }, {
    //     headerName: 'BuyBox Price',
    //     field: 'buybox-price',
    //     width: 120
    //   }, {
    //     headerName: 'Reference',
    //     children: [
    //       {
    //         headerName: 'Offer',
    //         field: 'offer',
    //         width: 85
    //       },
    //       {
    //         headerName: 'Offer Type',
    //         field: 'type',
    //         width: 110
    //       }
    //     ]
    //   }, {
    //     headerName: 'Amazon Offers',
    //     field: 'amazon-offers',
    //     width: 130
    //   }, {
    //     headerName: 'Fees',
    //     children: [
    //       {
    //         headerName: 'FBA',
    //         field: 'fba',
    //         width: 100,
    //       }, {
    //         headerName: 'Storage',
    //         field: 'storage',
    //         width: 100,
    //       }, {
    //         headerName: 'Variable Closing',
    //         field: 'variable-closing',
    //         width: 140
    //       }, {
    //         headerName: 'Comm. Pct',
    //         field: 'comm-pct',
    //         width: 120
    //       }, {
    //         headerName: 'Comm Fee',
    //         field: 'comm-fee',
    //         width: 120
    //       }
    //     ]
    //   }, {
    //     headerName: 'Inbound Shipping',
    //     field: 'inbound-shipping',
    //     width: 160
    //   }, {
    //     headerName: 'Profit',
    //     field: 'profit',
    //     width: 80
    //   }, {
    //     headerName: 'Est Sales/Month',
    //     field: 'salesPerMonth',
    //     width: 140
    //   }, {
    //     headerName: 'Lowest',
    //     children: [
    //       {
    //         headerName: 'FBA Offer',
    //         field: 'expected_referral_fee',
    //         width: 130
    //       }, {
    //         headerName: 'MFN Offer',
    //         field: 'expected_weight_handling_fee',
    //         width: 130
    //       }
    //     ]
    //   }, {
    //     headerName: 'Offers',
    //     children: [
    //       {
    //         headerName: '# Total',
    //         field: 'expected_fullfillment_fee',
    //         width: 80
    //       }, {
    //         headerName: '# FBA',
    //         field: 'expected_order_handling_fee',
    //         width: 80
    //       }, {
    //         headerName: 'FBM',
    //         field: 'expected_pick_pack_fee',
    //         width: 80
    //       }
    //     ]
    //   }, {
    //     headerName: 'IsBuybox FBA',
    //     field: 'net',
    //     width: 130
    //   }, {
    //     headerName: 'Product Type',
    //     field: 'neat',
    //     width: 130
    //   }, {
    //     headerName: 'Ranked Category',
    //     field: 'naset',
    //     width: 160
    //   },
    //   {
    //     field: 'vendors',
    //     hide: true,
    //     filter: customDropDownFilter,
    //     filterParams: {
    //       newRowsAction: 'keep',
    //       filterDef: {
    //         filterOptions: [
    //           {
    //             name: 'vendors_filter',
    //             values: vendorFilterList && vendorFilterList
    //           }
    //         ]
    //       }
    //     }
    //   },
    //   {
    //     field: 'fileName',
    //     hide: true,
    //     filter: customDropDownFilter,
    //     filterParams: {
    //       newRowsAction: 'keep',
    //       filterDef: {
    //         filterOptions: [
    //           {
    //             name: 'file_name_filter',
    //             values: vendorFilterList && vendorFilterList
    //           }
    //         ]
    //       }
    //     }
    //   },
    //   {
    //     headerName: 'Dimensions',
    //     children: [
    //       {
    //         headerName: 'Weight', width: 110, field: 'age_0_90'
    //       },
    //       { headerName: 'Length', width: 110, field: 'age_91_180' },
    //       { headerName: 'Width', width: 110, field: 'age_181_270' },
    //       { headerName: 'Height', width: 110, field: 'age_271_360' }
    //     ]
    //   }
    // ];

    const columnDefinitions = [
      {
        headerName: 'Product Identifier',
        field: 'id_type',
        width: 150
      }, {
        headerName: 'Product Identifier value',
        field: 'id_value',
        width: 200
      }, {
        headerName: 'Item Name',
        field: 'title',
        width: 300,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      }, {
        headerName: 'Status',
        field: 'status',
        width: 120
      }, {
        headerName: 'Product Description',
        field: 'description',
        width: 200,
        cellRenderer: ({ value }) => {
          if (value) {
            return value;
          }
          return 'N/A';
        }
      }
      , {
        headerName: 'Created at',
        field: 'created_at',
        width: 200,
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      }
    ];

    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px', marginBottom: '10px' }}
          title='Catalogs In Processing'
          extra={[
            <Button key='1' type='primary' onClick={this.renderProcessingCatalogs}>Processing</Button>,
            <Button key='2' type='default' onClick={this.renderFailureCatalogs} >Errors</Button>,
            <Button key='3' style={{marginRight:100}} type='default' onClick={this.renderProcessedCatalogs} >Processed</Button>,
            // <Button key='4' type='primary' onClick={this.sendDataForPo} >Send to PO</Button>,
            // <Button key='5' type='primary' onClick={this.exportData} style={{ marginRight:10 }} >Export</Button>,
            // <Input key='6' onChange={(e) => { e.persist(); this.onKeywordFilterChange(e); }} placeholder="Search by Title/ASIN/SKU/FNSKU" style={{ width: 310 }} />
          ]}
        />
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 54px - 120px)', padding: '10px' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={columnDefinitions}
            rowData={vendor_items}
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
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '120px' }}>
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
            <Col span={2}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
          <Row gutter={24}>
            <Col>
                <div style={{ textAlign:'center'}}>
                  <div style={{ width: '50%', height: '100%', display:'inline-block', marginTop: '20px' }}>
                    <Progress percent={errored_entries_percentage} strokeColor='#F5212D' format={percent => `${percent}% (Failed: ${errored_entries})`}/>
                    <Progress percent={processing_entries_percentage} strokeColor='#1890FF' format={percent => `${percent}% (Processing: ${processing_entries})`}/>
                    <Progress percent={processed_entries_percentage} strokeColor='#52C41A' format={percent => `${percent}% (Processed: ${processed_entries})`}/>
                  </div>
                </div>
              </Col>
          </Row>
        </div>
      </div>
    );
  }
}

export default Grid;



