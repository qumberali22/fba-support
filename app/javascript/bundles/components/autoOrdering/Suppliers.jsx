import React, { Component } from 'react';
import { Card, Form, Row, Col, Input, Button, Switch, Select } from 'antd';

const { Option } = Select;

class WalmartCreds extends Component {
    componentDidMount() { };

    handleSubmitForWalmartCredentials = () => {
        const { form } = this.props;

        form.validateFieldsAndScroll((err, values) => {
            if (!err) {
                console.log({ WalmartCreds: values });
            }
        });
    }

    render() {
        const { getFieldDecorator } = this.props.form;
        return (
            <div style={{ backgroundColor: '#fff' }}>
                <Card>
                    <Form layout="vertical" style={{ height: 'calc(100% - 90px)', overflowY: 'auto' }}>
                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Consumer Key: ">
                                    {getFieldDecorator('consumerKey', {
                                        rules: [{ required: true, message: 'Please enter Consumer Key' }],
                                    })(<Input placeholder="Please enter Consumer Key" />)}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Secret Key: ">
                                    {getFieldDecorator('secretKey', {
                                        rules: [{ required: true, message: 'Please enter Secret Key' }]
                                    }
                                    )(
                                        <Input placeholder="Please enter Secret Key " />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={24}>
                            <Col span={20} style={{ textAlign: 'right' }} >
                                <Button icon="save" size='large' htmlType="submit" onClick={this.handleSubmitForWalmartCredentials} >Save</Button>
                            </Col>
                        </Row>
                    </Form>
                </Card>
            </div>
        );
    }
};

const WalmartCredsForm = Form.create()(WalmartCreds);

class SuppliersDetailForm extends Component {
    componentDidMount() {
        // const {  } = this.props || {};
    }

    handleSubmit = () => {
        const { form } = this.props;

        form.validateFieldsAndScroll((err, values) => {
            if (!err) {
                console.log({ WalmartCreds: values });
            }
        });
    }

    render() {
        // const { fetching } = this.props || {};
        const { getFieldDecorator } = this.props.form;

        return (
            <div id='strange' style={{ height: '100%', backgroundColor: '#fff', width: '103%', marginLeft: '-20px' }}>
                <WalmartCredsForm />
                <hr />
                <Card size='small' >
                    <Form layout="vertical" style={{ height: 'calc(100% - 90px)', overflowY: 'auto' }}>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Delivery Days: ">
                                    {getFieldDecorator('deliveryDays')(
                                        <Input placeholder="Please enter Delivery Days" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Handling Time: ">
                                    {getFieldDecorator('handlingTime')(
                                        <Input placeholder="Please enter Handling Time" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Default Stock: ">
                                    {getFieldDecorator('defaultStock')(
                                        <Input placeholder="Please enter Default Stock" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Loss Threshold: ">
                                    {getFieldDecorator('lossThreshold')(
                                        <Input placeholder="Please enter Loss Threshold" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Minimum Seller Review: ">
                                    {getFieldDecorator('minimumReview')(
                                        <Input placeholder="Please enter Minimum Seller Review" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Minimum Seller Feedback Count: ">
                                    {getFieldDecorator('minimumReview')(
                                        <Input placeholder="Please enter Minimum Feedback Count" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Auto Ordering Strategy: ">
                                    {getFieldDecorator('autoOrderingStrategy', { initialValue: '1' })(
                                        <Select>
                                            <Option value='1'> FBM</Option>
                                            <Option value='2'> FBA</Option>
                                            <Option value='3'> FBA + FBM Prorities FBA</Option>
                                            <Option value='4'> FBA + FBM Prorities FBM</Option>
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Refreshers: ">
                                    {getFieldDecorator('autoOrderingStrategy', { initialValue: '1' })(
                                        <Select>
                                            <Option value='1'> FBM</Option>
                                            <Option value='2'> FBA</Option>
                                            <Option value='3'> FBA + FBM Choose Cheapest</Option>
                                            <Option value='3'> FBA + FBM Prorities FBA</Option>
                                            <Option value='4'> FBA + FBM Prorities FBM</Option>
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                    </Form>
                    <Row gutter={24}>
                        <Col span={20} style={{ textAlign: 'right' }} >
                            <Button icon="save" size='large' htmlType="submit" onClick={this.handleSubmit} >Save</Button>
                        </Col>
                    </Row>
                </Card>
            </div>
    );
  }
}

const SuppliersDetail = Form.create()(SuppliersDetailForm);

export default SuppliersDetail;
