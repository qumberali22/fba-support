import React from "react";
import { round } from "lodash";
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
  Tooltip
} from "antd";

import { AgGridReact } from "ag-grid-react";

const columnDefinitions = [
    {
        headerName: "Name",
        field: "name",
        width: 150,
        filter: false
    },
    {
        headerName: "Default",
        field: "is_default",
        width: 100,
        filter: false
    },
    {
      headerName: "Address Line 1",
      field: "seller_sku.user.full_name",
      width: 150,
      filter: false
    },
    {
      headerName: "Address Line 2",
      field: "request_date",
      width: 150,
      filter: false,
      cellRenderer: ({ value }) => (value ? moment(value).format("LL") : "N/A")
    },
    {
      headerName: "City",
      field: "city",
      width: 100,
      filter: false
    },
    {
      headerName: "State",
      field: "seller_sku.sku",
      width: 170,
      filter: false
    },
    {
      headerName: "Country",
      field: "seller_sku.sku",
      width: 170,
      filter: false
    },
    {
        headerName: 'Actions',
        width: 130,
        sortable: false,
        pinned: 'right',
        cellRendererFramework: (params) => {
            return (
            <div>
                <Tooltip title='Edit Address'>
                    <Button
                        style={{width:35}}
                        size='small'
                        // onClick={() => this.showApproveConfirm(id,node)}
                        >
                        <Icon type='edit'/>
                    </Button>
                </Tooltip>
                <Tooltip title='Delete Address'>
                    <Button
                        style={{width:35}}
                        size='small'
                        // onClick={() => this.showApproveConfirm(id,node)}
                        >
                        <Icon type='delete'/>
                    </Button>
                </Tooltip>
                <Tooltip title='Mark Default Address'>
                    <Button
                        style={{width:35}}
                        size='small'
                        // onClick={() => this.showApproveConfirm(id,node)}
                        >
                        <Icon type='check'/>
                    </Button>
                </Tooltip>
            </div>
            )
        }
    }
];

const items = [
    {
        name: 'Hye',
        city: 'Lahore',
        is_default: true
    },
    {
        name: 'Hye-1',
        city: 'FSD',
        is_default: false
    }
  ];

const { Panel } = Collapse;
class UpdateVendorForm extends React.Component {

  state = {
    visible: true
  }

  componentDidMount() {
    const { getVendors } = this.props;
    // getVendors();
  }

  onClose = () => {
    this.setState({
      visible: false,
    });
  };

  render() {
    const { getFieldDecorator } = this.props.form;

    const customPanelStyle = {
        background: '#f7f7f7',
        borderRadius: 4,
        marginBottom: 24,
        border: 0,
        overflow: 'hidden',
    };

    const vendorCategories = [
        { key: 1, value: 'Default' },
        { key: 2, value: 'Baby' },
        { key: 3, value: 'Beauty' },
        { key: 4, value: 'Clothing' },
        { key: 5, value: 'Food' },
        { key: 6, value: 'Removal' }
    ];

    return (
      <div  style={{height: '100%'}}>
        <Form layout="vertical" style={{height: 'calc(100% - 90px)', overflowY: 'auto'}}>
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
                            <Select
                                key='6'
                                style={{ width: '200px', marginRight: 10 }}
                                placeholder='Select Vendor Category'
                                value={undefined}
                                onChange={this.handleAttachToAffiliate}>
                                    {
                                    vendorCategories.map(({ key, value }) => {
                                        return (<Option key={key} value={key}>{value}</Option>)
                                    })
                                    }
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item label="Accout #: ">
                            <Input placeholder="Please enter Account #" />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item label="Lead Time: ">
                            <Input placeholder="Please enter Lead Time" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item label="Phone #: ">
                            <Input placeholder="Please enter Phone #" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item label="Email: ">
                            <Input placeholder="Please enter email" />
                        </Form.Item>
                    </Col>
                </Row>
            </Card>
            <Card style={{ marginTop: '10px'}} size='small' title="Address">
                <div className='ag-theme-balham' style={{ height: '200px', padding: '10px' }}>
                    <AgGridReact
                        reactNext={true}
                        onGridReady={this.gridReady}
                        rowSelection="multiple"
                        deltaRowDataMode={false}
                        animateRows={true}
                        columnDefs={columnDefinitions}
                        rowData={items}
                        rowHeight={30}
                        getRowNodeId={({ _id }) => _id}
                        pagination={false}
                        suppressRowClickSelection={true}
                        suppressPaginationPanel={true}
                        />
                </div>
            </Card>
            <Card style={{ marginTop: '10px'}} size='small' title="Website" >
                <Row gutter={16}>
                    <Col span={6}>
                        <Form.Item label="Website #: ">
                            <Input placeholder="Please enter Phone #" />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item label="Login: ">
                            <Input placeholder="Please enter email" />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item label="Password: ">
                            <Input placeholder="Please enter email" />
                        </Form.Item>
                    </Col>
                </Row>
            </Card>
            <Card style={{ marginTop: '10px'}} size='small' title="Reference">
                <Row gutter={16}>
                    <Col span={8}>
                        <Form.Item label="Name: ">
                            <Input placeholder="Please enter Phone #" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item label="Title: ">
                            <Input placeholder="Please enter email" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item label="Phone: ">
                            <Input placeholder="Please enter email" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item label="Email: ">
                            <Input placeholder="Please enter email" />
                        </Form.Item>
                    </Col>
                    <Col span={8}>
                        <Form.Item label="Fax: ">
                            <Input placeholder="Please enter email" />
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
                textAlign: 'right',
            }}
          >
            <Button onClick={this.onClose} style={{ marginRight: 8 }}>
              Cancel
            </Button>
            <Button onClick={this.onClose} type="primary">
              Submit
            </Button>
          </div>
      </div>
    );
  }
}

const UpdateVendor = Form.create()(UpdateVendorForm);

export default UpdateVendor;
