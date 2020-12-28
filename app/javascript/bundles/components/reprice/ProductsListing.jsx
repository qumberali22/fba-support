import React from 'react';
import { Col, Row, Icon, PageHeader, Tooltip, Select, Input, Spin, Pagination, Button, Modal, notification, Alert, Checkbox } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round, find } from 'lodash';
import queryString from 'query-string';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faArrowCircleUp, faCaretSquareDown, faTimesCircle, faCaretSquareUp, faDollarSign, faTrophy } from "@fortawesome/free-solid-svg-icons";

import ProductDetailModal from './ProductListing/ProductDetailModal';

const { Option } = Select;
const { confirm } = Modal;
library.add(faArrowCircleUp, faCaretSquareDown, faTimesCircle, faCaretSquareUp, faDollarSign, faTrophy);

let rowNodeToBeRemembered;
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

class Products extends React.Component {
  state = {
    showSyncSpin: false,
    strategyToBeAssigned: null,
    isProductDetailModalOpen: false,
    selectedData: {}
  }

  componentDidMount() {
    const { isDataSynced, getProducts, location, setFilter } = this.props;
    const { error } = queryString.parse(location.search);

    setFilter({
      field: 'error',
      value: (error && error == 'true'),
      operator: 'boolen'
    });

    isDataSynced().then(() => {
      const { dataSynced } = this.props.Setting;
      if (dataSynced === true) {
        getProducts();
      } else if (dataSynced === false) {
        this.setState({ showSyncSpin: true });
      }
    });
  }

  costPriceSetter = (params) => {
    let { data, newValue, oldValue } = params;
    let { _id } = data;
    let isValueChanged = false;
    if (newValue) {
      newValue = parseFloat(newValue);
      oldValue = parseFloat(oldValue);
      if (newValue >= 0 && newValue !== oldValue) {
        // save node
        rowNodeToBeRemembered = params.node;

        params.data.costPrice = newValue;
        isValueChanged = true;
        this.props.updateProduct({ _id, costPrice: newValue })
          .then(() => {
            const product = find(this.props.Products.products, { _id });
            rowNodeToBeRemembered.data = product;
            this.gridApi.redrawRows({
              rowNodes: [rowNodeToBeRemembered]
            });
            rowNodeToBeRemembered = undefined;
          });
      }
    }
    return isValueChanged;
  }

  minimumSellPriceSetter = (params) => {
    let { data, newValue, oldValue } = params;
    let { _id } = data;
    let isValueChanged = false;
    if (newValue) {
      newValue = parseFloat(newValue);
      oldValue = parseFloat(oldValue);
      if (newValue > 0 && newValue !== oldValue) {
        // save node
        rowNodeToBeRemembered = params.node;

        params.data.reprice.minimumSellPrice = newValue;
        isValueChanged = true;
        this.props.updateProduct({ _id, minimumSellPrice: newValue })
          .then(() => {
            const product = find(this.props.Products.products, { _id });
            rowNodeToBeRemembered.data = product;
            this.gridApi.redrawRows({
              rowNodes: [rowNodeToBeRemembered]
            });
            rowNodeToBeRemembered = undefined;
          });
      }
    }
    return isValueChanged;
  }

  maximumSellPriceSetter = (params) => {
    let { data, newValue, oldValue } = params;
    let { _id } = data;
    let isValueChanged = false;
    if (newValue) {
      newValue = parseFloat(newValue);
      oldValue = parseFloat(oldValue);
      if (newValue > 0 && newValue !== oldValue) {
        // save node
        rowNodeToBeRemembered = params.node;

        params.data.reprice.maximumSellPrice = newValue;
        isValueChanged = true;
        this.props.updateProduct({ _id, maximumSellPrice: newValue })
          .then(() => {
            const product = find(this.props.Products.products, { _id });
            rowNodeToBeRemembered.data = product;
            this.gridApi.redrawRows({
              rowNodes: [rowNodeToBeRemembered]
            });
            rowNodeToBeRemembered = undefined;
          });
      }
    }
    return isValueChanged;
  }

  strategySetter = (_id, strategyId, params) => {
    // save node
    rowNodeToBeRemembered = params.node;

    this.props.updateProduct({ _id, strategyId })
      .then(() => {
        const product = find(this.props.Products.products, { _id });
        rowNodeToBeRemembered.data = product;
        this.gridApi.redrawRows({
          rowNodes: [rowNodeToBeRemembered]
        });
        rowNodeToBeRemembered = undefined;
      });
  }

  repriceStatusSetter = (newValue, params) => {
    let { _id } = params.data;
    rowNodeToBeRemembered = params.node;

    this.props.updateProduct({ _id, active: newValue })
      .then(() => {
        const product = find(this.props.Products.products, { _id });
        rowNodeToBeRemembered.data = product;
        this.gridApi.redrawRows({
          rowNodes: [rowNodeToBeRemembered]
        });
        rowNodeToBeRemembered = undefined;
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

  formatPercentage = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `${value}%`;
    }
    return value;
  }

  manualPricingChecker = (id) => {
    if (!id) return true;
    const { strategies } = this.props.Products;
    const [reqStrategy] = strategies.filter((str) => str._id === id);
    if (reqStrategy && reqStrategy.minMaxPricing && reqStrategy.minMaxPricing.profitType === 'manualPricing') return true;
    return false;
  }

  handeGetProductDetails = ({ data }) => {
    const { sellerSku, userId } = data;
    const { getProductDetail } = this.props;

    getProductDetail({ userId, sellerSku });
    this.setState({ isProductDetailModalOpen: true, selectedData: data });
  }

  setErrorFilter = ({ target: { checked }}) => {
    const { setFilter, getProducts } = this.props;

    setFilter({
      field: 'error',
      value: checked,
      operator: 'boolen'
    });

    getProducts();
  }

  columnDefinitions = [
    {
      //   headerName: '',
      //   field: '',
      //   menuTabs: [],
      //   pinned: 'left',
      //   width: 40,
      //   checkboxSelection: true,
      //   headerCheckboxSelection: true,
      //   sortable: false,
      //   cellRenderer: (params) => {
      //     if (find(this.props.Products.selectedItems, { sellerSku: params.data.sellerSku })) {
      //       params.node.setSelected(true);
      //     }
      //   }
      // }, {
      headerName: 'Title',
      field: 'title',
      width: 270,
      sortable: false,
      cellRenderer: ({ data, value }) => {
        const { imageUrl } = data;
        return `<img style='margin-right:10px' width='30px' height='30px' src='${imageUrl ? `https://images-na.ssl-images-amazon.com/images/I/${imageUrl}` : '/assets/no-image.png'}' />${value}`;
      }
    },
    {
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { listPrice, reprice, errors, isBuyBoxWinner } = data || {};
        const { maximumSellPrice, minimumSellPrice, active } = reprice || {};

        const icons = [];
        const style = { fontSize: 'initial' };

        if (active) {
          icons.push(
            <Tooltip title='Repricer is Active' key='dollar-sign'>
              <Icon
                type="dollar-circle"
                theme="filled"
                style={{ ...style, color: 'green' }}
              />
            </Tooltip>
          );
        }
        else {
          icons.push(
            <Tooltip title='Repricer is Disabled' key='dollar-sign'>
              <Icon
                type="dollar-circle"
                theme="filled"
                style={{ ...style, color: 'gray' }}
              />
            </Tooltip>
          );
        }

        if (listPrice == maximumSellPrice) {
          icons.push(
            <Tooltip title='At Maximum sell price' key='faCaretSquareUp'>
              <FontAwesomeIcon
                style={{ ...style, color: 'green' }}
                icon='caret-square-up'
              />
            </Tooltip>
          );
        }

        if (errors) {
          icons.push(
            <Tooltip title={errors} key='times-circle'>
              <FontAwesomeIcon
                style={{ ...style, color: 'red' }}
                icon='times-circle'
              />
            </Tooltip>
          );
        }

        if (listPrice == minimumSellPrice) {
          icons.push(
            <Tooltip title='At Minimum Sell price.' key='caret-square-down'>
              <FontAwesomeIcon
                style={{ ...style, color: 'orange' }}
                icon='caret-square-down'
              />
            </Tooltip>
          );
        }

        if (isBuyBoxWinner) {
          icons.push(
            <Tooltip title='Buybox Winner' key='trophy'>
              <FontAwesomeIcon
                style={{ ...style, color: '#996515' }}
                icon='trophy'
              />
            </Tooltip>
          );
        }

        return icons.map((icon) => <span style={{ marginLeft: '5px' }}>{icon}</span>);
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 100,
      filter: false,
      sortable: false,
      cellRenderer: ({ value }) => `<a target="_blank" href='https://www.amazon.com/gp/product/${value}'>${value}</a>`
    }, {
      headerName: 'Seller SKU',
      field: 'sellerSku',
      width: 110,
      filter: false,
      sortable: false
    }, {
      headerName: 'Status',
      field: 'status',
      width: 90,
      filter: false,
      sortable: false
    }, {
      headerName: 'Quantity',
      field: 'afnFulfillableQuantity',
      width: 100,
      filter: false,
      sortable: false,
      cellRenderer: ({ value }) => {
        return value ? value : 'N/A';
      }
    }, {
      headerName: 'Price',
      children: [{
        headerName: 'Sell',
        field: 'listPrice',
        width: 70,
        sortable: false,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount(value)}
            </div>
          )
        }
      }, {
        headerName: 'Buy Box',
        field: 'buyBoxPrice',
        width: 80,
        sortable: false,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount(value)}
            </div>
          )
        }
      }, {
        headerName: 'Break Even',
        field: 'breakEvenPrice',
        width: 100,
        sortable: false,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount(value)}
            </div>
          )
        }
      }]
    }, {
      headerName: 'Profit',
      children: [{
        headerName: 'Sale Price',
        field: 'salesPriceProfit',
        width: 90,
        sortable: false,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount(value)}
            </div>
          )
        }
      }, {
        headerName: 'Buy Box',
        field: 'buyBoxProfit',
        width: 75,
        sortable: false,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount(value)}
            </div>
          )
        }
      }, {
        headerName: 'Margin',
        field: 'profitMargin',
        width: 75,
        sortable: false,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatPercentage(value)}
            </div>
          )
        }
      }]
    }, {
      headerName: 'Unit Cost',
      field: 'costPrice',
      width: 80,
      filter: false,
      sortable: false,
      cellRenderer: ({ value }) => {
        return this.formatAmount(value);
      }
    }, {
      headerName: 'Bundle Quantity',
      field: 'bundleQuantity',
      width: 130,
      filter: false,
      sortable: false,
      cellRenderer: ({ value }) => {
        return value ? value : 'N/A';
      }
    }, {
      headerName: 'Error',
      field: 'errors',
      width: 130,
      filter: false,
      sortable: false,
      cellRenderer: ({ value }) => value || 'N/A'
    }, {
      headerName: 'Price',
      children: [{
        headerName: 'Min',
        field: 'reprice.minimumSellPrice',
        width: 100,
        filter: false,
        pinned: 'right',
        editable: (params) => this.manualPricingChecker(params.data.reprice.strategyId),
        valueSetter: this.minimumSellPriceSetter,
        cellRendererFramework: (params) => {
          return (
            <div style={{ float: 'right' }}>
              {this.formatAmount(params.value)}
              { this.manualPricingChecker(params.data.reprice.strategyId) ? <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} /> : null}
            </div>
          );
        }
      }, {
        headerName: 'Max',
        field: 'reprice.maximumSellPrice',
        width: 100,
        filter: false,
        // sortable: true,
        pinned: 'right',
        editable: (params) => this.manualPricingChecker(params.data.reprice.strategyId),
        valueSetter: this.maximumSellPriceSetter,
        cellRendererFramework: (params) => {
          return (
            <div style={{ float: 'right' }}>
              {this.formatAmount(params.value)}
              { this.manualPricingChecker(params.data.reprice.strategyId) ? <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} /> : null}
            </div>
          );
        }
      }]
    }, {
      headerName: 'Strategy',
      field: 'reprice.strategyId',
      width: 170,
      filter: true,
      filterParams: {
        // values: this.props.Products.strategiesNames,
        cellHeight: 20,
        newRowsAction: 'keep'
      },
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { _id, reprice } = params.data;
        return (
          <Select
            key='1'
            defaultValue={(reprice && reprice.strategyId) ? reprice.strategyId : 'N/A'}
            style={{ width: '100%' }}
            bordered={false}
            onChange={(value) => this.strategySetter(_id, value, params)}
          >
            {this.getOptions()}
          </Select>
        );
      }
    }, {
      headerName: 'Reprice',
      field: 'reprice.active',
      width: 150,
      filter: true,
      filterParams: {
        cellHeight: 20,
        newRowsAction: 'keep'
      },
      sortable: false,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { reprice } = params.data;
        if (reprice && reprice.minimumSellPrice && reprice.maximumSellPrice && reprice.strategyId && reprice.strategyId !== 'N/A') {
          return (
            <Select
              key='1'
              defaultValue={(reprice && reprice.active) ? reprice.active.toString() : 'false'}
              style={{ width: '100%' }}
              bordered={false}
              onChange={(value) => this.repriceStatusSetter(value, params)}
            >
              <Option
                value='true'
              >
                Enable
              </Option>
              <Option
                value='false'
              >
                Disable
              </Option>
            </Select>
          );
        } else {
          return (
            <Tooltip placement="left" title='Please attach Min, Max and Strategy to Enable Repricer.'>
              <Select
                key='1'
                disabled={true}
                defaultValue='false'
                style={{ width: '100%' }}
                bordered={false}
              >
                <Option value='false'>Disabled</Option>
              </Select>
            </Tooltip>
          );
        }
      }
    },
    {
      headerName: 'Actions',
      pinned: 'right',
      width: 90,
      cellRendererFramework: ({ data }) => {
        return (
          <div>
            <Tooltip title='View Details'>
              <Button
                size='small'
                icon='unordered-list'
                onClick={() => this.handeGetProductDetails({ data })}
              />
            </Tooltip>
          </div>
        );
      }
    }
  ];

  getOptions = () => {
    const { strategies } = this.props.Products;
    if (strategies && strategies.length > 0) {
      const options = strategies.map(strg => (
        <Option key={strg._id} value={strg._id}>{strg.name}</Option>
      ));
      options.push(<Option key='N/A' value='N/A'>Not Attached</Option>);
      return options;
    }
    return (<Option key='N/A' value='N/A'>Not Attached</Option>);
  }

  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  onPageSizeChange = (current, pageSize) => {
    const { setProductsPageSize } = this.props;
    setProductsPageSize(pageSize);
    this.props.getProducts();
  }

  onPageChange = (pageNumber) => {
    const { setProductsPageNumber } = this.props;
    setProductsPageNumber(pageNumber);
    this.props.getProducts();
  }

  handleSelectionChange = () => {
    if (this.gridApi) {
      const selectedItemsThisPage = this.gridApi.getSelectedNodes().map((row) => {
        return row.data.sellerSku;
      });
      this.props.setSelectedItems(selectedItemsThisPage);
    }
  }

  handleKeywordFilterChange = (key) => {
    this.props.setProductsKeywordFilter(key);
    this.props.setProductsPageNumber(1);
    this.props.getProducts();
  }

  handleStrategyFilter = (key) => {
    this.props.setStrategyFilter(key);
    this.props.setProductsPageNumber(1);
    this.props.getProducts();
  }

  handleRepriceFilter = (key) => {
    this.props.setRepriceFilter(key);
    this.props.setProductsPageNumber(1);
    this.props.getProducts();
  }

  handleStatusFilter = (key) => {
    this.props.setStatusFilter(key);
    this.props.setProductsPageNumber(1);
    this.props.getProducts();
  }

  defaultColDef = {
    resizable: true,
  }

  assignStrategyToSelectedProducts = () => {
    const ref = this;
    confirm({
      title: 'Please select a strategy you want to assign to selected Products.',
      content:
        (<Select
          key='strategyAssign'
          style={{ width: '300px', padding: '0px 8px' }}
          placeholder='Select Strategy'
          bordered={false}
          onChange={(value) => this.setState({ strategyToBeAssigned: value })}
        >
          {this.getOptions()}
        </Select>),
      onOk() {
        if (ref.state.strategyToBeAssigned === null) {
          notification.error({
            message: 'Select Strategy',
            description: 'Please select a strategy to assign to products.',
            top: 90,
            duration: 0
          });
          return;
        }
        ref.props.assignStrategy(ref.state.strategyToBeAssigned, ref.props.Products.selectedItems).then(() => {
          ref.props.getProducts();
        });
      },
      onCancel() {
      },
    })

  }

  refreshGrid = () => {
    this.props.getProducts();
  }

  render() {
    const { pagination, fetching, products, totalProducts, strategies, allExistingProducts, filters } = this.props.Products;
    const { showSyncSpin } = this.state;
    return (
      <div id="mainDivForRepriceModule" style={{ height: `calc(100% - ${(this.props.Products.selectedItems.length) !== 0 ? 45 : 15}px)`, marginLeft: '-20px', marginRight: '-20px' }}>
        <Spin
          style={{ color: 'red', fontSize: 16 }}
          tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
          spinning={showSyncSpin}
          indicator={<div style={{ margin: '-60px' }} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}
        >
          {allExistingProducts === 0 ?
            <div>
              <Alert
                message='Please wait! While we are setting up repricer, which may take upto 30 minutes.'
                type='info'
                showIcon
                closable
              />
            </div> : null
          }
          <PageHeader
            style={this.props.Products.selectedItems.length !== 0 ? { height: '86px' } : { height: '54px' }}
            title='Repricer/Products'
            extra={[
              <Row>
                <Col key='col1'>
                  <Checkbox
                    checked={filters.some(({ field }) => field === 'error')}
                    onChange={this.setErrorFilter}>
                    Only Errors
                  </Checkbox>
                  <Select
                    key='strategy'
                    style={{ width: '200px', padding: '0px 8px' }}
                    placeholder='Select Strategy'
                    bordered={false}
                    allowClear={true}
                    onChange={(value) => this.handleStrategyFilter(value)}
                  >
                    {this.getOptions()}
                  </Select>
                  <Select
                    key='reprice1'
                    style={{ width: '150px', padding: '0px 8px' }}
                    placeholder='Repricer Filter'
                    bordered={false}
                    allowClear={true}
                    onChange={(value) => this.handleRepriceFilter(value)}
                  >
                    <Option key='enable' value='true'>Enabled</Option>
                    <Option key='disable' value='false'>Disabled</Option>
                  </Select>
                  <Select
                    key='reprice2'
                    style={{ width: '200px', padding: '0px 8px' }}
                    placeholder='Product Status'
                    bordered={false}
                    allowClear={true}
                    onChange={(value) => this.handleStatusFilter(value)}
                  >
                    <Option key='active' value='Active'>Active</Option>
                    <Option key='inactive' value='Inactive'>InActive</Option>
                  </Select>
                  <Input
                    suffix={
                      <Tooltip key='1' title="UPC/ASIN/SKU/Product Name/FNSKU">
                        <Icon type="question-circle" />
                      </Tooltip>
                    }
                    key='filter'
                    style={{ borderRadius: '8px' }}
                    placeholder='Search'
                    style={{ width: '200px' }}
                    onChange={(e) => this.handleKeywordFilterChange(e.target.value)}
                  />
                </Col>
                <Col key='col2' style={this.props.Products.selectedItems.length !== 0 ? { paddingTop: '5px', float: 'right' } : { display: 'none' }}>
                  <Button key='btn1' onClick={() => this.assignStrategyToSelectedProducts()}>
                    Assign Strategy
                </Button>
                </Col>
              </Row>
            ]}
          />
          <div id='nested-spin' style={{ height: 'calc(100% - 54px)' }}>
            <Spin tip='Loading...' spinning={fetching}>
              <div className='ag-theme-balham' style={{ height: '100%', padding: '10px', marginBottom: '10px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={this.columnDefinitions}
                  enableCellTextSelection={true}
                  rowData={products}
                  rowHeight={30}
                  getRowNodeId={({ _id }) => _id}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  sideBar={sideBar}
                  singleClickEdit={true}
                  onSelectionChanged={this.handleSelectionChange}
                  defaultColDef={this.defaultColDef}
                />
              </div>
            </Spin>
          </div>
          <div style={{ marginTop: '5px', height: '20px' }}>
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
                  total={totalProducts}
                  onChange={this.onPageChange}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} Products`}
                />
              </Col>
              <Col span={1}>
                <div>
                  <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
                </div>
              </Col>
            </Row>
          </div>
        </Spin>
        <ProductDetailModal
          {...this.state}
          {...this.props}
          onClose={() => this.setState({ isProductDetailModalOpen: false })}
        />
      </div>
    )
  }
}

export default Products;
