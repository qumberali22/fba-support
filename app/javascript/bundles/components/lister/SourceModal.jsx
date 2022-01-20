import React, { Fragment, useState, useEffect } from 'react';
import { isEmpty } from 'lodash';
import { Modal, Form, Input, Select, Checkbox, Switch, Tooltip } from 'antd';

const SourceModal = (props) => {
  const { Option } = Select;
  const { 
    getDataForGrid,
    getSourceDimensions,
    packageDimensions,
    openModal,
    closeModal,
    suppliers,
    form,
    currentUser,
    selectedNode,
    updateSupplierDetails
  } = props;
  const { getFieldDecorator, validateFieldsAndScroll, setFieldsValue, resetFields } = form;
  const { data } = selectedNode || {}
  const { listing_sku } = data || {};
  const { cunsumer_key, id } = currentUser || {}
  const { name } = suppliers[0] || {}
  const [shippingStatus, setShippingStatus] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null)
  const [dimensions, setDimensions] = useState({
    length: null,
    width: null,
    height: null,
    weight: null
  })

  const populateSourceIdentifier = _.debounce(function (event) {
   const sourceId = event.target.value;
   if (!isEmpty(sourceId)) {
    getSourceDimensions(sourceId);
   }
  }, 2000);

  const closeAndResetModal = () => {
    closeModal();
    resetFields({
      length: null,
      width: null,
      height: null,
      weight: null,
      source_identifier: null,
      is_default: true,
      two_level_ds: false,
    })
    setShippingStatus(false);
    setSelectedSupplier(name);
    setDimensions({
      length: null,
      width: null,
      height: null,
      weight: null
    })
  }

  const updateSourceDetails = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { two_level_ds, source_identifier, is_default, supplier_name, height, weight, width, length, dimenstion_unit, weight_unit } = values;
        const data = {
          client_id: cunsumer_key,
          two_level_ds,
          sku: listing_sku,
          source_identifier,
          is_default,
          supplier_name,
          package_dimensions: {
            package_height: parseInt(height),
            package_weight: parseInt(weight),
            package_width: parseInt(width),
            package_length: parseInt(length),
            weight_unit: weight_unit,
            length_unit: dimenstion_unit,
            width_unit: dimenstion_unit,
            height_unit: dimenstion_unit,
          }
        }
        updateSupplierDetails(data);
        getDataForGrid(id);
        closeAndResetModal();
      }
    })
  }

  const supplierChangeHandler = (event) => {
    setSelectedSupplier(event);
    setFieldsValue({
      length: null,
      width: null,
      height: null,
      weight: null,
      source_identifier: null
    });
  }
  
  const suppliers_data = suppliers?.map(({ name }, index) => {
    return <Option value={name} key={index}>{name}</Option>
  })

  const handleShippingStatus = (event) => {
    setShippingStatus(event);
  }

  const validate = ({ rule, value, callback, validatorType }) => {
    if (value && value <= 0) {
      return callback(`Invalid ${validatorType}`);
    }
    else {
      return callback();
    }
  }

  const validateUnit = (rule, value, callback) => {
    if (value !== '') {
      return callback();
    }
  }

  useEffect(() => {
    if (isEmpty(selectedSupplier)) setSelectedSupplier(name);
  }, [suppliers])

  useEffect(() => {
  const { package_length, package_width, package_height, package_weight } = packageDimensions || {}
    setDimensions({
      length: package_length,
      width: package_width,
      height: package_height,
      weight: package_weight
    })

    setFieldsValue({
      length: package_length,
      width: package_width,
      height: package_height,
      weight: package_weight
    });

  }, [packageDimensions])

  const { length, width, height, weight } = dimensions;

  return (
    <Modal
      visible={openModal}
      destroyOnClose
      width='50%'
      title='Add Source'
      destroyOnClose={true}
      closable={true}

      okText={'Update'}
      onOk={updateSourceDetails}
      cancelText='Cancel'
      onCancel={closeAndResetModal}
    >
      <Fragment>
        <Form
            layout="vertical"
          >
            <div 
             style={{ display: 'flex', justifyContent: 'space-between' }}
            >
              <label style={{ width: '25%' }}>Supplier Name</label>
              <div
                style={{ width: '50%', marginLeft: '0.5rem' }}
              >
                <Form.Item>
                  {getFieldDecorator('supplier_name', {
                    initialValue: selectedSupplier
                  })(
                    <Select
                    key="supplier"
                    getPopupContainer={trigger => trigger.parentNode}
                    placeholder="Select Supplier"
                    
                    showSearch
                    onChange={supplierChangeHandler}
                  >
                     {suppliers_data}
                    </Select>,
                  )}
                </Form.Item>
                </div>
                <label style={{ width: '30%', marginLeft: '0.5rem' }}>Source Identifier</label>
                <div
                style={{ width: '50%', marginLeft: '0.5rem' }}
              >
                  <Form.Item>
                    {getFieldDecorator('source_identifier', {
                      rules: [
                        { required: true, message: 'Enter Source Identifier' },
                        { validator: validateUnit },
                      ],
                    })(
                    <Input
                      placeholder='Enter Source Id'
                      onChange={(e) => {
                        e.persist();
                        populateSourceIdentifier(e)}}
                      />
                    )}
                  </Form.Item>
                </div>
                <label style={{ width: '25%', marginLeft: '0.5rem' }}>Is Default</label>
                <div
                 style={{ width: '20%', marginLeft: '0.5rem' }}
                >
                  <Form.Item>
                    {getFieldDecorator('is_default', 
                    {
                      initialValue: true
                    })
                    (<Checkbox defaultChecked={true} />)}
                  </Form.Item>
                </div>
            </div>
            <div>
              <label style={{ marginTop: '1rem' }}>Add Dimensions</label>
            </div>
            <div
              style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem' }}
            >
              <div
                style={{ width: '25%' }}
              >
                <Form.Item >
                  {getFieldDecorator('dimenstion_unit', {
                    rules: [
                      { required: selectedSupplier === 'Amazon' ? true: false, message: 'Select Dimension Unit' },
                      { validator: validateUnit },
                    ],
                    initialValue: 'inches'
                  })(
                    <Tooltip title="Dimensions Unit (Length, Width, Height)">
                      <Select placeholder="Select Dimension Unit" disabled value={"Inches"}>
                        <Option value="inches">Inches</Option>
                      </Select>
                    </Tooltip>
                  )}
                </Form.Item>
              </div>

              <div
                style={{ width: '25%', marginLeft: '0.4rem', marginRight: '0.4rem' }}
              >   
                <Form.Item >
                  {getFieldDecorator('length', {
                    rules: [
                      { required: selectedSupplier === 'Amazon' ? true: false, message: 'Enter Length' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Length' }) }
                    ],
                    initialValue: length || null,
                  })(
                    <Input
                      placeholder='Enter Length'
                      type='number' />
                  )}
                </Form.Item>    
              </div>
              <div
                style={{ width: '25%', marginRight: '0.4rem' }}
              >
                <Form.Item >
                  {getFieldDecorator('width', {
                    rules: [
                      { required: selectedSupplier === 'Amazon' ? true: false, message: 'Enter Width' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Width' }) }

                    ],
                    initialValue: width || null ,
               
                  })(
                    <Input
                      placeholder='Enter Width'
                      type='number'/>
                      
                  )} 
                </Form.Item>
              </div>

              <div
                style={{ width: '25%', marginRight: '0.4rem' }}
              >
                <Form.Item >
                  {getFieldDecorator('height', {
                    rules: [
                      { required: selectedSupplier === 'Amazon' ? true: false, message: 'Enter Height' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Height' }) }
                    ],
                    initialValue: height || null,
                  })(
                    <Input
                      placeholder='Enter Height'
                      type='number' />
                      
                  )}
                </Form.Item>
              </div>
            </div>

            <div
              style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}
            >
              <div
                style={{ width: '30%', marginRight: '0.4rem' }}
              >
                <Form.Item >
                  {getFieldDecorator('weight_unit', {
                    rules: [
                      { required: true, message: 'Select Weight Unit' },
                      { validator: validateUnit }
                    ],
                    initialValue: 'oz'
                  })(
                    <Tooltip title="Weight Unit">
                      <Select placeholder="Select Weight Unit" disabled value={"OZ"}>
                        <Option value="pounds">OZ</Option>
                      </Select>
                    </Tooltip>
                  )}
                </Form.Item>
              </div>

              <div
                style={{ width: '30%', marginRight: 'auto' }}
              >
                <Form.Item >
                  {getFieldDecorator('weight', {
                    rules: [
                      { required: selectedSupplier === 'Amazon' ? true: false, message: 'Enter Weight' },
                      { validator: (rule, value, callback) => validate({ rule, value, callback, validatorType: 'Weight' }) }
                    ],
                    initialValue: weight || null,
                  })(
                    <Input
                      placeholder='Enter Weight'
                      type='number' />
                  )}
                </Form.Item>
              </div>
            </div>
            <div style={{ marginTop: '0.7rem', display: 'flex'  }}>
            <label style={{ marginRight: '0.7rem'  }}>2-Step Shipping</label>
            <Form.Item>
              {getFieldDecorator('two_level_ds',
              {
                initialValue: false
              })
              (<Switch
                onChange={(event) => handleShippingStatus(event)}
              />)
              }
              <label style={{ marginLeft: '0.5rem' }}>{shippingStatus? "Enabled": "Disabled"}</label>
            </Form.Item>
            </div>
          </Form>
      </Fragment>
    </Modal >
  )
}

export default Form.create({ name: 'SourceModal' })(SourceModal);
