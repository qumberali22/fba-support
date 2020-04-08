import React from 'react';
import { notification, Icon, PageHeader, Popover, Select, Col, Input, Spin, Button, Pagination, Card } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round, find } from 'lodash';

import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

const { Option } = Select;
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
  }

  componentDidMount() {
    this.props.getStrategiesForDropdown();
    this.props.getProducts();
    // setTimeout(function(){ this.props.getProducts(); }.bind(this), 2000);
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
      if (newValue >= 0 && newValue !== oldValue) {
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
      if (newValue >= 0 && newValue !== oldValue) {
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

  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: 'left',
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
      cellRenderer: (params) => {
        if (find(this.props.Products.selectedItems, { sellerSku: params.data.sellerSku })) {
          params.node.setSelected(true);
        }
      }
    }, {
      headerName: 'Title',
      field: 'title',
      width: 250,
      filter: false,
      sortable: false,
      cellRenderer: ({ data, value }) => {
        const { imageUrl } = data;
        return `<img style='margin-right:10px' width='30px' height='30px' src='${imageUrl ? `https://images-na.ssl-images-amazon.com/images/I/${imageUrl}` : '/images/no-image.png'}' />${value}`;
      }
    }, {
      headerName: 'ASIN',
      field: 'asin',
      width: 150,
      filter: false,
      sortable: false,
      cellRenderer: ({ value }) => `<a target="_blank" href='https://www.amazon.com/gp/product/${value}'>${value}</a>`
    }, {
      headerName: 'Seller SKU',
      field: 'sellerSku',
      width: 130,
      filter: false,
      sortable: false
    }, {
      headerName: 'Quantity',
      field: 'quantity',
      width: 100,
      filter: false,
      sortable: false,
      cellRenderer: ({ value }) => {
        return value ? value : 'N/A';
      }
    }, {
      headerName: 'List Price',
      field: 'listPrice',
      width: 120,
      sortable: false,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {this.formatAmount(value)}
          </div>
        )
      }
    }, {
      headerName: 'Profit',
      field: 'profit',
      width: 120,
      sortable: false,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {this.formatAmount(value)}
          </div>
        )
      }
    }, {
      headerName: 'Price',
      children: [{
        headerName: 'Cost',
        field: 'costPrice',
        width: 110,
        filter: false,
        sortable: true,
        hide: true,
        pinned:'right',
        editable: true,
        valueSetter: this.costPriceSetter,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount(value)}
              <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
            </div>
          );
        }
      }, {
        headerName: 'Min',
        field: 'reprice.minimumSellPrice',
        width: 110,
        filter: false,
        sortable: true,
        pinned:'right',
        editable: true,
        valueSetter: this.minimumSellPriceSetter,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {this.formatAmount(value)}
              <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
            </div>
          );
        }
      }, {
        headerName: 'Max',
        field: 'reprice.maximumSellPrice',
        width: 110,
        filter: false,
        sortable: true,
        pinned:'right',
        editable: true,
        valueSetter: this.maximumSellPriceSetter,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
              {this.formatAmount(value)}
            </div>
          );
        }
      }]
    }, {
      headerName: 'Strategy',
      field: 'reprice.strategyId',
      width: 170,
      filter: false,
      sortable: false,
      pinned:'right',
      cellRendererFramework: (params) => {
        const { _id, reprice } = params.data;
        return (
          <Select
            key='1'
            defaultValue={(reprice && reprice.strategyId) ? reprice.strategyId : 'N/A'}
            style={{width: '100%'}}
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
      filter: false,
      sortable: false,
      pinned:'right',
      cellRendererFramework: (params) => {
        const { reprice } = params.data;
        if(reprice && reprice.minimumSellPrice && reprice.maximumSellPrice && reprice.strategyId) {
          return (
            <Select
              key='1'
              defaultValue={(reprice && reprice.active) ? reprice.active.toString() : 'false'}
              style={{width: '100%'}}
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
            <Popover placement="top" content='Please attach Min, Max and Strategy to Enable Repricer.'>
              <Select
                key='1'
                disabled={true}
                defaultValue='false'
                style={{width: '100%'}}
                bordered={false}
              >
                <Option value='false'>Disabled</Option>
              </Select>
            </Popover>
          );
        }
      }
    }
  ];

  getOptions = () => {
    const { strategies } = this.props.Products;
      if (strategies && strategies.length > 0) {
        const options = strategies.map(strg => (
          <Option key={strg._id} value={strg._id}>{strg.name}</Option>
        ));
        options.push(<Option key='N/A' value='N/A'>N/A</Option>);
        return options;
      }
      return (<Option key='N/A' value='N/A'>N/A</Option>);
  }

  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  handleViewStrategy = () => {
    this.props.setViewingFlag(true);
    this.props.history.push('/react/reprice/strategy');
  }

  handleEditStrategy = () => {
    this.props.setEditStrategy(true);
    this.props.history.push('/react/reprice/strategy');
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false
    });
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
        return {
          sellerSku: row.data.sellerSku
        };
      });
      this.props.setSelectedItems(selectedItemsThisPage);
    }
  }

  render() {
    const { pagination, fetching, products, totalProducts, strategies } = this.props.Products;
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Repricer -> Products'
          extra={[
            <Input key='filter' style={{ borderRadius: '10px'}} placeholder='Search Products' />,
            // <Button key='save' onClick={() => this.props.history.push('/react/reprice/strategy')}>Save</Button>,
            // <Button key='cancel' onClick={() => this.props.history.push('/react/reprice/strategy')}>Cancel</Button>
          ]}
        />
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 90px)', padding: '10px', marginBottom: '10px' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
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
            // onPaginationChanged={this.handlePaginationChange}
            // defaultColDef={this.defaultColDef}
            // onSortChanged={this.onSortChange}
            // onFilterChanged={this.onFilterChange}
          />
        </div>
        <div>
          <Pagination
            style={{ float: 'right' }}
            current={pagination.pageNumber}
            defaultPageSize={pagination.pageSize}
            pageSizeOptions={['25', '50', '100']}
            showSizeChanger
            onShowSizeChange={this.onPageSizeChange}
            // showQuickJumper
            total={totalProducts}
            onChange={this.onPageChange}
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} Strategies`}
          />
        </div>
      </div>
    )
  }
}

export default Products;
