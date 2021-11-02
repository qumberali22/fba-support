import React from "react";
import { Spin, Row, Col, PageHeader, Pagination, Icon, Input, InputNumber, Table, Tag, Button, Modal, Form, Select, Tooltip, Divider } from 'antd';

const { Option } = Select;

class VerifyModal extends React.Component {
  renderVerifyForm = () => {
    const { fetching, form, infoData } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{ textAlign: 'center' }}>
        <Spin spinning={fetching}>
          {infoData?.supplier_name && infoData?.item_identifier ?
          <>
            <p style={{marginBottom: 0, fontSize: 20, textAlign: "left"}}>We have identified following product</p>
            <p style={{textAlign: "left"}}>
              <b>Note:</b> kindly verify the if the items are same
            </p>
            <Form layout='vertical'>
              <Row gutter={24}>
                <Col span={12} style={{display: "flex", alignItems: "flex-start", justifyContent: "flex-start"}}>
                  <Form.Item label="Source">
                    {infoData?.supplier_name}
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={24}>
                <div>
                  <a className="verify-link-button" href={`https://www.walmart.com/product/${infoData?.walmart_id}`} target="_blank">Check on Walmart</a>
                  <a className="verify-link-button" href={`${infoData?.supplier_link}`} target="_blank">{infoData?.supplier_name} Link</a>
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
          style={{ width: '40%' }}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="40%"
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
