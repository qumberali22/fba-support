import React from 'react';
import { Tooltip, Icon, PageHeader, Input, Row, Col, Drawer, Spin, Button, Pagination, Card } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { Link } from 'react-router-dom';

import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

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

class Listing extends React.Component {
  state = {
    isDrawerVisible: false
  }

  rowData = [
    { id : "DZd2zvcuD1", name: 'a', assignedProducts: 122 },
    { id : "ykNTzvcuD2", name: 'eeeee', assignedProducts: 712 },
    { id : "ykd2zvcuD3", name: 'ccc', assignedProducts: 912 },
    { id : "yZd2zvcuD4", name: 'bb', assignedProducts: 152 },
    { id : "DZd2zvcuD5", name: 'a', assignedProducts: 132 },
    { id : "yZd2zvcuD6", name: 'bb', assignedProducts: 129 },
    { id : "ykvcuD7", assignedProducts: 125, companyId : "rRGSw3wudkNL6FBhn", name : "Christmas", competitionType : "onlyBuyBox", onlyBuyBox : { buyBox : "fba" }, settings : { default : { operator : "=" }, fba : { operator : "-", changePrice : 0.01, priceType : "$" } }, excludeSeller : { byIds : [ ], ifAmazon : false, ifAmazonWarehouse : false, withFreeShipping : false, ignoreBackordered : true }, belowMinimum : { type : "setMinimum" }, aboveMaximum : { type : "setMaximum" }, noCompetitor : { type : "dontReprice" }, buyBoxWinner : { type : "dontReprice" } },
    { id : "ykN2zv8", assignedProducts: 352, companyId : "rRGSw3wudkNL6FBhn", name : "Christmas1", competitionType : "onlyBuyBox", onlyBuyBox : { buyBox : "fba" }, settings : { default : { operator : "=" }, fba : { operator : "-", changePrice : 0.01, priceType : "$" } }, excludeSeller : { byIds : [ ], ifAmazon : false, ifAmazonWarehouse : false, withFreeShipping : false, ignoreBackordered : true }, belowMinimum : { type : "setMinimum" }, aboveMaximum : { type : "setMaximum" }, noCompetitor : { type : "dontReprice" }, buyBoxWinner : { type : "dontReprice" } },
    { id : "ykN2uD9", assignedProducts: 789, companyId : "rRGSw3wudkNL6FBhn", name : "Christmas2", competitionType : "onlyBuyBox", onlyBuyBox : { buyBox : "fba" }, settings : { default : { operator : "=" }, fba : { operator : "-", changePrice : 0.01, priceType : "$" } }, excludeSeller : { byIds : [ ], ifAmazon : false, ifAmazonWarehouse : false, withFreeShipping : false, ignoreBackordered : true }, belowMinimum : { type : "setMinimum" }, aboveMaximum : { type : "setMaximum" }, noCompetitor : { type : "dontReprice" }, buyBoxWinner : { type : "dontReprice" } },
    { id : "ykNcuD10", assignedProducts: 178, companyId : "rRGSw3wudkNL6FBhn", name : "Christmas3", competitionType : "onlyBuyBox", onlyBuyBox : { buyBox : "fba" }, settings : { default : { operator : "=" }, fba : { operator : "-", changePrice : 0.01, priceType : "$" } }, excludeSeller : { byIds : [ ], ifAmazon : false, ifAmazonWarehouse : false, withFreeShipping : false, ignoreBackordered : true }, belowMinimum : { type : "setMinimum" }, aboveMaximum : { type : "setMaximum" }, noCompetitor : { type : "dontReprice" }, buyBoxWinner : { type : "dontReprice" } },
    { id : "ykvcuD11", assignedProducts: 669, companyId : "rRGSw3wudkNL6FBhn", name : "Christmas4", competitionType : "onlyBuyBox", onlyBuyBox : { buyBox : "fba" }, settings : { default : { operator : "=" }, fba : { operator : "-", changePrice : 0.01, priceType : "$" } }, excludeSeller : { byIds : [ ], ifAmazon : false, ifAmazonWarehouse : false, withFreeShipping : false, ignoreBackordered : true }, belowMinimum : { type : "setMinimum" }, aboveMaximum : { type : "setMaximum" }, noCompetitor : { type : "dontReprice" }, buyBoxWinner : { type : "dontReprice" } },
  ];
  
  columnDefinitions = [
    {
      headerName: '',
      field: '',
      menuTabs: [],
      pinned: true,
      width: 40,
      checkboxSelection: true,
      headerCheckboxSelection: true,
      sortable: false,
    }, {
      headerName: 'Name',
      field: 'name',
      filter: true,
      width: 600,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Assigned Products',
      field: 'assignedProducts',
      filter: true,
      width: 600,
      // cellRendererFramework: ({ value }) => (<Link from='*' to='/react/reprice/strategy/products' >{value}</Link>)
      cellRendererFramework: ({ value }) => (<Button type='link' onClick={() => window.location.assign('/react/reprice/strategy/products')} >{value}</Button>)
    }, {
      headerName: "Actions",
      width: 400,
      pinned: 'right',
      cellRendererFramework: (params) => {
        return (
          <div style={{ textAlign: 'center' }}>
            <Tooltip placement='left' title='Information'>
              <Button
                key='info'
                style={{ marginRight: 5 }}
                size='small'
                icon='info-circle'
                onClick={() => this.setState({ isDrawerVisible: true }) }
              />
            </Tooltip>
            <Tooltip title='Delete Strategy'>
              <Button
                key='delete'
                style={{ marginRight: 5 }}
                size='small'
                icon='delete'
              />
            </Tooltip>
            <Tooltip placement='bottom' title='Clone Strategy'>
              <Button
                key='copy'
                style={{ marginRight: 5 }}
                size='small'
                icon='copy'
              />
            </Tooltip>
            <Tooltip title='View Strategy'>
              <Button
                key='eye'
                style={{ marginRight: 5 }}
                size='small'
                icon='eye'
                onClick={() => this.handleViewStrategy()}
                />
            </Tooltip>
            <Tooltip placement='right' title='Edit Strategy'>
              <Button
                key='edit'
                style={{ marginRight: 5 }}
                size='small'
                icon='edit'
                onClick={() => this.handleEditStrategy()}
              />
            </Tooltip>
          </div>
        );
      },
    }
  ];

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

  viewDrawerForInvoiceView = () => {
    const { isDrawerVisible } = this.state;
    return (
      <div>
        <Drawer
          title='Information'
          width='40%'
          bodyStyle={{height:'calc(100% - 56px - 110px)'}}
          style={{marginTop:'55px'}}
          placement='right'
          closable={true}
          mask={true}
          onClose={this.clearLocalState}
          maskClosable={true}
          destroyOnClose={true}
          visible={isDrawerVisible}
        >
          {/* <div> */}
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h5>Competition:</h5>
              <p>Lorem ipsummauris ac, feugiat risus. Donec posuere pulvinar turpis nec congue. Nam vel sapien porta, fringilla ligula sed, tincidunt lectus. Sed et massa scelerisque, fringilla eros ac, commodo neque. Quisque ut tempus enim, sit amet commodo metus.</p>
            </Card>
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h5>How To Compete:</h5>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam interdum, risus sed faucibus egestas, est magna sod.</p>
            </Card>
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h5>If You are a Buy Box Winner:</h5>
              <p>Morbi fringilla metus et dolor efficitur, nec malesuada nulla tempor. Donec eu risus accumsan, euismod mauris ac, feugiat risus.</p>
            </Card>
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h5>If there is no Buy Box:</h5>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi onec eu risus accumsan, euismod mauris ac, feugiat.</p>
            </Card>
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h5>If Competitor Below your Minimum Price:</h5>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Morbi fringilla metus et dolor efficitur, nec malesuada nulla tempor. Donec eu risus accumsan, euismod mauris ac, feugiat risus. Donec posuere pulvinar turpis nec congue. Nam vel sapien porta, fringilla ligula sed, tincidunt lectus. Sed et massa scelerisque, fringilla eros ac, commodo neque. Quisque ut tempus enim, sit amet commodo metus. Etiam interdum, risus sed faucibus egestas, est magna sodales dolor, placerat efficitur massa ante at dolor.</p>
            </Card>
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h5>If You are the only Seller:</h5>
              <p>Lorem ipDonec eu risus accumssapien porta, fringilla ligula sed, tincidunt lectus. Sed et massa scelerisque, fringilla que ut tempus enim, sit a magna sodales dolor, placerat efficitur massa ante at dolor.</p>
            </Card>
            <Card
              style={{
                boxShadow: 'deepskyblue -4px -1px 1px',
                borderRadius: '8px'
              }}
              bodyStyle={{
                padding: '10px'
              }}
            >
              <h5>Exclude Sellers:</h5>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscingngue. Nam vscelerisque, frtempus enim, sit amet commodo metus. Etiam interdum, risus sed faucibus egestas, est magna sodales dolor, placerat efficitur massa ante at dolor.</p>
            </Card>
          {/* </div> */}
          <div  style={{ height: '110px' }}/>
          <div
            style={{
              height: '110px',
              position: 'absolute',
              bottom: 0,
              width: '100%',
              borderTop: '1px solid #e8e8e8',
              padding: '10px 16px',
              textAlign: 'right',
              left: 0,
              background: '#fff',
              borderRadius: '0 0 4px 4px',
            }}
          >
            <Button
              style={{marginRight:'20px'}}
              type='primary'
              onClick={this.clearLocalState}
            >
              Close
            </Button>
          </div>
        </Drawer>
      </div>
    );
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
    console.log({ pageNumber });
    setPageNumber(pageNumber);
    // getAffiliateInvoices(selectedUser);
  }

  render() {
    const { pagination, fetching } = this.props;
    return (
      <div style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Strategies'
          extra={[
            <Button key='update' onClick={() => this.props.history.push('/react/reprice/strategy')}>Add New Strategy</Button>,
          ]}
        />
        {/* <Spin tip='Loading...' spinning={true}> */}
        <div className='ag-theme-balham' style={{ height: 'calc(100% - 90px)', padding: '10px', marginBottom: '10px' }}>
          <AgGridReact
            reactNext={true}
            // onGridReady={this.gridReady}
            rowSelection='multiple'
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            rowData={(this.props.strategies.length) ? this.rowData : this.props.strategies}
            rowHeight={30}
            getRowNodeId={({ id }) => id}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            sideBar={sideBar}
            // onPaginationChanged={this.handlePaginationChange}
            // onSelectionChanged={this.handleSelectionChange}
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
        {this.viewDrawerForInvoiceView()}
      </div>
    )
  }
}

export default Listing;
