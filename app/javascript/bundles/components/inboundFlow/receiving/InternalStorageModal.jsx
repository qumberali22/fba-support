import React from 'react';
import { Modal, Select, InputNumber, Input, Form } from 'antd';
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

const InternalStorageModal = ({
  isInternalStorageModalOpen = true,
  onClose,
  sellable_quantity,
  unsellable_quantity,
  userId,
  vendorId,
  locationId,
  item_value,
  users,
  userLocations,
  fetching,
  form
}) => {
  const { getFieldDecorator } = form;
  let locationOptions = [];
  if (userLocations && userLocations.length) {
    locationOptions = userLocations.map(({ id, pallet, row }) => {
      return <Option key={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>;
    });
  }

  let usersList = [];
  if (users && users.length) {
    usersList = users.map(({ id, full_name }) => {
      full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
      let user_name;
      if (full_name) {
        user_name = full_name.trim();
      } else {
        user_name = 'N/A';
      }
      return (
        <Option key={id} value={id}>
          <div>{user_name}</div>
        </Option>
      );
    });
  }

  
  return (
    <Modal
      title="Add Product to internal Storage"
      visible={isInternalStorageModalOpen}
      closable={true}
      destroyOnClose={true}
      maskClosable={false}
      okText={fetching ? 'Creating' : 'Create'}
      onCancel={onClose}
      cancelText="Close">
      <Form
        {...formItemLayout}
        layout="vertical"
        colon={false}
        hideRequiredMark={true}>
        <Form.Item {...formItemStyle}>
          {getFieldDecorator('expiry')(
            <Input
              style={{ width: '100%' }}
              placeholder='Enter ASIN/UPC'
            />
          )}
        </Form.Item>
        <Form.Item {...formItemStyle}>
          {getFieldDecorator('expiry')(
            <Select
              placeholder="Select user"
              style={{ width: "100%" }}>
              {usersList}
            </Select>
          )}
        </Form.Item>
        <Form.Item {...formItemStyle}>
          {getFieldDecorator('expiry')(
            <Select
              placeholder="Select vendor">
              {/* {this.state.vendorsList} */}
            </Select>
          )}
        </Form.Item>
        <Form.Item {...formItemStyle}>
          {getFieldDecorator('expiry')(
            <Select
              showSearch
              optionFilterProp="children"
              disabled={!userId}
              addonBefore="Sellable: "
              placeholder="Select location"
              style={{ width: "100%" }}>
              {/* {this.state.locationOptions} */}
            </Select>
          )}
        </Form.Item>
        <div style={{ display: 'flex' }}>
          <div style={{ width: '50%' }}>
            <Form.Item {...formItemStyle}>
              <Group compact>
                <Input
                  disabled
                  style={{
                    width: '95px',
                    color: '#000',
                    cursor: 'default'
                  }}
                  value='Sellable: '
                />
                {getFieldDecorator('expiry')(
                  <InputNumber
                    style={{ width: 'calc(100% - 95px)' }}
                    // value={unsellable_quantity}
                    // onChange={({ target }) => this.setState({ unsellable_quantity: target.value.trim() })}
                  />
                )}
              </Group>
            </Form.Item>
          </div>
          <div style={{ width: '50%' }}>
            <Form.Item {...formItemStyle}>
              <Group compact>
                <Input
                  disabled
                  style={{
                    width: '95px',
                    color: '#000',
                    cursor: 'default'
                  }}
                  value='Unsellable: '
                />
                {getFieldDecorator('expiry')(
                  <InputNumber
                    style={{ width: 'calc(100% - 95px)' }}
                    addonBefore="Unsellable: "
                    // value={unsellable_quantity}
                    // onChange={({ target }) => this.setState({ unsellable_quantity: target.value.trim() })}
                  />
                )}
              </Group>
            </Form.Item>
          </div>
        </div>
      </Form>
    </Modal>
  );
}

export default Form.create({ name: 'internalStorageForm' })(InternalStorageModal);