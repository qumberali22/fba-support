import React, { useEffect, useState } from 'react';
import 'antd/dist/antd.css';
import { PageHeader, Button, Row, Col, Pagination, Spin, Input, Icon, Tooltip, notification } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { isEmpty } from "lodash";
import ExpenseModal from './ExpenseModal.jsx';
import moment from 'moment';

const { Group } = Input;

const MiscellaneousExpenses = (props) => {

  const [openExpenseModal, setOpenExpenseModal] = useState(false);

  let gridApi, columnApi;

  const {
    setPageSizeForMiscellanExp,
    getMiscellaneousExpenses,
    setPageNumberForMiscellanExp,
    updateMiscellaneousExpense,
    deleteMiscellaneousExpense,
    miscellaneous_charges
  } = props;

  const {
    miscellaneous_charges_count,
    fetchingMiscellaneousChargesData,
    miscellaneous_charges_data,
    pagination
  } = miscellaneous_charges;

  const {
    pageNumber,
    pageSize
  } = pagination;

  const total_records = miscellaneous_charges_count;

  const onPageSizeChange = (current, pageSize) => {
    setPageNumberForMiscellanExp(1);
    setPageSizeForMiscellanExp(pageSize);
    getMiscellaneousExpenses();
  };

  const onPageChange = (pageNum) => {
    setPageNumberForMiscellanExp(pageNum);
    getMiscellaneousExpenses();
  };

  const updateAmount = (params) => {
    let isValueChanged = false;
    const { data, newValue, oldValue } = params;
    const { id, amount, description, channel, charged_at } = data;
    if (newValue != oldValue) {
      if (newValue && !isNaN(newValue) && !isEmpty(newValue) && !(newValue.trim() === "")) {
        const quantity = Number(newValue);
        if (quantity > 0) {
          data.amount = quantity;
          isValueChanged = true;
          updateMiscellaneousExpense({ id, amount: newValue, description, channel, charged_at });
          return isValueChanged;
        } else {
          notification.error({
            message: "INVALID VALUE",
            top: 65,
          });
          isValueChanged = false;
          return isValueChanged;
        }
      }
    }

    return isValueChanged;
  };

  const updateDescription = (params) => {
    let isValueChanged = false;
    const { data, newValue, oldValue } = params;
    const { id, amount, description, channel, charged_at } = data;
    if (newValue != oldValue) {
      if (newValue && !isEmpty(newValue) && newValue.trim() !== "") {
        data.description = newValue;
        isValueChanged = true;
        updateMiscellaneousExpense({ id, amount, description: newValue, channel, charged_at });
        return isValueChanged;
      }
    }

    return isValueChanged;
  };

  const deleteMiscellaneousCharge = (id) => {
    deleteMiscellaneousExpense(id)
      .then(({ success, message }) => {
        getMiscellaneousExpenses();
      });
  };

  useEffect(() => {
    getMiscellaneousExpenses();
  }, [])

  const gridReady = (params) => {
    window.grid = params;
    gridApi = params.api;
    columnApi = params.columnApi;
  }

  const defaultColDef = {
    resizable: true
  }

  const columnDefinitions = [
    {
      headerName: 'Amount',
      field: 'amount',
      width: 150,
      sortable: false,
      editable: true,
      valueSetter: updateAmount,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value || 'N/A'}
            <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
          </div>
        );
      }
    }, {
      headerName: 'Description',
      field: 'description',
      width: 260,
      sortable: false,
      editable: true,
      valueSetter: updateDescription,
      cellRendererFramework: ({ value }) => {
        return (
          <div>
            {value || 'N/A'}
            <Icon type="edit" style={{ float: "right", fontSize: "16px", marginTop: "5px" }} />
          </div>
        );
      }
    }, {
      headerName: 'Channel',
      field: 'channel',
      width: 160,
      sortable: false,
      cellRenderer: ({ value }) => {
        return (value || 'N/A');
      }
    }, {
      headerName: 'Date',
      field: 'charged_at',
      width: 170,
      sortable: false,
      cellRenderer: ({ value }) => {
        if (value) {
          return moment(value).format('MMM, DD YYYY hh:mm:ss')
        }
        return 'N/A';
      }
    },
    {
      headerName: 'Actions',
      width: 100,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ node }) => {
        const { data } = node || {};
        const { id } = data;
        return (
          <Group>
            <Tooltip title="Remove Item">
              <Button
                size="small"
                onClick={() => deleteMiscellaneousCharge(id)}
              >
                <Icon type='delete' />
              </Button>
            </Tooltip>
          </Group>
        )
      },
    }
  ];

  const refreshGrid = () => {
    setPageNumberForMiscellanExp(1);
    getMiscellaneousExpenses();
  };

  return (
    <>
      <PageHeader
        ghost={false}
        style={{ height: '54px' }}
        extra={[
          <Button key="1" type="primary" onClick={() => setOpenExpenseModal(true)}>Add Expenses</Button>,
        ]}
      >
      </PageHeader>
      <div style={{ height: 'calc(100% - 135px)' }}>
        <Spin spinning={fetchingMiscellaneousChargesData} tip="Loading ...">
          <div className='ag-theme-balham' style={{ height: '100%' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={columnDefinitions}
              rowData={miscellaneous_charges_data}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              defaultColDef={defaultColDef}
            />
          </div>
        </Spin>

        <div style={{ marginTop: '5px', height: '20px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pageNumber || 1}
                defaultPageSize={pageSize || 25}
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
