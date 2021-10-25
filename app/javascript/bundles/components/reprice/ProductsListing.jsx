import React from 'react';
import { Col, Row, Icon, PageHeader, Tooltip, Select, Input, Spin, Pagination, Button, Modal, notification, Alert, Checkbox, Statistic } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round, find, set, forEach, isEmpty } from 'lodash';
import queryString from 'query-string';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faArrowCircleUp, faCaretSquareDown, faTimesCircle, faCaretSquareUp, faDollarSign, faTrophy } from "@fortawesome/free-solid-svg-icons";

import ProductDetailModal from './ProductListing/ProductDetailModal';
import { DECIMAL } from '../../../utils/regex';
import moment from 'moment'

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
    selectedData: {},
    isAlertClose: 0,
  }

  componentDidMount() {
    const { isDataSynced, getRepricerProducts, setFilter } = this.props;
    const { error } = queryString.parse(location.search);

    setFilter({
      field: 'error',
      value: (error && error == 'true'),
      operator: 'boolen'
    });
    getRepricerProducts();
  }

  handleOnChangedCell = ({ colDef, newValue, node, oldValue }) => {
    const { updateProduct, getRepricerProducts } = this.props;
    const { field } = colDef;

    const { data } = node;
    const { reprice, _id } = data;

    const toBeUpdated = { reprice, _id };
    set(toBeUpdated, field, newValue);

    updateProduct(toBeUpdated).then(({ payload }) => {
      if (!payload) {
        set(node.data, field, oldValue);
        this.gridApi.refreshCells({
          rowNodes: [node],
          force: true
        });
        return;
      }
      getRepricerProducts();

      // node.data = payload;
      // this.gridApi.refreshCells({
      //   rowNodes: [node],
      //   force: true
      // });
    });
  }

  formatAmount = ({ fee, amount, listPrice, type }) => {

    const { feePercentage, monthlyStorageFeeJan, monthlyStorageFeeOct, otherFees, feePercentage, monthlyStorageFeeJan, monthlyStorageFeeOct } = fee || {};
    const { feeColumns } = this.state
    let referralFee, fullfilmentFee, storageFee, month;

    let value = 'N/A';
    if (fee) {
      switch (type) {
        case 'Total': {
          referralFee = round((listPrice * feePercentage * 0.01), 2);
          month = 1 + (moment().month())
          storageFee = month <= 9 ? round(monthlyStorageFeeJan, 2) : round(monthlyStorageFeeOct, 2)
          fullfilmentFee = round(otherFees, 2)
          return (referralFee && storageFee && fullfilmentFee) ? `$${round((referralFee + storageFee + fullfilmentFee), 2)}` : 'N/A';
        }
        case 'Referral': {
          value = (listPrice && feePercentage) ? `$${round((listPrice * feePercentage * 0.01), 2)}` : '$0'
          return value || 'N/A'
        }
        case 'Fulfillment': {
          value = `${round(otherFees, 2)}` || 'N/A'
          return value
        }
        case 'Storage': {
          month = 1 + (moment().month())
          if (!isEmpty(fee)) {
            const { monthlyStorageFeeJan, monthlyStorageFeeOct } = fee || {};
            return month <= 9 ? `$${round(monthlyStorageFeeJan, 2)}` : `$${round(monthlyStorageFeeOct, 2)}`
          }
          return 'N/A';
        }
      }

    } else if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
      return value;
    }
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

  setErrorFilter = ({ target: { checked } }) => {
    const { setFilter, getRepricerProducts } = this.props;

    setFilter({
      field: 'error',
      value: checked,
      operator: 'boolen'
    });

    getRepricerProducts();
  }

  setBuyboxFilter = ({ target: { checked } }) => {
    const { setFilter, getRepricerProducts, setProductsPageNumber } = this.props;

    setFilter({
      field: 'buybox',
      value: checked,
      operator: 'boolen'
    });

    setProductsPageNumber(1)
    getRepricerProducts();
  }

  columnDefinitions = [
    {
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
    },
    {
      headerName: 'Margin Increased',
      width: 90,
      cellRendererFramework: ({ data }) => {
        const { isBuyBoxWinner, reprice, listPrice } = data || {};
        const { minimumSellPrice = listPrice } = reprice || {};
        const style = { fontSize: 'initial' };

        const value = `${round((((listPrice / (minimumSellPrice)) * 100) - 100), 2)}%`;

        return (
          <div>
            {isBuyBoxWinner
              ? (
                <Statistic
                  style={{ marginTop: '-7px' }}
                  value={value}
                  prefix={
                    <FontAwesomeIcon
                      style={{ ...style }}
                      icon='caret-square-up'
                    />
                  }
                />
              )
              : 'N/A'}
          </div>
        )
      }
    },
    {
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
      sortable: true
    }, {
      headerName: 'Quantity',
      width: 100,
      field: 'afnFulfillableQuantity',
      filter: false,
      sortable: true,
      cellRenderer: ({ data }) => {
        const { fulfilmentType, afnFulfillableQuantity, mfnFulfillableQuantity } = data;
        let quatity = 0;
        if (fulfilmentType === 'AFN') quatity = afnFulfillableQuantity;
        if (fulfilmentType === 'MFN') quatity = mfnFulfillableQuantity;
        return quatity || 'N/A';
      }
    }, {
      headerName: 'Price',
      children: [{
        headerName: 'Sell',
        field: 'listPrice',
        width: 70,
        sortable: true,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount({ amount: value })}
            </div>
          )
        }
      }, {
        headerName: 'Buy Box',
        field: 'buyBoxPrice',
        width: 80,
        sortable: true,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount({ amount: value })}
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
              {this.formatAmount({ amount: value })}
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
              {this.formatAmount({ amount: value })}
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
              {this.formatAmount({ amount: value })}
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
              {this.formatPercentage({ amount: value })}
            </div>
          )
        }
      }]
    }, {
      headerName: 'Unit Cost',
      field: 'costPrice',
      width: 80,
      filter: false,
      sortable: true,
      cellRenderer: ({ value }) => {
        return this.formatAmount({ amount: value });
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
    },
    {
      headerName: 'Fees',
      children: [
        {
          headerName: 'Total',
          field: '',
          width: 100,
          cellRenderer: ({ data }) => {
            const { listPrice, fee } = data || {}
            return this.formatAmount({ fee, listPrice, type: 'Total' })
            // const { feePercentage, monthlyStorageFeeJan, monthlyStorageFeeOct, otherFees } = fee || {};
            // let referralFee, fullfilmentFee, storageFee, month;
            // referralFee = round((listPrice * feePercentage * 0.01), 2);
            // month = 1 + (moment().month())
            // storageFee = month <= 9 ? round(monthlyStorageFeeJan, 2) : round(monthlyStorageFeeOct, 2)
            // fullfilmentFee = round(otherFees, 2)
            // return (referralFee && storageFee && fullfilmentFee) ? `$${round((referralFee + storageFee + fullfilmentFee), 2)}` : '$0'
          }
        },
        {
          headerName: 'Referral',
          field: '',
          width: 100,
          cellRenderer: ({ data }) => {
            const { listPrice, fee } = data || {}
            const { feePercentage } = fee || {};
            let value;
            return this.formatAmount({ fee, listPrice, type: 'Referral' })
            // value = (listPrice && feePercentage) ? `$${round((listPrice * feePercentage * 0.01), 2)}` : '$0'
            // return value || '$0'
          }
        },
        {
          headerName: 'Fulfillment',
          field: 'fee.otherFees',
          width: 110,
          // cellRenderer: ({ value }) => `$${round(value, 2)}` || '$0'
          cellRenderer: ({ value, data }) => {
            const { fee, listPrice } = data || {}
            this.formatAmount({ fee, listPrice, type: 'Fulfillment' })
          }
        },
        {
          headerName: 'Storage',
          field: '',
          width: 100,
          cellRenderer: ({ data }) => {
            const { fee } = data || {}

            return this.formatAmount({ fee, type: 'Storage' })

            // let month = 1 + (moment().month())
            // if (!isEmpty(fee)) {
            //   const { monthlyStorageFeeJan, monthlyStorageFeeOct } = fee || {};
            //   return month <= 9 ? `$${round(monthlyStorageFeeJan, 2)}` : `$${round(monthlyStorageFeeOct, 2)}`
            // }
            // return '$0';
          }
        },
      ],
      field: '',
      width: 160,
      cellRenderer: ({ value }) => value || 'N/A'
    },

    {
      headerName: 'Price',
      children: [
        {
          headerName: 'Min',
          field: 'reprice.minimumSellPrice',
          width: 100,
          filter: false,
          pinned: 'right',
          editable: ({ data }) => this.manualPricingChecker(data.reprice.strategyId),
          valueSetter: ({ oldValue, newValue, data }) => {
            if (oldValue == newValue || !DECIMAL.test(newValue)) return false;
            data.reprice.minimumSellPrice = Number(newValue);
            return true;
          },
          cellRendererFramework: ({ data, value }) => {
            const { reprice } = data || {};
            const { strategyId } = reprice || {};
            return (
              <div style={{ float: 'right' }}>
                {this.formatAmount(value)}
                {this.manualPricingChecker(strategyId) && <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />}
              </div>
            );
          }
        },
        {
          headerName: 'Max',
          field: 'reprice.maximumSellPrice',
          width: 100,
          filter: false,
          pinned: 'right',
          editable: (params) => this.manualPricingChecker(params.data.reprice.strategyId),
          valueSetter: ({ oldValue, newValue, data }) => {
            if (oldValue == newValue || !DECIMAL.test(newValue)) return false;
            data.reprice.maximumSellPrice = Number(newValue);
            return true;
          },
          cellRendererFramework: ({ data, value }) => {
            const { reprice } = data || {};
            const { strategyId } = reprice || {};
            return (
              <div style={{ float: 'right' }}>
                {this.formatAmount(value)}
                {this.manualPricingChecker(strategyId) && <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />}
              </div>
            );
          }
        }
      ]
    },
    {
      headerName: 'Strategy',
      field: 'reprice.strategyId',
      width: 170,
      filter: true,
      filterParams: {
        cellHeight: 20,
        newRowsAction: 'keep'
      },
      sortable: true,
      pinned: 'right',
      cellRendererFramework: ({ node, value, colDef }) => {
        return (
          <Select
            size='small'
            value={value || ''}
            style={{ width: '100%' }}
            bordered={false}
            onChange={(newValue) => this.handleOnChangedCell({ colDef, newValue, node, oldValue: value })}>
            {this.getOptions()}
          </Select>
        );
      }
    },
    {
      headerName: 'Reprice',
      field: 'reprice.active',
      width: 150,
      filter: true,
      filterParams: {
        cellHeight: 20,
        newRowsAction: 'keep'
      },
      sortable: true,
      pinned: 'right',
      cellRendererFramework: ({ node, value, colDef, data }) => {

        const ConditionalWrapper = ({ condition, wrapper, children }) => condition ? wrapper(children) : children
        const { reprice = {}, costPrice, bundleQuantity, fee } = data;
        const { minimumSellPrice, maximumSellPrice, strategyId } = reprice || {};
        const isActive = !(minimumSellPrice && maximumSellPrice && strategyId);
        let tooltip;

        if ((!costPrice && !bundleQuantity) && strategyId != '5ff8449e61a8a80cefa1de2d') {
          tooltip = "We couldn't auto calculate Min and Max because of missing Cost Price and Bundle Quantiy."
        } else if (!costPrice && strategyId != '5ff8449e61a8a80cefa1de2d') {
          tooltip = "We couldn't auto calculate Min and Max because of missing Cost Price"
        } else if (!bundleQuantity && strategyId != '5ff8449e61a8a80cefa1de2d') {
          tooltip = "We couldn't auto calculate Min and Max because of missing Bundle Quantity"
        } else if (isEmpty(fee) && strategyId != '5ff8449e61a8a80cefa1de2d') {
          tooltip = "We couldn't auto calculate Min and Max because of missing Feeses"
        }
        else {
          tooltip = 'Please attach Min, Max and Strategy to Enable Repricer.'
        }

        return (
          <ConditionalWrapper
            condition={isActive}
            // wrapper={children => <Tooltip placement='left' title='Please attach Min, Max and Strategy to Enable Repricer.'>{children}</Tooltip>}>
            wrapper={children => <Tooltip placement='left' title={`${tooltip}`}>{children}</Tooltip>}>
            <Select
              size='small'
              style={{ width: '100%' }}
              value={value || false}
              disabled={isActive}
              onChange={(newValue) => this.handleOnChangedCell({ colDef, newValue, node, oldValue: value })}>
              <Option value={true}>Enable</Option>
              <Option value={false}>Disable</Option>
            </Select>
          </ConditionalWrapper>
        );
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
    const { strategies = [] } = this.props.Products;
    const options = strategies.map(({ _id, name }) => (<Option key={_id} value={_id}>{name}</Option>));
    options.push(<Option key='s' value='notAttached'>Not Attached</Option>);
    return options;
  }

  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  onPageSizeChange = (current, pageSize) => {
    const { setProductsPageSize } = this.props;
    setProductsPageSize(pageSize);
    this.props.getRepricerProducts();
  }

  onPageChange = (pageNumber) => {
    const { setProductsPageNumber } = this.props;
    setProductsPageNumber(pageNumber);
    this.props.getRepricerProducts();
  }

  handleSelectionChange = () => {
    if (this.gridApi) {
      const selectedItemsThisPage = this.gridApi.getSelectedNodes().map((row) => {
        return row.data.sellerSku;
      });
      this.props.setSelectedItems(selectedItemsThisPage);
    }
  }

  handleKeywordFilterChange = _.debounce(({ target: { value } }) => {

    this.props.setProductsKeywordFilter(value);
    this.props.setProductsPageNumber(1);
    this.props.getRepricerProducts();
  }, 500)



  handleStrategyFilter = (key) => {
    this.props.setStrategyFilter(key);
    this.props.setProductsPageNumber(1);
    this.props.getRepricerProducts();
  }

  handleRepriceFilter = (key) => {
    this.props.setRepriceFilter(key);
    this.props.setProductsPageNumber(1);
    this.props.getRepricerProducts();
  }

  handleStatusFilter = (key) => {
    this.props.setStatusFilter(key);
    this.props.setProductsPageNumber(1);
    this.props.getRepricerProducts();
  }

  defaultColDef = {
    resizable: true,
    sortingOrder: ['asc', 'desc', 'no sort']
  }

  onSortChange = (params) => {
    const { setProductsKeywordSortOptions, setProductsPageNumber, getRepricerProducts } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        if (colId === 'afnFulfillableQuantity') {
          sortOptions['afnFulfillableQuantity'] = ((sort === 'asc') ? 1 : -1)
          sortOptions['mfnFulfillableQuantity'] = ((sort === 'asc') ? 1 : -1)
        } else {
          sortOptions[colId] = ((sort === 'asc') ? 1 : -1)
        }
      });
    }

    setProductsKeywordSortOptions(sortOptions);
    setProductsPageNumber(1);
    getRepricerProducts();
  }

  assignStrategyToSelectedProducts = () => {
    const ref = this;
    confirm({
      title: 'Please select a strategy you want to assign to selected Products.',
      content:
        (<Select
          key='strategyAssign'
          getPopupContainer={trigger => trigger.parentNode}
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
          ref.props.getRepricerProducts();
        });
      },
      onCancel() {
      },
    })

  }

  refreshGrid = () => {
    this.props.getRepricerProducts();
  }

  render() {
    const { pagination, fetching, products, totalProducts, strategies, allExistingProducts, filters } = this.props.Products;
    const { showSyncSpin } = this.state;
    return (
      <div id="mainDivForRepriceModule" style={{ height: `calc(100% - ${(this.props.Products.selectedItems.length) !== 0 ? 45 : 15}px)`, marginLeft: '-12px', marginRight: '-18px', marginTop: '-16px' }}>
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
                onClose={() => this.setState({ isAlertClose: 37 })}
              />
            </div> : null
          }
          <PageHeader
            style={this.props.Products.selectedItems.length !== 0 ? { height: '86px' } : { height: '54px' }}
            title='Repricer/Products'
            extra={[
              <Row style={{ width: '68vw', display: 'flex', justifyContent: 'flex-end' }}>
                <Col key='col1'>
                  <Checkbox
                    checked={filters.some(({ field }) => field === 'buybox')}
                    onChange={this.setBuyboxFilter}>
                    BuyBox Winner
                  </Checkbox>
                  <Checkbox
                    checked={filters.some(({ field }) => field === 'error')}
                    onChange={this.setErrorFilter}>
                    Only Errors
                  </Checkbox>
                  <Select
                    key='strategy'
                    getPopupContainer={trigger => trigger.parentNode}
                    style={{ width: '145px', padding: '0px 3px' }}
                    placeholder='Select Strategy'
                    bordered={false}
                    allowClear={true}
                    onChange={(value) => this.handleStrategyFilter(value)}
                  >
                    {this.getOptions()}
                  </Select>
                  <Select
                    key='reprice1'
                    getPopupContainer={trigger => trigger.parentNode}
                    style={{ width: '140px', padding: '0px 3px' }}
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
                    getPopupContainer={trigger => trigger.parentNode}
                    style={{ width: '140px', padding: '0px 3px' }}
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
                    style={{ width: '130px' }}
                    onChange={(e) => {
                      e.persist();
                      this.handleKeywordFilterChange(e)
                    }}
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
          <div id='nested-spin' style={{ height: `${this.props.isProductsRendered ? 'calc(100% - 73px)' : 'calc(100% - 25px)'}` }}>
            <Spin tip='Loading...' spinning={fetching}>
              <div className='ag-theme-balham' style={{ height: '100%', padding: '10px', marginBottom: '10px', paddingRight: '15px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  rowSelection='multiple'
                  deltaRowDataMode={false}
                  animateRows={true}
                  columnDefs={this.columnDefinitions}
                  enableCellTextSelection={true}
                  rowData={products}
                  onCellValueChanged={this.handleOnChangedCell}
                  rowHeight={30}
                  getRowNodeId={({ _id }) => _id}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                  sideBar={sideBar}
                  singleClickEdit={true}
                  onSelectionChanged={this.handleSelectionChange}
                  onSortChanged={this.onSortChange}
                  defaultColDef={this.defaultColDef}
                />
              </div>
            </Spin>
          </div>
          <div style={{ marginTop: `${this.props.isProductsRendered ? '-17px' : '2px'}` }}>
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
