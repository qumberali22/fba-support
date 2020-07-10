import React, { Fragment, useState } from 'react';
import { Modal, Select, InputNumber, Input, Form, Button, Divider, Tooltip } from 'antd';

import { ASIN, UPC } from '../../../../utils/regex';
const { Option } = Select;
const { Group } = Input;

const formItemLayout = {
  labelCol: {
    sm: { span: 24 }
  },
  wrapperCol: {
    sm: { span: 24 }
  }
};

const formItemStyle = {
  style: {
    marginBottom: '0px'
  }
};

const validateIdentity = (rule, value, callback) => {
  if (value && !ASIN.test(value) && !UPC.test(value)) {
    callback('Invalid ASIN or UPC');
  } else {
    callback();
  }
}

const NewLocation = ({
  form,
  onSubmitNewLocation,
  getParentFields,
  loadingNewLocation = false,
  setIsLocationPanelOpen,
  setParentFields
}) => {
  const { getFieldDecorator, validateFieldsAndScroll } = form;

  const handleNewLocation = (e) => {
    e.preventDefault();
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        const userId = getParentFields('user');
        onSubmitNewLocation({ ...values, userId, setIsLocationPanelOpen, setParentFields });
      }
    });
  }

  return (
    <div style={{ textAlign: "center" }}>
      <Divider />
      <div
        className='ant-modal-title'
        style={{ marginBottom: '10px' }}>
        New Location
      </div>
      <Form
        {...formItemLayout}
        layout="vertical"
        colon={false}
        hideRequiredMark={true}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ width: '45%' }}>
            <Form.Item {...formItemStyle}>
              {getFieldDecorator('row', {
              rules: [
                { required: true, message: 'Enter row number' }
              ]
            })(
                <Input addonBefore='Row No.'/>
              )}
            </Form.Item>
          </div>
          <div style={{ width: '45%' }}>
            <Form.Item {...formItemStyle}>
              {getFieldDecorator('pallet',  {
              rules: [
                { required: true, message: 'Enter pallet number' }
              ]
            })(
                <Input addonBefore='Pallet No.' />
              )}
            </Form.Item>
          </div>
        </div>
        <div>
          <Button
            onClick={handleNewLocation}
            loading={loadingNewLocation}
            type='primary'>
            Add Location
          </Button>
        </div>
      </Form>
    </div>
  );
}

const NewLocationForm = Form.create({ name: 'internalStorageForm' })(NewLocation);


const InternalStorageModal = ({
  isVisible,
  onClose,
  users = [],
  vendors = [],
  locations = [],
  form,
  onChangeUser,
  onChangeVendor,
  onChangeLocation,
  loadingVendor = false,
  loadingLocation = false,
  onSubmitNewStorage,
  loadingNewStorage = false,
  initialValues = {},
  identityProps = {},
  vendorProps = {},
  locationProps = {},
  userProps = {},
  sellableProps = {},
  unsellableProps = {},
  ...rest
}) => {
  /////////////////////////// REACT HOOKS ///////////////////////////
  const [isLocationPanelOpen, setIsLocationPanelOpen] = useState(false);

  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;
  const { sellable, unsellable, vendor, user, identity, location } = initialValues;

  const locationOptions = locations.map(({ id, pallet, row }) => <Option key={id} value={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>);
  const usersList = users.map(({ id, full_name }) => <Option key={id} value={id}>{full_name}</Option>);
  const vendorList = vendors.map(({ id, name }) => <Option key={id} value={id}>{name}</Option>);

  const handleSubmitNewStorage = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) onSubmitNewStorage({ ...values, resetFields });
    });
  };

  return (
    <Modal
      title="Add Product to Internal Storage"
      visible={isVisible}
      closable={true}
      confirmLoading={loadingNewStorage}
      destroyOnClose={true}
      maskClosable={false}
      okText='Add To Internal Storage'
      onOk={handleSubmitNewStorage}
      onCancel={() => {
        onClose();
        resetFields();
        setIsLocationPanelOpen(false);
      }}
      cancelText="Close">
      <Fragment>
        <Form
          {...formItemLayout}
          layout="vertical"
          colon={false}
          hideRequiredMark={true}>
          <Form.Item {...formItemStyle}>
            {getFieldDecorator('identity', {
              rules: [
                { required: true, message: 'Enter ASIN or UPC' },
                { validator: validateIdentity }
              ],
              initialValue: identity
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter ASIN/UPC'
                {...identityProps}
              />
            )}
          </Form.Item>
          <Form.Item {...formItemStyle}>
            {getFieldDecorator('user', {
              rules: [
                { required: true, message: 'Select user' }
              ],
              initialValue: user
            })(
              <Select
                {...{
                  placeholder: "Select user",
                  showSearch: true,
                  optionFilterProp: "children",
                  onChange: (userId) => {
                    onChangeUser(userId);
                    resetFields(['location', 'vendor']);
                  },
                  style: { width: "100%" }
                }}
                {...userProps}>
                {usersList}
              </Select>
            )}
          </Form.Item>
          {
            vendorProps && !vendorProps.hidden
            && (
              <Form.Item {...formItemStyle}>
                {getFieldDecorator('vendor', {
                  rules: [
                    { required: true, message: 'Select Vendor' }
                  ],
                  initialValue: vendor
                })(
                  <Select
                    {...{
                      disabled: !getFieldValue('user'),
                      loading: loadingVendor,
                      showSearch: true,
                      optionFilterProp: "children",
                      placeholder: 'Select vendor'
                    }}
                    {...vendorProps}>
                    {vendorList}
                  </Select>
                )}
              </Form.Item>
            )
          }
          <Form.Item {...formItemStyle}>
            <Group compact>
              {getFieldDecorator('location', {
                rules: [
                  { required: true, message: 'Select storage location' }
                ],
                initialValue: location
              })(
                <Select
                  {...{
                    disabled: !getFieldValue('user'),
                    loading: loadingLocation,
                    showSearch: true,
                    optionFilterProp: "children",
                    addonBefore: "Sellable: ",
                    placeholder: "Select location",
                    style: { width: "calc(100% - 33px)" }
                  }}
                  {...locationProps}>
                  {locationOptions}
                </Select>
              )}
              <Tooltip title='Add Location'>
                <Button
                  disabled={!getFieldValue('user')}
                  icon='plus'
                  onClick={() => setIsLocationPanelOpen(true)}
                />
              </Tooltip>
            </Group>
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ width: '45%' }}>
              <Form.Item {...formItemStyle}>
                <Group compact>
                  <Input
                    disabled
                    style={{
                      width: '95px',
                      color: 'rgba(0, 0, 0, .65)',
                      cursor: 'default'
                    }}
                    value='Sellable: '
                  />
                  {getFieldDecorator('sellable', {
                    rules: [
                      { required: true, message: 'Enter Sellable Quantity' }
                    ],
                    initialValue: sellable
                  })(
                    <InputNumber
                      min={1}
                      style={{ width: 'calc(100% - 95px)' }}
                      {...sellableProps}
                    />
                  )}
                </Group>
              </Form.Item>
            </div>
            <div style={{ width: '45%' }}>
              <Form.Item {...formItemStyle}>
                <Group compact>
                  <Input
                    disabled
                    style={{
                      width: '95px',
                      color: 'rgba(0, 0, 0, .65)',
                      cursor: 'default'
                    }}
                    value='Unsellable: '
                  />
                  {getFieldDecorator('unsellable',{
                    initialValue: unsellable
                  })(
                    <InputNumber
                      min={0}
                      style={{ width: 'calc(100% - 95px)' }}
                      {...unsellableProps}
                    />
                  )}
                </Group>
              </Form.Item>
            </div>
          </div>
        </Form>
        {isLocationPanelOpen
          && (
            <NewLocationForm
              {...rest}
              getParentFields={getFieldValue}
              setParentFields={setFieldsValue}
              setIsLocationPanelOpen={setIsLocationPanelOpen}
            />
          )}
      </Fragment>
    </Modal>
  );
}

export default Form.create({ name: 'internalStorageForm' })(InternalStorageModal);