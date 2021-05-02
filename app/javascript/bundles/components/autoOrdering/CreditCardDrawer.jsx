import React from "react";
import { round, findIndex } from "lodash";
import moment from "moment";
import {
  Select,
  Card,
  Form,
  Input,
  Row,
  Col,
  Button,
  Collapse,
  Icon,
  Tooltip,
  notification,
  Modal,
  DatePicker
} from "antd";

const { Option } = Select;
const { confirm } = Modal;

import { AgGridReact } from "ag-grid-react";
import AddressForm from './AddressForm';

const { Panel } = Collapse;
class UpdateVendorForm extends React.Component {
  state = {
    visible: true,
    formFilled: false,
    selectedAddress: null,
    isAddressModalVisible: false
  }

  componentDidMount() {
    const { selectedCard, getAddresses } = this.props;
    const { formFilled } = this.state;

    getAddresses();

    if (selectedCard && !formFilled) {
      const { setFieldsValue } = this.props.form;
      const { cardHolderName, addressId } = selectedCard;
      const { cardNo, cardCVC, cardExpiryDate } = JSON.parse(selectedCard.encryptedData);

      setFieldsValue({
        cardHolderName, cardNo, cardCVC, addressId,
        cardExpiryDate: moment(cardExpiryDate)
      });
      this.setState({ formFilled: true });
    }
  }

  columnDefinitions = [
    {
      headerName: "ID",
      field: "id",
      width: 50,
      filter: false
    },
    {
      headerName: "Address Title",
      field: "title",
      width: 130,
      filter: false,
      // cellRendererFramework: ({ value }) => {
      //   const type = value ? 'check-circle' : 'close-circle';
      //   return (
      //     <div style={{ textAlign: 'center' }}>
      //       <Icon type={type}></Icon>
      //     </div>
      //   );
      // }
    },
    {
      headerName: "Address Line 1",
      field: "addressLine1",
      width: 150,
      filter: false
    },
    {
      headerName: "Address Line 2",
      field: "addressLine2",
      width: 150,
      filter: false,
      cellRenderer: (params) => {
        let { value } = params;
        return (value || 'N/A');
      },
    },
    {
      headerName: "State",
      field: "state",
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
      headerName: "Phone No",
      field: "phoneNo",
      width: 100,
      filter: false
    },
    {
      headerName: "Postal Code",
      field: "zipCode",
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
                <Icon type='edit' style={{ marginLeft: '-5px' }} />
              </Button>
            </Tooltip>
            <Tooltip title='Delete Address'>
              <Button
                style={{ width: 35, marginRight: '5px' }}
                size='small'
                onClick={() => this.handleAddressDelete(id)}
              >
                <Icon type='delete' style={{ marginLeft: '-5px' }} />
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

  updateOrCreateCred = () => {
    const { form, updateCreditCard, addCreditCard, selectedCard, clearLocalState, getCreditCards } = this.props;

    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        if (!selectedCard) {
          addCreditCard(values).then(() => {
            clearLocalState();
            getCreditCards();
          });
        } else {
            updateCreditCard({ ...values, id: selectedCard.id }).then(() => {
            clearLocalState();
            getCreditCards();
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

  handleAddressDelete = (id) => {
    const { deleteAddress, getAddresses } = this.props;

    confirm({
      okText: 'Delete',
      cancelText: 'Cancel',
      title: 'Are you sure you want to remove this Address?',
      onOk() {
        deleteAddress(id).then(() => {
          getAddresses();
        });
      },
      onCancel() {},
    });
  };

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: true
  };

  gridReady = params => {
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  };

  formItemLayout = {
    labelCol: {
      xs: { span: 24 },
      sm: { span: 8 },
    },
    wrapperCol: {
      xs: { span: 24 },
      sm: { span: 16 },
    },
  };

  validateCardNo = (rule, value, callback) => {
    if (value.length === 15 || value.length === 16) {
      callback();
    } else {
      callback('Please enter valid Card No');
    }
  }

  validateCVC = (rule, value, callback) => {
    if (value.length === 3 || value.length === 4) {
      callback();
    } else {
      callback('Please enter valid CVC');
    }
  }

  disabledDate = (current) => {
    return current && current < moment().endOf('day');
  }

  render() {
    const { getFieldDecorator } = this.props.form;
    let { creditCard, addAddress, getAddresses, updateAddress, selectedCard } = this.props;
    let { addresses } = creditCard;
    const { isAddressModalVisible, selectedAddress } = this.state;

    return (
      <div style={{ height: '100%' }}>
        <Form layout="vertical" style={{ height: 'calc(100% - 90px)', overflowY: 'auto' }} { ...this.formItemLayout }>
          <Card size='small' >
            <Row gutter={24}>
              <Col span={3} />
              <Col span={18}>
                <Form.Item label="Card Holder Name: ">
                  {getFieldDecorator('cardHolderName', {
                    rules: [{ required: true, message: 'Please enter Card Holder Name' }],
                  })(<Input placeholder="Please enter Card Holder Name" />)}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={3} />
              <Col span={18}>
                <Form.Item label="Card No: ">
                  {getFieldDecorator('cardNo', {
                    rules: [
                      { required: true, message: 'Please enter an Card NO' },
                      { validator: this.validateCardNo }
                    ]
                  })(
                    <Input placeholder="Please enter Card NO " />
                  )}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={3} />
              <Col span={18}>
                <Form.Item label="Card's CVC: ">
                  {getFieldDecorator('cardCVC', {
                    rules: [
                      { required: true, message: 'Please enter an Card CVC NO' },
                      { validator: this.validateCVC }
                    ]
                  })(
                    <Input style={{ width: '100%' }} placeholder="Please enter CVC"  type="password"/>
                  )}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={3} />
              <Col span={18}>
                <Form.Item label="Card's Expiry Date: ">
                  {getFieldDecorator('cardExpiryDate', {
                    rules: [{ required: true, message: 'Please select an card expiry date' }]
                  })(
                    <DatePicker disabledDate={this.disabledDate} style={{ width: '100%' }} />
                  )}
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={3} />
              <Col span={18}>
                <Form.Item label="Assosiate Address: ">
                  {getFieldDecorator('addressId', {
                    rules: [{ required: true, message: 'Please select an address' }]
                  })(
                    <Select>
                      { addresses.map(address => <Option value={address.id}> {address.title}</Option> )}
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
                rowData={addresses}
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
          <Button onClick={this.updateOrCreateCred}>
            { selectedCard ? 'Update' : 'Submit' }
            </Button>
        </div>

        <AddressForm
          address={selectedAddress}
          closeAddressModal={this.closeAddressModal}
          isAddressModalVisible={isAddressModalVisible}
          updateAddress={updateAddress}
          getAddresses={getAddresses}
          addAddress={addAddress}
        />
      </div>
    );
  }
}

const CardForm = Form.create()(UpdateVendorForm);

export default CardForm;
