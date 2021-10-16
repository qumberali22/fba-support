import React from "react";
import { Spin, Row, Col, PageHeader, Pagination, Icon, Input, InputNumber, Table, Tag, Button, Modal, Form, Select, Tooltip, Divider } from 'antd';

const { Option } = Select;

class VerifyModal extends React.Component {
  renderVerifyForm = () => {
    const { fetching, form, infoData, changeSourceType } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{ textAlign: 'center' }}>
        <Spin spinning={fetching}>
          {infoData?.walmart_id && infoData?.asin ?
          <>
            <p style={{marginBottom: 0, fontSize: 20}}>We have identified following product</p>
            <p>
              <b>Note:</b> kindly verify the if the items are same
            </p>
            <Form layout='vertical'>
              <Row gutter={24}>
                <Col span={12}>
                  <Form.Item label="Source">
                    <Select defaultValue="Amazon" onChange={changeSourceType}>
                      <Option value="Amazon">Amazon</Option>
                      <Option value="Homedepot">Homedepot</Option>
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={24}>
                <div>
                  <a className="verify-link-button" href={`https://www.walmart.com/product/${infoData?.walmart_id}`} target="_blank">Check on Walmart</a>
                  <a className="verify-link-button" href={`https://www.amazon.com/gp/product/${infoData?.asin}`} target="_blank">Check on Amazon</a>
                  <a className="verify-link-button" href={`${infoData?.source_link}`} target="_blank">Source Link</a>
                </div>
              </Row>
              <Divider />
              <Row style={{ marginBottom: '-20px'}}>
                <Form.Item>
                  <Button size='large' htmlType="submit" loading={fetching} onClick={this.props.handleVerifyMatch} type="primary">Verify Match</Button>
                </Form.Item>
              </Row>
            </Form>
          </>
          :
          <p style={{marginBottom: 0, fontSize: 20}}>Opps, we didn't find any match with this product</p>
          }
        </Spin>
      </div>
    );
  }

  cancelVAUpdate = () => {
    const { closeVerifyModal } = this.props;
    closeVerifyModal();
  }

  renderModalForVA = () => {
    const { isVerifyMatchVisible } = this.props;
    return (
      <div>
        <Modal
          title="Order Match Info"
          visible={isVerifyMatchVisible}
          style={{ width: '55%' }}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="55%"
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.cancelVAUpdate}
        >
          {this.renderVerifyForm()}
        </Modal>
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderModalForVA()}
      </div>
    );
  }
}

const VAForm = Form.create({ name: 'va_form' })(VerifyModal);
export default VAForm;
