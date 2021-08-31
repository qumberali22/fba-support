import React, { Component } from 'react';
import { PageHeader, Select, Spin, Drawer, List, Button } from 'antd';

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
      { level: 'Sent to Client For Approval', total_units: 30, total_cost: 300, location: 'At Amazon' },
      { level: 'Order Submitted to Vendor', total_units: 20, total_cost: 200, location: '' },
      { level: 'Pending Payment', total_units: 10, total_cost: 100, location: '3PL' },
      { level: 'Order Payed(Waiting On Shipment)', total_units: 15, total_cost: 150, location: '' },
      { level: 'Order Pending Shipment with Vendor', total_units: 17, total_cost: 170, location: 'At 3PL' },
      { level: 'Order Shipped by Vendor(Invoice Retrieved)', total_units: 19, total_cost: 190, location: '' },
      { level: 'Order Pending at 3PL(Ready for Recon)', total_units: 21, total_cost: 210, location: '' },
      { level: 'Inbound to Amazon FBA', total_units: 23, total_cost: 230, location: '' },
      { level: 'Order Cancelled', total_units: 24, total_cost: 240, location: '' },
      { level: 'At Vendor', total_units: 27, total_cost: 270, location: 'VENDOR' },
      { level: 'In transit to 3PL', total_units: 2, total_cost: 20, location: 'VENDOR' },
      { level: 'At 3PL Arrived', total_units: 11, total_cost: 110, location: '3PL' },
      { level: 'On Working Spiment-Received', total_units: 13, total_cost: 130, location: '3PL' },
      { level: 'Inbound Amazon', total_units: 31, total_cost: 310, location: 'At Amazon' },
      { level: 'Reserved', total_units: 32, total_cost: 320, location: 'At Amazon' },
    ]
  }

  // columnDefs = [
  //   {
  //     headerName: 'Level',
  //     field: 'level',
  //     width: 200,
  //     cellRenderer: ({ value }) => value ? value : 'N/A'
  //   },
  //   {
  //     headerName: 'Total Units',
  //     field: 'total_units',
  //     width: 200,
  //     cellRenderer: ({ value }) => value ? value : 'N/A'
  //   },
  //   {
  //     headerName: 'Total Cost',
  //     field: 'toal_cost',
  //     width: 200,
  //     // cellRenderer: ({ value }) => value ? value : 'N/A'
  //     cellRenderer: ({ value }) => this.formatAamount(value)
  //   },
  // ]

  // formatAamount = (amount) => {
  //   let value = '';
  //   if (amount && amount >= 0) {
  //     value = `$${amount}`
  //     return value
  //   };
  //   return value
  // }

  // defaultColDef = {
  //   resizable: true
  // }

  render() {
    const { openOrdersDrawer, close } = this.props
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

      <Drawer
        title="Orders Progress Update"
        width="70%"
        style={{ marginTop: '55px' }}
        visible={openOrdersDrawer}
        onClose={close}
      >
        <List
          itemLayout='horizontal'
          size="small"
          dataSource={this.state.something}
          bordered
          renderItem={item => (
            <List.Item
            >
              {/* <List.Item.Meta
                // title={'Level'}
                title={item.level}
              // description={item.level}
              /> */}
              <div style={{display:'flex',justifyContent:'space-between',width:'100%'}}>
              <div style={{minWidth:'300px'}}> {item.level} </div>
                <div style={{minWidth:'230px'}}>{item.location}</div>
                <div style={{minWidth:'270px'}}><span>Units:</span> {item.total_units}</div>
                <div style={{minWidth:'230px'}}>
                  {/* Total Cost */}
                  ${item.total_cost}
                </div>
                </div>
                {/* <div>${item.total_cost}</div> */}
            </List.Item>
          )}


        ></List>
      </Drawer>
      // <div id="mainDivForPendingPurchaseOrder" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      //   <PageHeader
      //     title="Orders Progress Update"
      //     extra={[
      //       <Select
      //         key="1"
      //         maxTagTextLength={10}
      //         showSearch
      //         getPopupContainer={trigger => trigger.parentNode}
      //         allowClear
      //         optionFilterProp='label'
      //         style={{ width: '200px', marginRight: '5px' }}
      //         placeholder='Search by Users'
      //       >
      //         {usersList}
      //       </Select>
      //     ]}
      //   />

      //    <div style={{ height: 'calc(100% - 26px)' }}>
      //     <div style={{ height: '100%' }}>
      //       <Spin tip="Loading...." spinning={false}>
      //         <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
      //           <AgGridReact
      //             reactNext={true}
      //             onGridReady={this.gridReady}
      //             deltaRowDataMode={false}
      //             animateRows={true}
      //             defaultColDef={this.defaultColDef}
      //             columnDefs={this.columnDefs}
      //             // rowData={pending_po_indices || []}
      //             rowData={payment_history || []}
      //             rowHeight={30}
      //             enableCellTextSelection={true}
      //             getRowNodeId={({ po_code }) => po_code}
      //             pagination={false}
      //             suppressRowClickSelection={true}
      //             suppressPaginationPanel={true}
      //             suppressScrollOnNewData={true}
      //           />
      //         </div>
      //       </Spin>
      //     </div>
      //   </div>
      // </div>
    )
  }
}

export default Grid;
