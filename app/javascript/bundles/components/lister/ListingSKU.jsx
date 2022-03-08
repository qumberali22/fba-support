import React, { useEffect, Fragment } from 'react';
import { PageHeader, Spin, Row, Col, Button, Pagination, Select, Form, InputNumber } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import SuperSelect from '../customComponents/SuperSelect.jsx';

const { Option } = Select;

let gridApi;
let columnApi;

const ListingSKU = (props) => {
  const { form, getSuppliers, suppliersList, getEmailsList, emailsList, uploadListingSKUs, fetchingSKUs, getListerSKUsData, listingSKUsData, total, pagination, requestingSKUs, fetching } = props || {};
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form || {};
  const { per_page, page_num } = pagination || {};

  useEffect(() => {
    getSuppliers();
    getEmailsList();
    getListerSKUsData();
  }, [])

  const validateSkuStat = (rule, value, callback) => {
    if (value !== '' && value !== null) {
      value <= 0 ? callback('SKU Amount must be greater than 0') : value > 5000 ? callback('SKU Amount must be less than 5000') : callback();
    }
  };

  const upload_listing_SKUs = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        uploadListingSKUs(values).then(() => {
          resetFields();
          getListerSKUsData();
        });
      }
    })
  };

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
      headerName: 'Email',
      field: 'email',
      width: 310,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Listed Items',
      field: "listed_items",
      width: 220,
      cellRenderer: ({ value }) => value || 0
    },
    {
      headerName: 'Remaining Items',
      field: 'remaining_items',
      width: 220,
      cellRenderer: ({ value }) => value || 0
    },
    {
      headerName: 'Requested Items',
      field: 'requested_items',
      width: 220,
      cellRenderer: ({ value }) => value || 0
    },
    {
      headerName: 'Supplier',
      field: 'supplier',
      width: 220,
      cellRenderer: ({ value }) => value || 'N/A'
    },
    {
      headerName: 'Status',
      field: 'status',
      width: 100,
      cellRenderer: ({ value }) => value || 'N/A'
    }
  ]

  const onPageSizeChange = (current, per_page) => {
    const { setPerPage, setPageNum, getListerSKUsData } = props || {};
    setPageNum(1);
    setPerPage(per_page);
    getListerSKUsData();
  }

  const onPageChange = (pageNumber) => {
    const { setPageNum, getListerSKUsData } = props || {};
    setPageNum(pageNumber);
    getListerSKUsData();
  }

  const refreshGrid = () => {
    const { setPageNum, getListerSKUsData } = props || {};
    setPageNum(1);
    getListerSKUsData();
  }

  return (
    <div id="listing-sku" style={{ height: '100%', marginLeft: '-8px', marginRight: '-8px' }}>
      <div style={{ padding: 10 }}>
        <Spin tip="Loading ..." spinning={requestingSKUs || fetching}>
          <div style={{ height: '100%', border: '1px solid black', borderRadius: 5, padding: '10px 20px' }}>
            <Fragment>
              <Form>
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <div style={{ width: '30%', marginRight: '1rem' }}>
                    <Form.Item>
                      {getFieldDecorator('supplier', {
                        rules: [{ required: true, message: 'Select Supplier' }],
                      })(
                        <Select
                          key='1'
                          allowClear
                          style={{ width: '100%' }}
                          placeholder='Select Supplier'
                          optionFilterProp="label"
                        >
                          {
                            suppliersList?.map(({ name }, index) => {
                              return <Option key={index} value={name} label={name} >{name}</Option>
                            })
                          }
                        </Select>
                      )}
                    </Form.Item>
                  </div>

                  <div style={{ width: '40%', marginRight: '1rem' }}>
                    <Form.Item>
                      {getFieldDecorator('user_id', {
                        rules: [{ required: true, message: 'Select Email' }],
                      })(

                        <SuperSelect
                          key="super select"
                          showSearch
                          optionFilterProp='children'
                          maxTagCount={1}
                          maxTagTextLength={6}
                          allowClear
                          optionFilterProp='label'
                          style={{ width: '100%' }}
                          placeholder="Select Email"
                          notFoundContent={
                            <div style={{ textAlign: 'center' }}>
                              No Data Found
                            </div>
                          }
                        >
                          {
                            emailsList?.map(({ email, sales_support_user_id }) => <Option key={sales_support_user_id} value={sales_support_user_id} label={email} >{email}</Option>)
                          }
                        </SuperSelect>
                      )}
                    </Form.Item>
                  </div>

                  <div style={{ width: '30%' }}>
                    <Form.Item>
                      {getFieldDecorator('requested_items', {
                        rules: [{ required: true, message: 'Enter SKU amount' }, { validator: validateSkuStat }],
                      })(
                        <InputNumber
                          placeholder='Enter SKUs amount...'
                          style={{ width: '100%' }}
                        />
                      )}
                    </Form.Item>
                  </div>
                </div>
              </Form>
              <div style={{ width: '100%', display: 'flex', justifyContent: 'center', marginTop: 10 }}>
                <Button onClick={upload_listing_SKUs} type='primary' style={{ width: 250 }}>Request SKUs</Button>
              </div>
            </Fragment>
          </div>
        </Spin>
      </div>

      <div style={{ height: 'calc(100% - 197px)', margin: '10px' }}>
        <Spin tip="Loading ..." spinning={fetchingSKUs}>
          <div className="ag-theme-balham" style={{ height: '100%', pading: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={gridReady}
              deltaRowDataMode={false}
              animateRows={true}
              rowSelection='multiple'
              defaultColDef={defaultColDef}
              columnDefs={columnDefinitions}
              rowData={listingSKUsData}
              rowHeight={30}
              // enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={false}
              suppressRowDeselection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              rowMultiSelectWithClick={true}
            // onRowSelected={handleRowSelected}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={page_num}
                defaultPageSize={per_page ? per_page : 25}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={onPageSizeChange}
                showQuickJumper
                total={total}
                onChange={onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={refreshGrid} key='2' type='primary' icon='reload'></Button>
              </div>
            </Col>
          </Row>
        </div>
      </div>

    </div>
  )
}

export default Form.create({ name: 'ListingSKU' })(ListingSKU);
