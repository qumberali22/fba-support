import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import 'antd/dist/antd.css';
import { PageHeader, Button, Select, Row, Col, Pagination, Modal } from 'antd';
import { AgGridColumn, AgGridReact } from 'ag-grid-react';

import { getData } from '../../reducers/tempUserReducer';
import ExpenseModal from './ExpenseModal';

const MiscellaneousExpenses = (props) => {

  const [openExpenseModal, setOpenExpenseModal] = useState(false);

  const gridReady = (params) => {
    window.grid = params;
    // this.gridApi = params.api;
    // this.columnApi = params.columnApi;
  }

  const products = [
    {
      amount: 122,
      description: 'this is the description',
      channel: 'abc',
      created_at: '01-03-2021'
    },
    {
      amount: 489,
      description: 'this is the description',
      channel: 'xyz',
      created_at: '03-07-2021'
    },
    {
      amount: 54,
      description: 'this is the description',
      channel: 'rndm',
      created_at: '05-08-2020'
    }
  ];

  const columnDefinitions = [
    {
      headerName: 'Amount',
      field: 'amount',
      width: 250,
      sortable: false,
      pinned: 'left',
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }, {
      headerName: 'Description',
      field: 'description',
      width: 350,
      sortable: false,
    }, {
      headerName: 'Channel',
      field: 'channel',
      width: 250,
      sortable: false,
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }, {
      headerName: 'Created At',
      field: 'created_at',
      width: 250,
      sortable: false,
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }
  ];

  return (
    <>
      <PageHeader
        ghost={false}
        title="Miscellaneous Expenses"
        extra={[
          <Button key="1" type="primary" onClick={() => setOpenExpenseModal(true)}>Add Expenses</Button>,
        ]}
      >
      </PageHeader>
      <div className='ag-theme-balham' style={{ height: '100%' }}>
        <AgGridReact
          reactNext={true} //
          onGridReady={gridReady} //
          rowSelection='multiple'
          deltaRowDataMode={false} //
          animateRows={true}
          columnDefs={columnDefinitions}
          rowData={products}
          rowHeight={30}
          enableCellTextSelection={true}
          getRowNodeId={({ id }) => id} //
          pagination={false} //
          suppressRowClickSelection={true}
          suppressPaginationPanel={true}
          suppressScrollOnNewData={true}
        />
      </div>

      {/* <div style={{ marginTop: '5px', height: '20px' }}>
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
          <Col span={1}>
            <div>
              <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
            </div>
          </Col>
        </Row>
      </div> */}

      <ExpenseModal 
        openExpenseModal={openExpenseModal}
        closeExpenseModal={() => setOpenExpenseModal(false)}
      />

    </>
  )
}

export default MiscellaneousExpenses;
