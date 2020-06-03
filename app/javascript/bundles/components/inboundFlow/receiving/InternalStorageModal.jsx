import React, { Fragment, useState } from 'react';
import { Modal, Select, InputNumber, Input, Form, Button, Divider, Tooltip } from 'antd';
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

const NewLocation = ({ form }) => {
  const { getFieldDecorator, getFieldValue } = form;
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
              {getFieldDecorator('row')(
                <Input
                  addonBefore='Row No.'
                />
              )}
            </Form.Item>
          </div>
          <div style={{ width: '45%' }}>
            <Form.Item {...formItemStyle}>
              {getFieldDecorator('pallet')(
                <Input
                  addonBefore='Pallet No.'
                />
              )}
            </Form.Item>
          </div>
        </div>
        <div>
          <Button
            disabled={!getFieldValue('row') || !getFieldValue('pallet')}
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
  isInternalStorageModalOpen = true,
  onClose,
  item_value,
  users = [],
  vendors = [],
  locations = [],
  fetching,
  form,
  onChangeUser,
  onChangeVendor,
  onChangeLocation,
  loadingVendor = false,
  loadingLocation = false
}) => {
  /////////////////////////// REACT HOOKS ///////////////////////////
  const [isLocationPanelOpen, setIsLocationPanelOpen] = useState(false);

  const { getFieldDecorator, validateFieldsAndScroll, getFieldValue } = form;
  const locationOptions = locations.map(({ id, pallet, row }) => <Option key={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>);
  const usersList = users.map(({ id, full_name }) => <Option key={id} value={id}>{full_name}</Option>);


  return (
    <Modal
      title="Add Product to Internal Storage"
      visible={isInternalStorageModalOpen}
      closable={true}
      destroyOnClose={true}
      maskClosable={false}
      okText={fetching ? 'Creating' : 'Create'}
      onOk={() => validateFieldsAndScroll()}
      onCancel={onClose}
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
                { required: true, message: 'Enter ASIN or UPC' }
              ]
            })(
              <Input
                style={{ width: '100%' }}
                placeholder='Enter ASIN/UPC'
              />
            )}
          </Form.Item>
          <Form.Item {...formItemStyle}>
            {getFieldDecorator('user', {
              rules: [
                { required: true, message: 'Select user' }
              ]
            })(
              <Select
                placeholder="Select user"
                onChange={onChangeUser}
                style={{ width: "100%" }}>
                {usersList}
              </Select>
            )}
          </Form.Item>
          <Form.Item {...formItemStyle}>
            {getFieldDecorator('vendor', {
              rules: [
                { required: true, message: 'Select Vendor' }
              ]
            })(
              <Select
                loading={loadingVendor}
                disabled={!getFieldValue('user')}
                placeholder="Select vendor">
                {/* {this.state.vendorsList} */}
              </Select>
            )}
          </Form.Item>
          <Form.Item {...formItemStyle}>
            <Group compact>
              {getFieldDecorator('location', {
                rules: [
                  { required: true, message: 'Select storage location' }
                ]
              })(
                <Select
                  disabled={!getFieldValue('user')}
                  loading={loadingLocation}
                  showSearch
                  optionFilterProp="children"
                  addonBefore="Sellable: "
                  placeholder="Select location"
                  style={{ width: "calc(100% - 33px)" }}>
                  {/* {this.state.locationOptions} */}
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
                    ]
                  })(
                    <InputNumber
                      style={{ width: 'calc(100% - 95px)' }}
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
                    rules: [
                      { required: true, message: 'Enter Unsellable Quantity' }
                    ]
                  })(
                    <InputNumber
                      style={{ width: 'calc(100% - 95px)' }}
                      addonBefore="Unsellable: "
                    />
                  )}
                </Group>
              </Form.Item>
            </div>
          </div>
        </Form>
        {isLocationPanelOpen && <NewLocationForm />}
      </Fragment>
    </Modal>
  );
}

export default Form.create({ name: 'internalStorageForm' })(InternalStorageModal);