import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import 'antd/dist/antd.css';
import { PageHeader, Button, Select, Row, Col, Pagination, Modal, Spin } from 'antd';
import { AgGridColumn, AgGridReact } from 'ag-grid-react';

import ExpenseModal from './ExpenseModal';


let gridApi, columnApi;
const MiscellaneousExpenses = (props) => {

  const [openExpenseModal, setOpenExpenseModal] = useState(false);

  const onPageSizeChange = (current, pageSize) => {
    props.setPageSizeForMiscellanExp(pageSize);
    props.getMiscellaneousExpenses();
    console.log(pageSize);
  };

  const onPageChange = (pageNum) => {
    props.setPageNumberForMiscellanExp(pageNum);
    props.getMiscellaneousExpenses();
    console.log(pageNum);
  };

  let pagination = {};
  const total_records = props.miscellaneous_charges.miscellaneous_charges_count;

  useEffect(() => {
    props.getMiscellaneousExpenses();
  }, [])

  const gridReady = (params) => {
    window.grid = params;
    gridApi = params.api;
    columnApi = params.columnApi;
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
      width: 150,
      sortable: false,
      // pinned: 'left',
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }, {
      headerName: 'Description',
      field: 'description',
      width: 180,
      sortable: false,
    }, {
      headerName: 'Channel',
      field: 'channel',
      width: 160,
      sortable: false,
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }, {
      headerName: 'Charged At',
      field: 'charged_at',
      width: 170,
      sortable: false,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('MMM, DD YYYY hh:mm:ss')
        }
        return 'N/A';
      }
    }
  ];
  
  const refreshGrid = () => {

  };

  return (
    <>
      <PageHeader
        ghost={false}
        style={{height: '54px'}}
        title="Miscellaneous Expenses"
        extra={[
          <Button key="1" type="primary" onClick={() => setOpenExpenseModal(true)}>Add Expenses</Button>,
        ]}
      >
      </PageHeader>
      <div style={{ height: 'calc(100% - 152px)' }}>
        <Spin spinning={props.miscellaneous_charges.fetchingMiscellaneousChargesData} tip="Loading ...">
          <div className='ag-theme-balham' style={{ height: '100%' }}>
            <AgGridReact
              reactNext={true} //
              onGridReady={gridReady} //
              rowSelection='multiple'
              deltaRowDataMode={false} //
              animateRows={true}
              columnDefs={columnDefinitions}
              rowData={props.miscellaneous_charges.miscellaneous_charges_data}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id} //
              pagination={false} //
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
            />
          </div>
        </Spin>

          <div style={{ marginTop: '5px', height: '20px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={pagination.pageNumber || 1}
                  defaultPageSize={pagination.pageSize || 25}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  onShowSizeChange={onPageSizeChange}
                  showQuickJumper
                  total={total_records}
                  onChange={onPageChange}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                />
              </Col>
              <Col span={1}>
                <div>
                  <Button onClick={refreshGrid} key="2" type="primary" icon="reload"></Button>
                </div>
              </Col>
            </Row>
          </div>
      </div>

      <ExpenseModal
        openExpenseModal={openExpenseModal}
        closeExpenseModal={() => setOpenExpenseModal(false)}
        {...props}
      />

    </>
  )
}

export default MiscellaneousExpenses;
