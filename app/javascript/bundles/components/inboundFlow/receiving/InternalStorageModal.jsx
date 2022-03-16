import React, { Fragment, useState, useEffect } from 'react';
import { Modal, Select, InputNumber, Input, Form, Button, Tooltip } from 'antd';

import { ASIN, UPC } from '../../../../utils/regex';
import NewLocationForm from './NewLocation.jsx';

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


const InternalStorageModal = ({
  isVisible,
  onClose,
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
  getUsersForInternalStorage = () => { },
  usersForInternalStorage = [],
  ...rest
}) => {
  /////////////////////////// REACT HOOKS ///////////////////////////
  const [isLocationPanelOpen, setIsLocationPanelOpen] = useState(false);
  useEffect(() => {
    if (isVisible && !usersForInternalStorage.length) {
      getUsersForInternalStorage();
    }
  }, [isVisible])

  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue, resetFields, setFieldsValue } = form;
  const { sellable, unsellable, vendor, user, identity, location } = initialValues;

  const locationOptions = locations.map(({ id, pallet, row }) => <Option key={id} value={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>);
  const usersList = usersForInternalStorage?.map(({ id, full_name }) => <Option key={id} value={id}>{full_name}</Option>);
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
                {...userProps}
                getPopupContainer={trigger => trigger.parentNode}
              >
                {usersList}
                {/* {[]} */}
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
                    {...vendorProps}
                    getPopupContainer={trigger => trigger.parentNode}
                  >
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
                  {...locationProps}
                  getPopupContainer={trigger => trigger.parentNode}
                >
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
                  {getFieldDecorator('unsellable', {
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