import React from "react";
import { Row, Col, Input, Table, Button, Modal, Form, Divider } from 'antd';

class NewBrandsModal extends React.Component {
  state = {
    visible: true,
    isNewBrandsModalVisible: false
  }

  componentDidMount() {
  }

  componentDidUpdate(prevProps) {

  }

  handleAdd = (e) => {
    e.preventDefault();
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      const { addSingleBrands, brandsList } = this.props;
      if (!err) {
        const { brandName } = values;
        const data = {
          id: brandsList.length + 1,
          brandName
        };
        form.resetFields();
        addSingleBrands(data);
      }
    });
  }
  columns = [
    {
      title: 'Key',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Name',
      dataIndex: 'brandName',
      key: 'brandName',
    },
    // {
    //   title: 'Action',
    //   dataIndex: '',
    //   key: 'x',
    //   render: (item) =>
    //   <>
    //     <button onClick={() => this.props.removeSingleBrands(item.id)}>Remove</button>
    //   </>,
    // },
  ];

  renderTable = () => {
    const { brandsList } = this.props;
    return (
      <>
        <Table dataSource={brandsList} columns={this.columns} pagination={false} style={{ maxHeight: "300px", overflow: "scroll"}}/>
        <br />
        <Button icon="save" size='large' style={{ left: "68%" }} htmlType="button" onClick={() => this.props.submitBrands()} type="primary">Submit Brands</Button>
      </>
    );
  }

  renderForm = () => {
    const { fetching, form } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{ textAlign: 'center' }}>
        <Form layout='vertical'>
          <Row gutter={24} style={{ display: "flex", alignItems: "center" }}>
            <Col span={16}>
              <Form.Item label="Brand Name">
                {getFieldDecorator('brandName', {
                    rules: [
                    {
                      required: true,
                      type: 'string',
                      message: 'Invalid Name'
                    },
                  ],
                })(
                  <Input style={{width: "100%"}} />
                  )}
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item style={{marginBottom: "unset"}}>
                <Button icon="save" size='large' htmlType="button" loading={fetching} onClick={this.handleAdd} type="primary">Add Brand</Button>
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </div>
    );
  }

  cancelAdd = () => {
    const { closeNewBrandsModal } = this.props;
    closeNewBrandsModal();
  }

  renderModal = () => {
    const { isNewBrandsModalVisible } = this.props;
    return (
      <div>
        <Modal
          title="Add Brands"
          visible={isNewBrandsModalVisible}
          style={{ width: '55%' }}
          bodyStyle={{ backgroundColor: "rgb(240, 242, 245)" }}
          width="55%"
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.cancelAdd}
        >
          {this.renderForm()}
          <Divider />
          {this.renderTable()}
        </Modal>
      </div>
    );
  }

  render() {
    return (
      <div>
        {this.renderModal()}
      </div>
    );
  }
}

const BrandsModal = Form.create({ name: 'new_brands_form' })(NewBrandsModal);
export default BrandsModal;
