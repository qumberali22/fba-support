import React from "react";
import { round, findIndex } from "lodash";
import moment from "moment";
import {
    Select,
    Card,
    Divider,
    Spin,
    Form,
    Pagination,
    PageHeader,
    Input,
    Row,
    Col,
    Button,
    Drawer,
    Collapse,
    Icon,
    Tooltip,
    notification,
    InputNumber
} from "antd";

const { Option } = Select;

import { AgGridReact } from "ag-grid-react";
import { createVendor } from "../../actions/vendors";
import AddressForm from './AddressForm';

const { Panel } = Collapse;
class UpdateVendorForm extends React.Component {
    state = {
        visible: true,
        formFilled: false,
        addressList: [],
        selectedAddress: null,
        isAddressModalVisible: false
    }

    componentDidMount() {
        const { getVendorCategories, selectedVendor } = this.props;
        const { formFilled } = this.state;

        getVendorCategories();

        if (selectedVendor && !formFilled) {
            const { setFieldsValue } = this.props.form;

            setFieldsValue({
                ...selectedVendor
            });

            this.setState({ formFilled: true, addressList: (selectedVendor.addresses || []) });
        }
    }

    columnDefinitions = [
        {
            headerName: "Name",
            field: "title",
            width: 150,
            filter: false
        },
        {
            headerName: "Default",
            field: "default_address",
            width: 100,
            filter: false,
            cellRendererFramework: ({ value }) => {
                const type = value ? 'check-circle' : 'close-circle';
                return (
                    <div style={{ textAlign: 'center' }}>
                        <Icon type={type}></Icon>
                    </div>
                );
            }
        },
        {
            headerName: "Address Line 1",
            field: "address_line_1",
            width: 150,
            filter: false
        },
        {
            headerName: "Address Line 2",
            field: "address_line_2",
            width: 150,
            filter: false,
            cellRenderer: (params) => {
                let { value } = params;
                return (value || 'N/A');
            },
        },
        {
            headerName: "City",
            field: "city",
            width: 100,
            filter: false
        },
        {
            headerName: "Postal Code",
            field: "zipcode",
            width: 120,
            filter: false,
            cellRenderer: (params) => {
                let { value } = params;
                return (value || 'N/A');
            },
        },
        {
            headerName: "State",
            field: "state_or_province",
            width: 120,
            filter: false,
            cellRenderer: (params) => {
                let { value } = params;
                return (value || 'N/A');
            },
        },
        {
            headerName: "Country",
            field: "country",
            width: 120,
            filter: false,
            cellRenderer: (params) => {
                let { value } = params;
                return (value || 'N/A');
            },
        },
        {
            headerName: 'Actions',
            width: 130,
            sortable: false,
            pinned: 'right',
            cellRendererFramework: (params) => {
                const { id, title } = params.data;
                return (
                    <div>
                        <Tooltip title='Edit Address'>
                            <Button
                                style={{ width: 35, marginRight: '5px' }}
                                size='small'
                                onClick={() => this.showCreateOrUpdateAddressForm(params.data)}
                            >
                                <Icon type='edit' />
                            </Button>
                        </Tooltip>
                        <Tooltip title='Delete Address'>
                            <Button
                                style={{ width: 35, marginRight: '5px' }}
                                size='small'
                                onClick={() => this.handleAddressDelete(title)}
                            >
                                <Icon type='delete' />
                            </Button>
                        </Tooltip>
                        <Tooltip title='Mark Default Address'>
                            <Button
                                style={{ width: 35 }}
                                size='small'
                                onClick={() => this.handleDefaultAddress(title)}
                            >
                                <Icon type='check' />
                            </Button>
                        </Tooltip>
                    </div>
                )
            }
        }
    ];

    onClose = () => {
        this.props.clearLocalState();
    };

    updateOrCreateVendor = () => {
        const { form, updateVendor, createVendor, selectedVendor, clearLocalState, getVendors } = this.props;

        form.validateFieldsAndScroll((err, values) => {
            if (!err) {
                const { addressList } = this.state;

                if (addressList.length) {
                    values.addresses_attributes = addressList;
                }
                if (!selectedVendor) {
                    createVendor(values).then(() => {
                        clearLocalState();
                        getVendors();
                    });
                } else {
                    const { id } = selectedVendor;
                    updateVendor(id, values).then(() => {
                        clearLocalState();
                        getVendors();
                    });
                }

            }
        })
    };

    closeAddressModal = () => {
        this.setState({
            isAddressModalVisible: false,
            selectedAddress: null
        })
    }

    showCreateOrUpdateAddressForm = (address) => {
        this.setState({
            isAddressModalVisible: true,
            selectedAddress: address
        })
    }

    refreshGrid = (addressList) => {
        addressList = addressList.filter(({ _destroy }) => (!_destroy));
        this.gridApi.setRowData(addressList);
    }

    updateAddress = (title, addressObj) => {
        const { addressList } = this.state;

        const index = findIndex(addressList, { title });
        addressList[index] = {
            ...addressList[index],
            ...addressObj
        }

        this.setState({ addressList });
        this.closeAddressModal();
        this.refreshGrid(addressList);
    }

    addAddress = (addressObj) => {
        const { addressList } = this.state;

        const index = findIndex(addressList, { title: addressObj.title });

        if (index === -1) {
            const dIndex = findIndex(addressList, { default_address: true });
            if (dIndex !== -1) {
                addressList[dIndex].default_address = false;
            }

            addressObj.default_address = true;
            addressList.push(addressObj);
            this.setState({ addressList });
            this.closeAddressModal();
            this.refreshGrid(addressList);
        } else {
            notification.error({
                message: 'Add address',
                description: 'You cannot create multiple address with same title',
                top: 65
            });
        }
    }

    handleAddressDelete = (title) => {
        const { addressList } = this.state;
        const index = findIndex(addressList, { title });
        if (addressList[index].id) {
            addressList[index]._destroy = true;

            if (addressList[index].default_address) {
                let addresses_attributes = addressList.filter(
                    ({ _destroy }) => !_destroy
                );
                const dIndex = findIndex(addresses_attributes, {
                    default_address: false
                });
                if (dIndex !== -1) {
                    addresses_attributes[dIndex].default_address = true;
                }
                addressList[index].default_address = false;
            }
        } else {
            if (addressList[index].default_address) {
                let addresses_attributes = addressList.filter(
                    ({ _destroy }) => !_destroy
                );
                const dIndex = findIndex(addresses_attributes, {
                    default_address: false
                });
                if (dIndex !== -1) {
                    addresses_attributes[dIndex].default_address = true;
                }
                addressList[index].default_address = false;
            }
            addressList.splice(index, 1);
        }

        this.setState({ addressList });
        this.refreshGrid(addressList);
    };

    handleDefaultAddress = (title) => {
        const { addressList } = this.state;

        const index = findIndex(addressList, { title });
        if (addressList[index]) {
            const dIndex = findIndex(addressList, { default_address: true });
            if (dIndex !== -1) {
                addressList[dIndex].default_address = false;
            }

            addressList[index].default_address = true;
        }
        this.setState({ addressList });
        this.refreshGrid(addressList);
    }

    defaultColDef = {
        singleClickEdit: true,
        resizable: true,
        sortable: true
    };

    gridReady = params => {
        this.gridApi = params.api;
        this.columnApi = params.columnApi;
    };

    render() {
        const { getFieldDecorator } = this.props.form;
        let { categories } = this.props;
        const { isAddressModalVisible, selectedAddress, addressList } = this.state;

        return (
            <div style={{ height: '100%' }}>
                <Form layout="vertical" style={{ height: 'calc(100% - 90px)', overflowY: 'auto' }}>
                    <Card size='small' title="General Settings" >
                        <Row gutter={16}>
                            <Col span={6}>
                                <Form.Item label="Name: ">
                                    {getFieldDecorator('name', {
                                        rules: [{ required: true, message: 'Please enter Vendor Name' }],
                                    })(<Input placeholder="Please enter Vendor Name" />)}
                                </Form.Item>
                            </Col>
                            <Col span={6}>
                                <Form.Item label="Category: ">
                                    {getFieldDecorator('vendor_category_id', { initialValue: 1 })(
                                        <Select
                                            key='6'
                                            getPopupContainer={trigger => trigger.parentNode}
                                            style={{ width: '200px', marginRight: 10 }}
                                            placeholder='Select Vendor Category'>
                                            {
                                                categories.map(({ id, name }) => {
                                                    return (<Option key={id} value={id}>{name}</Option>)
                                                })
                                            }
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={6}>
                                <Form.Item label="Account #: ">
                                    {getFieldDecorator('account_number')(
                                        <Input placeholder="Please enter Account #" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={6}>
                                <Form.Item label="Lead Time: ">
                                    {getFieldDecorator('leadtime')(
                                        <InputNumber style={{ width: '100%' }} placeholder="Please enter Lead Time" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="Phone #: ">
                                    {getFieldDecorator('phone', {
                                        rules: [{
                                            type: 'number',
                                            message: 'Invalid Phone Number!',
                                        }]
                                    })(
                                        <InputNumber style={{ width: '100%' }} placeholder="Please enter Phone #" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="Email: ">
                                    {getFieldDecorator('email', {
                                        rules: [{
                                            type: 'email',
                                            message: 'The input is not valid Email!',
                                        }]
                                    })(
                                        <Input placeholder="Please enter email" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="Account Status: ">
                                    {getFieldDecorator('account_status', { initialValue: "Lead Prospect" })(
                                        <Select
                                            key='account_status'
                                            getPopupContainer={trigger => trigger.parentNode}
                                            style={{ width: '200px', marginRight: 10 }}
                                            placeholder='Select account status'>
                                            <Option key="Lead Prospect" value="Lead Prospect">Lead Prospect</Option>
                                            <Option key="Application sent" value="Application sent">Application sent</Option>
                                            <Option key="Account open" value="Account open">Account open</Option>
                                            <Option key="Account Closed" value="Account Closed">Account Closed</Option>
                                            <Option key="Account inactive" value="Account inactive">Account inactive</Option>
                                        </Select>
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>
                    </Card>
                    <Card
                        style={{ marginTop: '10px' }}
                        size='small'
                        title="Address"
                        extra={<Button icon="plus-circle" onClick={() => this.showCreateOrUpdateAddressForm(null)} > Add Address</Button>}
                    >
                        <div id="addressGrid" className='ag-theme-balham' style={{ height: '200px' }}>
                            <AgGridReact
                                reactNext={true}
                                onGridReady={this.gridReady}
                                rowSelection="multiple"
                                deltaRowDataMode={false}
                                animateRows={true}
                                columnDefs={this.columnDefinitions}
                                rowData={this.state.addressList}
                                rowHeight={30}
                                enableCellTextSelection={true}
                                getRowNodeId={({ title }) => title}
                                pagination={false}
                                suppressRowClickSelection={true}
                                suppressPaginationPanel={true}
                                suppressScrollOnNewData={true}
                                defaultColDef={this.defaultColDef}
                            />
                        </div>
                    </Card>
                    <Card style={{ marginTop: '10px' }} size='small' title="Website" >
                        <Row gutter={16}>
                            <Col span={6}>
                                <Form.Item label="Website: ">
                                    {getFieldDecorator('website')(
                                        <Input placeholder="Please enter Website" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={6}>
                                <Form.Item label="Login: ">
                                    {getFieldDecorator('login')(
                                        <Input placeholder="Please enter Login" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={6}>
                                <Form.Item label="Password: ">
                                    {getFieldDecorator('password')(
                                        <Input placeholder="Please enter Password" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>
                    </Card>
                    <Card style={{ marginTop: '10px' }} size='small' title="Reference">
                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item label="Name: ">
                                    {getFieldDecorator('ref_name')(
                                        <Input placeholder="Please enter Reference Name" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="Title: ">
                                    {getFieldDecorator('ref_title')(
                                        <Input placeholder="Please enter Reference Title" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="Phone: ">
                                    {getFieldDecorator('ref_phone', {
                                        rules: [{
                                            type: 'number',
                                            message: 'Invalid Phone Number!',
                                        }]
                                    })(
                                        <InputNumber style={{ width: '100%' }} placeholder="Please enter Reference Phone" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>
                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item label="Email: ">
                                    {getFieldDecorator('ref_email', {
                                        rules: [{
                                            type: 'email',
                                            message: 'The input is not valid Email!',
                                        }]
                                    })(
                                        <Input placeholder="Please enter Reference Email" />
                                    )}
                                </Form.Item>
                            </Col>
                            <Col span={8}>
                                <Form.Item label="Fax: ">
                                    {getFieldDecorator('ref_fax')(
                                        <Input placeholder="Please enter Reference Fax" />
                                    )}
                                </Form.Item>
                            </Col>
                        </Row>
                    </Card>
                </Form>
                <div
                    style={{
                        height: '90px',
                        width: '100%',
                        borderTop: '1px solid #e9e9e9',
                        padding: '10px 16px',
                        background: '#fff',
                        textAlign: 'center',
                    }}
                >
                    <Button onClick={this.onClose} style={{ marginRight: 8 }}>
                        Cancel
            </Button>
                    <Button onClick={this.updateOrCreateVendor} type="primary">
                        Submit
            </Button>
                </div>

                <AddressForm
                    address={selectedAddress}
                    closeAddressModal={this.closeAddressModal}
                    isAddressModalVisible={isAddressModalVisible}
                    updateAddress={this.updateAddress}
                    addAddress={this.addAddress}
                />
            </div>
        );
    }
}

const UpdateVendor = Form.create()(UpdateVendorForm);

export default UpdateVendor;
