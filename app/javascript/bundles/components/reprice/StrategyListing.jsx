import React from 'react';
import { Input, Tooltip, PageHeader, Modal, Drawer, Spin, Button, Pagination, Card, Row, Col, Icon } from 'antd';
import { AgGridReact } from 'ag-grid-react';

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

class Listing extends React.Component {
  state = {
    showSyncSpin: false,
    isDrawerVisible: false
  }

  componentDidMount() {
    this.props.isDataSynced()
      .then(() => {
        if (this.props.Setting.dataSynced === true) {
          this.props.getStrategies();
        } else if (this.props.Setting.dataSynced === false) {
          this.setState({ showSyncSpin: true });
        }
      });
  }
  
  gridReady = (params) => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  getCompetitionTypeText = (value) => {
    if (value === 'onlyLowest')   return 'Only Lowest';
    if (value === 'onlyBuyBox')   return 'Only Buy Box';
    if (value === 'binarySearch') return 'Machine Learning I';
    if (value === 'algVersionII') return 'Machine Learning II';
  }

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
      width: 250,
      cellRenderer: ({ value }) => value
    }, {
      headerName: 'Competition Type',
      field: 'competitionType',
      filter: true,
      width: 200,
      cellRenderer: ({ value }) => this.getCompetitionTypeText(value)
    }, {
      headerName: 'No of Assigned Products',
      field: 'assignedProducts',
      filter: true,
      width: 200,
      cellRenderer: ({ value }) => value
      // cellRendererFramework: ({ value }) => (<Link from='*' to='/react/reprice/strategy/products' >{value}</Link>)
      // cellRendererFramework: ({ value }) => (<Button type='link' onClick={() => window.location.assign('/react/reprice/products')} >{value}</Button>)
    }, {
      headerName: "Actions",
      width: 200,
      pinned: 'right',
      cellRendererFramework: (params) => {
        const { data } = params;
        return (
          <div style={{ textAlign: 'center' }}>
            {/* <Tooltip placement='left' title='Information'>
              <Button
                key='info'
                style={{ marginRight: 5 }}
                size='small'
                icon='info-circle'
                onClick={() => this.setState({ isDrawerVisible: true }) }
              />
            </Tooltip> */}
            {/* <Tooltip placement='bottom' title='Clone Strategy'>
              <Button
                key='copy'
                style={{ marginRight: 5 }}
                size='small'
                icon='copy'
                onClick={() => this.handleCloneStrategy(data)}
              />
            </Tooltip> */}
            {/* <Tooltip title='View Strategy'>
              <Button
                key='eye'
                style={{ marginRight: 5 }}
                size='small'
                icon='eye'
                onClick={() => this.handleViewStrategy(data)}
                />
            </Tooltip> */}
            <Tooltip placement='right' title='Edit Strategy'>
              <Button
                key='edit'
                style={{ marginRight: 5 }}
                size='small'
                icon='edit'
                onClick={() => this.handleEditStrategy(data._id)}
              />
            </Tooltip>
            <Tooltip title='Delete Strategy'>
              <Button
                key='delete'
                style={{ marginRight: 5 }}
                size='small'
                icon='delete'
                onClick={() => this.handleDeleteStrategy(data)}
              />
            </Tooltip>
          </div>
        );
      },
    }
  ];

  handleViewStrategy = (hash) => {    
    this.props.setViewingFlag(true);
    this.props.loadHashToAddStrategyForm(hash);
    window.open('/react/reprice/strategy/+', '_self');
  }

  handleEditStrategy = (id) => {
    window.open(`/react/reprice/strategy/${id}`, '_self');
  }
  
  handleDeleteStrategy = (data) => {
    // e.preventDefault();
    const { name, _id } = data;

    const instance = this;
    confirm({
      title: 'Delete Strategy',
      content: `Do you really want to Delete Strategy "${name}"?`,
      okText: 'Yes',
      cancelText: 'No',
      onOk() {
        instance.props.deleteStrategy(_id);
      },
      onCancel() {
      },
    });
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
    const { setPageSize } = this.props;
    setPageSize(pageSize);
    this.props.getStrategies();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber } = this.props;
    setPageNumber(pageNumber);
    this.props.getStrategies();
  }

  handleKeywordFilterChange = (key) => {
    this.props.setStrategyKeywordFilter(key);
    this.props.getStrategies();
  }

  refreshGrid = () => {
    this.props.getStrategies();
  }

  render() {
    const { pagination, fetching, strategies, totalStartegies } = this.props.Strategies;
    const { showSyncSpin } = this.state;

    return (
      <div id='mainDivForRepriceModule' style={{ height: 'calc(100% - 15px)', marginLeft: '-20px', marginRight: '-20px' }}>
      <Spin
        style={{ color: 'red', fontSize: 16 }}
        tip="We are setting up Repricer's Data. It may take up to 30 minutes. Please come back later."
        spinning={showSyncSpin}
        indicator={<div style={{margin: '-60px'}} ><Icon type="info-circle" style={{ fontSize: 60, color: 'red' }} /></div>}
      >
        <PageHeader
          style={{ height: '54px' }}
          title='Strategies'
          extra={[
            <Input key='filter' placeholder='Search Strategy' onChange={(e) => this.handleKeywordFilterChange(e.target.value) }/>,
            <Button type='primary' key='update' onClick={() => window.open('/react/reprice/strategy/+', '_self')}>Add New Strategy</Button>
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
                rowData={strategies}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                sideBar={sideBar}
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
                total={totalStartegies}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} Strategies`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
        {this.viewDrawerForInvoiceView()}
      </Spin>
      </div>
    )
  }
}

export default Listing;
