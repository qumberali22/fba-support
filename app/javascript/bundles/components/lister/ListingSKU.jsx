import React, { useEffect, Fragment } from 'react';
import { PageHeader, Spin, Row, Col, Button, Pagination, Select, Form, InputNumber } from 'antd';
import { AgGridReact } from 'ag-grid-react';

const { Option } = Select;

const ListingSKU = ({ form, getSuppliers, suppliersList, getEmailsList, emailsList, uploadListingSKUs, fetching }) => {
  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form || {};

  useEffect(() => {
    getSuppliers();
    getEmailsList();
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
        });
      }
    })
  };

  return (
    <div id="listing-sku" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
      <PageHeader
        title="Listing SKU"
        style={{ height: '54px' }}
      />
      <div style={{ padding: 10 }}>
        <Spin tip="Loading ..." spinning={fetching}>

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
                        <Select
                          key='2'
                          allowClear
                          style={{ width: '100%' }}
                          placeholder='Select Email'
                          optionFilterProp="label"
                        >
                          {
                            emailsList?.map(({ email, sales_support_user_id }) => {
                              return <Option key={sales_support_user_id} value={sales_support_user_id} label={email} >{email}</Option>
                            })
                          }
                        </Select>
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
    </div>
  )
}

export default Form.create({ name: 'ListingSKU' })(ListingSKU);
