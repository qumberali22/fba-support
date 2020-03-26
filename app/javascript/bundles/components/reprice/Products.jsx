import React from 'react';
import { Tooltip, Icon, PageHeader, Modal, Row, Col, Input, Spin, Button, Pagination, Card } from 'antd';
import { AgGridReact } from 'ag-grid-react';

import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

const { confirm } = Modal;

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

  rowData = [
    { id : "ykN2zv8", title : "Christmas1", sellerSku: 352, asin : "rRGSw3wudkNL6FBhn", quantity : 352, listPrice : 0.01, profit : 23, cost : 0.02, minMaxRule : 'Shoes(ROI)', min : 0.04, max : 0.05, strategy: 'Match Price', reprice : 'Enable' },
    { id : "ykvcuD7", title : "Christmas0", sellerSku: 125, asin : "rRGSw3wudkNL6FBhn", quantity : 125, listPrice : 0.01, profit : 23, cost : 0.02, minMaxRule : 'Manual', min : 0.04, max : 0.05, strategy: 'Match Price', reprice : 'Enable' },
    { id : "ykN2uD9", title : "Christmas2", sellerSku: 789, asin : "rRGSw3wudkNL6FBhn", quantity : 789, listPrice : 0.01, profit : 23, cost : 0.02, minMaxRule : 'Default 10%', min : 0.04, max : 0.05, strategy: 'Match Price', reprice : 'Disable' },
    { id : "ykNcuD1", title : "Christmas3", sellerSku: 178, asin : "rRGSw3wudkNL6FBhn", quantity : 178, listPrice : 0.01, profit : 23, cost : 0.02, minMaxRule : 'Manual', min : 0.04, max : 0.05, strategy: 'Match Price', reprice : 'Disable' },
    { id : "ykvcu11", title : "Christmas4", sellerSku: 669, asin : "rRGSw3wudkNL6FBhn", quantity : 669, listPrice : 0.01, profit : 23, cost : 0.02, minMaxRule : 'Shoes', min : 0.04, max : 0.05, strategy: 'Match Price', reprice : 'Enable' },
  ];
  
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
        if (find(this.props.selectedItems, { sellerSku: params.data.sellerSku })) {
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
      sortable: false
    }, {
      headerName: 'List Price',
      field: 'listPrice',
      width: 120,
      sortable: false,
      cellRendererFramework: ({ value }) => (<div>${value}</div>)
      // filter: true,
      // filterParams: {
      //   values: ['Amazon', 'Merchant'],
      //   cellHeight: 20,
      //   newRowsAction: 'keep'
      // }
    }, {
      headerName: 'Profit',
      field: 'profit',
      width: 120,
      sortable: false,
      cellRendererFramework: ({ value }) => (<div>${value}</div>)
      // filter: true,
      // filterParams: {
      //   values: ['Active', 'Inactive', 'Incomplete'],
      //   cellHeight: 20,
      //   newRowsAction: 'keep'
      // }
    }, {
      headerName: 'Price',
      children: [{
        headerName: 'Cost',
        field: 'cost',
        width: 150,
        filter: false,
        sortable: true,
        pinned:'right',
        editable: true,
        valueSetter: this.repriceStatusSetter,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              {/* <Icon type='dollar' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} /> */}
              ${value}
              <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
            </div>
          );
        }
      }, {
        headerName: 'Min Max Rule',
        field: 'minMaxRule',
        width: 150,
        filter: false,
        sortable: true,
        pinned:'right',
        editable: true,
        cellEditor: 'agRichSelectCellEditor',
        cellEditorParams: {
          values: ['Manual', 'Shoes', 'Default 10%', 'Shoes(ROI)']
        },
        valueSetter: this.repriceStatusSetter,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
              {value}
              <Icon type="caret-down" style={{ float: 'right', margin: '6px' }} />
            </div>
          );
        }
      }, {
        headerName: 'Min',
        field: 'min',
        width: 100,
        filter: false,
        sortable: true,
        pinned:'right',
        editable: true,
        valueSetter: this.repriceStatusSetter,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              ${value}
              <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
            </div>
          );
        }
      }, {
        headerName: 'Max',
        field: 'max',
        width: 105,
        filter: false,
        sortable: true,
        pinned:'right',
        editable: true,
        valueSetter: this.repriceStatusSetter,
        cellRendererFramework: ({ value }) => {
          return (
            <div>
              <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
              {value}
            </div>
          );
        }
      }]
    }, {
      headerName: 'Strategy',
      field: 'strategy',
      width: 170,
      filter: false,
      sortable: false,
      pinned:'right',
      editable: true,
      cellEditor: 'agRichSelectCellEditor',
      cellEditorParams: {
        values: ['Above Buy Box by $0.25', 'Match BuyBox', 'Match Lowest FBA', 'Match Lowest FBM',  'Compete to Buy Box then Lowest for FBA SELLER', 'Compete to Buy Box then Lowest for FBM SELLER', 'Compete with Lowest Offer For FBA SELLER', 'Compete with Lowest Offer For FBM SELLER', 'Get the Buy Box', 'Get the Buy Box For FBA SELLER', 'Get the Buy Box For FBM SELLER']
      },
      valueSetter: this.repriceStatusSetter,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
            {value}
            <Icon type="caret-down" style={{ float: 'right', margin: '6px' }} />
          </div>
        );
      }
    }, {
      headerName: 'Reprice',
      field: 'reprice',
      width: 100,
      filter: true,
      filterParams: {
        cellHeight: 20
      },
      pinned:'right',
      sortable: true,
      editable: true,
      cellEditor: 'agRichSelectCellEditor',
      cellEditorParams: {
        values: ['Enable', 'Disable']
      },
      valueSetter: this.repriceStatusSetter,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            <Icon type='edit' style={{ float: 'left', fontSize: '16px', marginTop: '5px', paddingRight: '15px' }} />
            {value}
            <Icon type="caret-down" style={{ float: 'right', margin: '6px' }} />
          </div>
        );
      }
    }
  ];


  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  handleViewStrategy = () => {
    this.props.setViewingFlag(true);
    //redirection to addstrategyform
    this.props.history.push('/react/reprice/strategy');
    // window.location.assign('/react/reprice/strategy');
  }

  handleEditStrategy = () => {
    this.props.setEditStrategy(true);
    //redirection to addstrategyform
    this.props.history.push('/react/reprice/strategy');
    // window.location.assign('/react/reprice/strategy');
  }

  clearLocalState = () => {
    this.setState({
      isDrawerVisible: false
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize } = this.props;
    // const { selectedUser } = affiliateInvoices;

    // setPageNumber(1);
    setPageSize(pageSize);
    // getAffiliateInvoices(selectedUser);
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber } = this.props;
    // const { selectedUser } = affiliateInvoices;
    // console.log({ pageNumber });
    setPageNumber(pageNumber);
    // getAffiliateInvoices(selectedUser);
  }

  repriceStatusSetter = (params) => {
    // const { _id, name } = params.data;
    let { newValue, oldValue } = params;
    if (newValue !== oldValue) {
      const instance = this;
      confirm({
        title: 'Change Status',
        content: `Do you really want to change ${name}'s status ?`,
        okText: 'Yes',
        cancelText: 'No',
        onOk() {
          // save node
          // rowNodeToBeRemembered = params.node;

          // const { setUserStatus } = instance.props;
          // setUserStatus({ _id, status: newValue });
        },
        onCancel() {
        },
      });
    }
  }
  
  handleSelectionChange = () => {
    console.log(this.props.selectedItems);
    
    if (this.gridApi) {
      // let { selectedItems } = this.props;
      
      const selectedItemsThisPage = this.gridApi.getSelectedNodes().map((row) => {
        return {
          sellerSku: row.data.sellerSku
        };
      });
      // console.log(selectedItemsThisPage);
      this.props.setSelectedItems(selectedItemsThisPage);
      // console.log(this.props.selectedItems);
    }
  }

  render() {
    const { pagination, fetching } = this.props;
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Products for Strategy'
          // onBack={() => window.history.back()}
          // onBack={() => this.props.history.back()}
          extra={[
            <Input key='filter' style={{ borderRadius: '10px'}} placeholder='Search Products' />,
            <Button key='save' onClick={() => this.props.history.push('/react/reprice/strategy')}>Save</Button>,
            <Button key='cancel' onClick={() => this.props.history.push('/react/reprice/strategy')}>Cancel</Button>
          ]}
        />
        {/* <Spin tip='Loading...' spinning={true}> */}
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 90px)', padding: '10px', marginBottom: '10px' }}>
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            rowData={this.rowData}
            rowHeight={30}
            getRowNodeId={({ id }) => id}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            sideBar={sideBar}
            singleClickEdit={true}
            // onPaginationChanged={this.handlePaginationChange}
            onSelectionChanged={this.handleSelectionChange}
            // defaultColDef={this.defaultColDef}
            // onSortChanged={this.onSortChange}
            // onFilterChanged={this.onFilterChange}
          />
        </div>
        {/* </Spin> */}
        <div>
          <Pagination
            style={{ float: 'right' }}
            current={pagination.pageNumber}
            defaultPageSize={pagination.pageSize}
            pageSizeOptions={['2', '5', '25', '50', '100']}
            showSizeChanger
            onShowSizeChange={this.onPageSizeChange}
            // showQuickJumper
            total={this.rowData.length}
            onChange={this.onPageChange}
            showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} Strategies`}
          />
        </div>
      </div>
    )
  }
}

export default Products;
