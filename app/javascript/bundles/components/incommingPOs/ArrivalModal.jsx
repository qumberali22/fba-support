import React, { Component, Fragment } from 'react';
import { Modal, Form, Input, Tooltip, Button, Divider } from 'antd';
import SuperSelect from '../customComponents/SuperSelect';

const { Group } = Input;
const formItemLayout = {
  labelCol: {
    sm: { span: 24 }
  },
  wrapperCol: {
    sm: { span: 24 }
  }
};

class ArrivalModal extends Component {

  state = {
    addShipFromFields: false,
    user_id: ''
  }

  selectUserHandler = (userId) => {
    console.log('this is the userId: ', userId);
    this.setState({ user_id: userId })
  }

  addToArrives = () => {
    const { form, modalData, addPOSIndecies, getAddresses, close } = this.props
    const { user_name, user_email, user_id, pending_po_index_id } = modalData || {};
    form.validateFieldsAndScroll((err, values) => {
      console.log('this is the error: ', err);
      if (err) return;
      const { trackingNumber } = values;
      if (user_id) {
        addPOSIndecies(pending_po_index_id, user_id, trackingNumber).then(() => {
          getAddresses();
          close();
        });
      } else {
        addPOSIndecies(pending_po_index_id, this.state.user_id, trackingNumber).then(() => {
          getAddresses();
          close();
        });
      }
      this.setState({user_id: ''})

    })
  }

  render() {
    const { addShipFromFields } = this.state;
    const { form, visible, close, users, modalData } = this.props;
    const { getFieldDecorator } = form;

    console.log('this is the modalData: ', modalData);
    const { user_name, user_email, tracking_number, user_id } = modalData
    console.log(user_name)

    const usersList = users && users.map(({ id, full_name, email }) => {
      full_name = ((full_name === '' || full_name === ' ') ? null : full_name);
      let label = email;
      if (full_name) label = `${full_name}${email}`;
      return (
        <Option key={id} value={id} label={label}>
          <div>{full_name}</div>
          <div style={{ fontSize: "13px" }}>{email}</div>
        </Option>
      );
    });

    return (
      <Modal
        title="Add Arrival Details"
        destroyOnClose={true}
        visible={visible}
        onOk={() => this.addToArrives()}
        onCancel={close}
        closable={false}
        okText="Add To Arrived In"
      >
        <div style={{ marginTop: '3rem' }}>
          <Form
            {...formItemLayout}
            layout="vertical"
            colon="false"
          >

            <Form.Item>
              {getFieldDecorator('trackingNumber', {
                rules: [
                  { required: true, message: 'Enter the Tracking Number' }
                ],
              })(
                <Input
                  addonBefore="Tracking Number"
                  style={{ width: '100%' }}
                  placeholder="Enter Comma Separated Tracking Numbers"
                />
              )}
            </Form.Item>

            {/* <Form.Item >
              <Group compact>
                {getFieldDecorator('shipFrom', {
                  rules: [
                    { required: true, message: 'Enter the Ship From Address' }
                  ]
                })(
                  <Input
                    addonBefore="Ship From"
                    style={{ width: '93%' }}
                  />
                )}
                <Tooltip title="Add Ship From Address">
                  <Button
                    icon="plus"
                    onClick={() => this.setState({ addShipFromFields: true })}
                    style={{ marginTop: '-1px' }}
                  />
                </Tooltip>

              </Group>
            </Form.Item> */}

            <Form.Item>
              {getFieldDecorator('user', {
                rules: [
                  { required: false }
                ],
                // inititalValue: user_id ? `${user_id}` : null
              })(
                <div style={{ width: '100%' }}>
                  {
                    // user_name == undefined || user_name !== "" ?
                    //   <Input
                    //     disabled={user_id}
                    //     addonBefore="User"
                    //     style={{ width: '100%' }}
                    //     defaultValue={`${user_name}(${user_email})`}
                    //   />
                    //   :
                    <SuperSelect
                      disabled={user_name}
                      defaultValue={user_name ? `${user_name}(${user_email})` : null}
                      key="super select"
                      showSearch
                      optionFilterProp='children'
                      maxTagCount={1}
                      maxTagTextLength={6}
                      allowClear
                      optionFilterProp='children'
                      style={{ width: '100%', marginRight: 3 }}
                      placeholder="Select a Users"
                      onChange={this.selectUserHandler}
                      notFoundContent={
                        <div style={{ textAlign: 'center' }}>
                          Not Found
                      </div>
                      }
                    >
                      {usersList}
                    </SuperSelect>
                  }
                </div>
              )}
            </Form.Item>
            {
              addShipFromFields ?
                <Fragment>
                  <Divider />
                  <div className="ant-modal-title" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                    Add Ship From
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ width: '48%' }}>
                      <Form.Item>
                        {
                          getFieldDecorator('shipFromStart', {
                            rules: [
                              { required: false }
                            ]
                          })(
                            <Input
                              addonBefore="Ship From"
                            />
                          )
                        }
                      </Form.Item>
                    </div>
                    <div style={{ width: '48%' }}>
                      <Form.Item>
                        {
                          getFieldDecorator('shipFromStart', {
                            rules: [
                              { required: false }
                            ]
                          })(
                            <Input
                              addonBefore="Ship From"
                            />
                          )
                        }
                      </Form.Item>
                    </div>
                  </div>
                </Fragment> : null
            }
          </Form>
        </div>


      </Modal>

    )
  }
}

export default Form.create({ name: 'arrival-modal' })(ArrivalModal);