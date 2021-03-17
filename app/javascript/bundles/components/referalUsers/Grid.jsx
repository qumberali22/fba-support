import React, { Component } from 'react';
import { PageHeader, Spin, Row, Col, Pagination, Button, Input, Modal, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import moment from 'moment';

class ReferalUsersGrid extends Component {

  state = {
    referal_value: 'referal',
    showReferalCodeModal: false,
    copied: false
  }

  componentDidMount() {
    const { getReferals } = this.props;
    getReferals()
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  defaultColDef = {
    resizable: true
  }
  columnDefinitions = [
    {
      headerName: 'Email',
      field: 'email',
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Name',
      field: 'full_name',
      width: 150,
      cellRenderer: ({ value }) => (value || 'N/A')
    },
    {
      headerName: 'Status',
      field: 'active',
      width: 120,
      cellRenderer: ({ value }) => value == true ? 'Active' : 'Inactive'
    },
    {
      headerName: 'Sign Up At',
      field: 'created_at',
      cellRenderer: ({ value }) => (value ? moment(value).format('YYYY-MM-DD hh:mm:ss') : 'N/A')
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { setPageNumber, setPageSize, getReferals } = this.props;
    setPageNumber(1);
    setPageSize(per_page);
    getReferals();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getReferals } = this.props;
    setPageNumber(pageNumber);
    getReferals();
  }

  refreshGrid = () => {
    const { getReferals } = this.props;
    getReferals()
  }

  showReferalCode = () => {
    this.setState({ showReferalCodeModal: true })
  }
  referalLinkCopied = () => {
    this.setState({ copied: true, showReferalCodeModal: false });
    if (this.state.copied) {
      notification.success({
        message: 'AFFILIATE LINK',
        description: 'Copied successfully',
        top: 65
      })
    }
  }


  render() {
    const { pagination, total, user_referrals, loading, invitation_link } = this.props;
    return (
      <div id="referal-users" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          title="Referal Users"
          style={{ height: '54px' }}
          extra={[
            <Button type="primary" onClick={this.showReferalCode} key="popUpButton">Copy Affiliate Link</Button>
          ]}
        />

        <div style={{ height: 'calc(100% - 54px - 32px)' }}>
          <Spin tip="Loading ..." spinning={loading}>
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={user_referrals}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
              />
            </div>
          </Spin>
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.page_num}
                  defaultPageSize={pagination.per_page ? pagination.per_page : 25}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total}
                  onChange={this.onPageChange}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                />
              </Col>
              <Col span={1}>
                <div>
                  <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
                </div>
              </Col>
            </Row>
          </div>
        </div>
        <Modal title="Copy Affiliate Link" visible={this.state.showReferalCodeModal} onCancel={() => this.setState({ showReferalCodeModal: false })} footer={null} maskClosable={false}>

          <Input placeholder="Referal Code" value={invitation_link} disabled />
          <div style={{ marginTop: '1rem', textAlign: 'right' }}>
            <CopyToClipboard
              text={invitation_link}
              onCopy={this.referalLinkCopied}
            >
              <Button type="primary"  >Copy</Button>
            </CopyToClipboard>

          </div>

        </Modal>
      </div>
    )
  }
}

export default ReferalUsersGrid;


