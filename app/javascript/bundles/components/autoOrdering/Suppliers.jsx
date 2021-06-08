import React, { Component } from 'react';
import { Card, Form, Row, Col, Input, Button, Switch, Select } from 'antd';

const { Option } = Select;

class WalmartCreds extends Component {
    state = {
        updating: false
    }

    componentDidMount() {
        const { setFieldsValue } = this.props.form;
        const { getSuppliers } = this.props;

        getSuppliers().then(() => {
            const { supplier } = this.props.suppliers;

            if (supplier) {
                setFieldsValue({
                    ...supplier
                });
            }
        });
    };

    handleSubmitForWalmartCredentials = () => {
        const { form, suppliers, addSupplier, updateSupplier, getSuppliers } = this.props;

        form.validateFieldsAndScroll((err, values) => {
            if (!err) {
                if (suppliers.supplier) {
                    updateSupplier({ ...values, id: suppliers.supplier.id }).then(() => {
                        getSuppliers();
                        this.setState({ updating: false });
                    });
                } else {
                    addSupplier(values);
                }
            }
        });
    }

    render() {
        const { supplier } = this.props.suppliers;
        const { updating } = this.state;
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
                                    })(<Input disabled={!updating} placeholder="Please enter Consumer Key" />)}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Secret Key: ">
                                    {getFieldDecorator('secretKey', {
                                        rules: [{ required: true, message: 'Please enter Secret Key' }]
                                    }
                                    )(
                                        <Input disabled={!updating} placeholder="Please enter Secret Key " />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={24}>
                            <Col span={20} style={{ textAlign: 'right' }} >
                                Enable Editing : <Switch
                                    style={{ marginRight: '10px' }}
                                    checked = {updating}
                                    onChange = {() => this.setState({ updating: !updating })}
                                />
                                <Button disabled={!updating} icon="save" size='large' htmlType="submit" onClick={this.handleSubmitForWalmartCredentials} >
                                    {supplier ? 'Update' : 'Save'}
                                </Button>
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
    state = {
        updating: false
    }

    componentDidMount() {
        const { setFieldsValue } = this.props.form;
        const { getSupplierSetting, getSuppliers } = this.props;

        getSuppliers().then(() => {
            const { supplier } = this.props.suppliers;

            if (supplier) {
                setFieldsValue({
                    ...supplier
                });
            }
        });

        getSupplierSetting().then(() => {
            const { setting } = this.props.suppliers;

            if (setting) {
                setFieldsValue({
                    ...setting
                });
            }
        });
    }

    handleSubmit = () => {
        const { form, suppliers, addSupplierSetting, updateSupplierSetting, getSupplierSetting } = this.props;

        form.validateFieldsAndScroll((err, values) => {
            if (!err) {
                if (suppliers.setting) {
                    updateSupplierSetting({ ...values, id: suppliers.setting.id }).then(() => {
                        getSupplierSetting();
                        this.setState({ updating: false });
                    });
                } else {
                    addSupplierSetting({ ...values, supplierId: suppliers.supplier.id}).then(() => {
                        getSupplierSetting();
                        this.setState({ updating: false });
                    });
                }
            }
        });
    }

    render() {
        const { updating } = this.state;
        const { getFieldDecorator } = this.props.form;
        const dumpProps = { ...this.props };
        delete dumpProps.form;

        return (
            <div id='strange' style={{ height: '100%', backgroundColor: '#fff', width: '103%', marginLeft: '-20px' }}>
                {/* <WalmartCredsForm {...dumpProps} /> */}
                {/* <hr /> */}
                <Card size='small' >
                    <Form layout="vertical" style={{ height: 'calc(100% - 90px)', overflowY: 'auto' }}>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Delivery Days: ">
                                    {getFieldDecorator('shipingDays')(
                                        <Input disabled={!updating} placeholder="Please enter Delivery Days" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Handling Time: ">
                                    {getFieldDecorator('handlingTime')(
                                        <Input disabled={!updating} placeholder="Please enter Handling Time" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Default Stock: ">
                                    {getFieldDecorator('defaultStock')(
                                        <Input disabled={!updating} placeholder="Please enter Default Stock" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Profit Percentage: ">
                                    {getFieldDecorator('lossThreshold')(
                                        <Input disabled={!updating} placeholder="Please enter Loss Threshold" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Minimum Seller Review: ">
                                    {getFieldDecorator('sellerReviews')(
                                        <Input disabled={!updating} placeholder="Please enter Minimum Seller Review" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Minimum Seller Feedback Count: ">
                                    {getFieldDecorator('feedbackCount')(
                                        <Input disabled={!updating} placeholder="Please enter Minimum Feedback Count" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={24}>
                            <Col span={4} />
                            <Col span={7}>
                                <Form.Item label="Auto Ordering Strategy: ">
                                    {getFieldDecorator('autoOrderingStrategy', { initialValue: 'FBM' })(
                                        <Select disabled={!updating}>
                                            <Option value='FBM'> FBM</Option>
                                            <Option value='FBA'> FBA</Option>
                                            <Option value='FBA + FBM Prorities FBA'> FBA + FBM Prorities FBA</Option>
                                            <Option value='FBA + FBM Prorities FBM'> FBA + FBM Prorities FBM</Option>
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={2} />
                            <Col span={7}>
                                <Form.Item label="Refreshers: ">
                                    {getFieldDecorator('refreshers', { initialValue: 'FBM' })(
                                        <Select disabled={!updating}>
                                            <Option value='FBM'> FBM</Option>
                                            <Option value='FBA'> FBA</Option>
                                            <Option value='FBA + FBM Choose Cheapest'> FBA + FBM Choose Cheapest</Option>
                                            <Option value='FBA + FBM Prorities FBA'> FBA + FBM Prorities FBA</Option>
                                            <Option value='FBA + FBM Prorities FBM'> FBA + FBM Prorities FBM</Option>
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>

                    </Form>
                    <Row gutter={24}>
                        <Col span={20} style={{ textAlign: 'right' }} >
                            <span> Enable Editing : <Switch
                                style={{ marginRight: '10px' }}
                                checked = {updating}
                                onChange = {() => this.setState({ updating: !updating })}
                            /> </span>
                            <Button disabled={!updating} icon="save" size='large' htmlType="submit" onClick={this.handleSubmit} >
                                {this.props.suppliers.setting ? 'Update' : 'Save'}
                            </Button>
                        </Col>
                    </Row>
                </Card>
            </div>
    );
  }
}

const SuppliersDetail = Form.create()(SuppliersDetailForm);

export default SuppliersDetail;
