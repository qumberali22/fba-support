import React, { Component } from 'react';
import { PageHeader, Select, Spin } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select

class Grid extends Component {

  state = {
    count: 15,
    users: [
      {
        id: 1,
        full_name: 'Philip Millic',
        email: 'steven@dailydistro.com'
      },
      {
        id: 2,
        full_name: 'Steven r',
        email: 'steven@wraithco.com'
      },
      {
        id: 3,
        full_name: 'Jason Bourne',
        email: 'jasonbourn12@gmail.com'
      },
    ],
    something: [
      { level: 'Sent to Client For Approval', total_units: 30, total_cost: 300 },
      { level: 'Order Submitted to Vendor', total_units: 20, total_cost: 200 },
      { level: 'Pending Payment', total_units: 10, total_cost: 100 },
      { level: 'Order Payed(Waiting On Shipment)', total_units: 15, total_cost: 150 },
      { level: 'Order Pending Shipment with Vendor', total_units: 17, total_cost: 170 },
      { level: 'Order Shipped by Vendor(Invoice Retrieved)', total_units: 19, total_cost: 190 },
      { level: 'Order Pending at 3PL(Ready for Recon)', total_units: 21, total_cost: 210 },
      { level: 'Inbound to Amazon FBA', total_units: 23, total_cost: 230 },
      { level: 'Order Cancelled', total_units: 24, total_cost: 240 },
      { level: 'At Vendor', total_units: 27, total_cost: 270 },
      { level: 'In transit to 3PL', total_units: 2, total_cost: 20 },
      { level: 'At 3PL Arrived', total_units: 11, total_cost: 110 },
      { level: 'On Working Spiment-Received', total_units: 13, total_cost: 130 },
      { level: 'Inbound Amazon', total_units: 31, total_cost: 310 },
      { level: 'Reserved', total_units: 32, total_cost: 320 },
    ]
  }

  columnDefs = [
    {
      headerName: 'Level',
      field: 'level',
      width: 200,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Total Units',
      field: 'total_units',
      width: 200,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Total Cost',
      field: 'toal_cost',
      width: 200,
      // cellRenderer: ({ value }) => value ? value : 'N/A'
      cellRenderer: ({ value }) => this.formatAamount(value)
    },
  ]

  formatAamount = (amount) => {
    let value = '';
    if (amount && amount >= 0) {
      value = `$${amount}`
      return value
    };
    return value
  }

  defaultColDef = {
    resizable: true
  }

  render() {
    let payment_history = [];
    let usersList = this.state.users.map((user) => {
      return <Option key={user.id} value={user.id} label={`${user.full_name}${user.email}`}>
        <div>
          <div>
            {user.full_name}
          </div>
          <div>
            {user.email}
          </div>
        </div>
      </Option>
    })

    for (let i = 0; i < this.state.count; i++) {

      let data = {
        level: this.state.something[i].level,
        total_units: this.state.something[i].total_units,
        toal_cost: this.state.something[i].total_cost
      }
      payment_history.push(data)
    }

    return (
      <div id="mainDivForPendingPurchaseOrder" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          title="Orders Progress Update"
          extra={[
            <Select
              key="1"
              maxTagTextLength={10}
              showSearch
              getPopupContainer={trigger => trigger.parentNode}
              allowClear
              optionFilterProp='label'
              style={{ width: '200px', marginRight: '5px' }}
              placeholder='Search by Users'
            >
              {usersList}
            </Select>
          ]}
        />

        <div style={{ height: 'calc(100% - 26px)' }}>
          <div style={{ height: '100%' }}>
            <Spin tip="Loading...." spinning={false}>
              <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
                <AgGridReact
                  reactNext={true}
                  onGridReady={this.gridReady}
                  deltaRowDataMode={false}
                  animateRows={true}
                  defaultColDef={this.defaultColDef}
                  columnDefs={this.columnDefs}
                  // rowData={pending_po_indices || []}
                  rowData={payment_history || []}
                  rowHeight={30}
                  enableCellTextSelection={true}
                  getRowNodeId={({ po_code }) => po_code}
                  pagination={false}
                  suppressRowClickSelection={true}
                  suppressPaginationPanel={true}
                  suppressScrollOnNewData={true}
                />
              </div>
            </Spin>
          </div>
        </div>
      </div>
    )
  }
}

export default Grid;