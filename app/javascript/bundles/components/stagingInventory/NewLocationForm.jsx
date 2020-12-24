import React from 'react';
import { Input, Form, Button, Divider } from 'antd';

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
        { ...formItemLayout }
        layout="vertical"
        colon={ false }
        hideRequiredMark={ true }>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ width: '45%' }}>
            <Form.Item { ...formItemStyle }>
              {getFieldDecorator('row', {
                rules: [
                  { required: true, message: 'Enter row number' }
                ]
              })(
                <Input addonBefore='Row No.' />
              )}
            </Form.Item>
          </div>
          <div style={{ width: '45%' }}>
            <Form.Item { ...formItemStyle }>
              {getFieldDecorator('pallet', {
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
            onClick={ handleNewLocation }
            loading={ loadingNewLocation }
            type='primary'>
            Add Location
            </Button>
        </div>
      </Form>
    </div>
  );
}

export default Form.create({ name: 'internalStorageForm' })(NewLocation);