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
  Switch
} from "antd";

const { Option } = Select;

const { Panel } = Collapse;
class CredentialsForm extends React.Component {
  state = {
    visible: true,
    formFilled: false,
    addressList: [],
    associatedCardsList: [],
    selectedCred: null,
    isAddressModalVisible: false,
    isPrime: false,
    isAdmin: false
  }

  componentDidMount() {
    const { selectedCred, getAssociatedCreditCards, form: { setFieldsValue } } = this.props;
    const selectedCredDump = { ...selectedCred };
    const { formFilled } = this.state;
    getAssociatedCreditCards().then(({payload: {cards}}) => {
        const data = { selectedCred, selectedCredDump, setFieldsValue, formFilled, cards }
        this.populateSelectedCreditCradState(data)
    });
  }

  populateSelectedCreditCradState = (data) => {
    const { selectedCred, selectedCredDump, setFieldsValue, formFilled, cards } = data
    if(selectedCred && !formFilled && cards?.[0]){
        let selectedCards = selectedCred.creditCards.split(',').map((cid) => parseInt(cid))
        let newAssociatedCardsList = cards.filter(item => selectedCards.includes(item.id))
        let selectedCard = cards.find(item => item.id === parseInt(selectedCred.defaultCreditCard))
        delete selectedCredDump.creditCards;
        this.setState({
            isPrime: selectedCredDump.prime,
            isAdmin: selectedCredDump.admin,
            associatedCardsList: newAssociatedCardsList
        });
        setFieldsValue({
            ...selectedCredDump,
            creditCards: selectedCred.creditCards.split(',').map((cid) => parseInt(cid)),
            defaultCreditCard: selectedCard.id,
            email: selectedCredDump.userEmail.email
        });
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
                        style={{ width:35, marginRight: '5px' }}
                        size='small'
                        onClick={() => this.showCreateOrUpdateAddressForm(params.data)}
                        >
                        <Icon type='edit'/>
                    </Button>
                </Tooltip>
                <Tooltip title='Delete Address'>
                    <Button
                        style={{ width:35, marginRight: '5px' }}
                        size='small'
                        onClick={() => this.handleAddressDelete(title)}
                        >
                        <Icon type='delete'/>
                    </Button>
                </Tooltip>
                <Tooltip title='Mark Default Address'>
                    <Button
                        style={{width:35}}
                        size='small'
                        onClick={() => this.handleDefaultAddress(title)}
                        >
                        <Icon type='check'/>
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
    const { form, updateCredential, addCredential, selectedCred, clearLocalState, getCredentials } = this.props;
    const { isPrime, isAdmin } = this.state;

    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
          let dumpValues = values;
          dumpValues.creditCards = dumpValues.creditCards.toString();
        if (!selectedCred) {
            addCredential({ ...dumpValues, prime: isPrime, admin: isAdmin }).then(() => {
                clearLocalState();
                getCredentials();
            });
        } else {
            const { id } = selectedCred;
            updateCredential({ id, ...dumpValues, prime: isPrime, admin: isAdmin }).then(() => {
                clearLocalState();
                getCredentials();
            });
        }
      }
    })
  };

  closeAddressModal = () => {
    this.setState({
        isAddressModalVisible: false,
        selectedCred: null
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
  handleChangeCreditCards = (value) => {
      const { creditCard: { cards }, form, form: { setFieldsValue } } = this.props;
      const values = form.getFieldsValue()
      setFieldsValue({
         ...values,
         defaultCreditCard: null,
      });
    let newAssociatedCardsList = cards.filter(item => value.includes(item.id))
    this.setState({associatedCardsList: newAssociatedCardsList})
  }
    render() {
        const { form, creditCard, selectedCred } = this.props;
        const { getFieldDecorator } = form;
        const { cards } = creditCard;
        const { isPrime, isAdmin, associatedCardsList } = this.state;

    return (
      <div  style={{height: '100%'}}>
        <Form
            layout="vertical"
            style={{height: 'calc(100% - 90px)', overflowY: 'auto'}}
            { ...this.formItemLayout }
        >
            <Card size='small' >
                <Row gutter={24}>
                    <Col span={3} />
                    <Col span={18}>
                        <Form.Item label="Email: ">
                            {getFieldDecorator('email', {
                                rules: [{ required: true, message: 'Please enter Email' }],
                            })(<Input disabled={selectedCred} placeholder="Please enter Email" />)}
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={24}>
                    <Col span={3} />
                    <Col span={18}>
                        <Form.Item label="Password: ">
                            {getFieldDecorator('password')(
                                <Input placeholder="Please enter password " type="password"/>
                            )}
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={24}>
                    <Col span={3} />
                    <Col span={18}>
                        <Form.Item label="MarketPlace: ">
                            {getFieldDecorator('marketPlace', {
                                initialValue: 'amazon'
                            })(
                                <Select>
                                    <Option value='amazon'> Amazon </Option>
                                </Select>
                            )}
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={24}>
                    <Col span={3} />
                    <Col span={18}>
                        <Form.Item label="2FA Secret: ">
                            {getFieldDecorator('2fa_Secret')(
                                <Input placeholder="Please enter 2fa Secret" />
                            )}
                        </Form.Item>
                    </Col>
                </Row>
                {/* <Row gutter={24}>
                    <Col span={3} />
                    <Col span={18}>
                        <Form.Item label="Assosiate Credit Card: ">
                            {getFieldDecorator('creditCards', {})(
                                <Select mode='multiple' onChange={(value) => {
                                    this.handleChangeCreditCards(value);
                                    }}>
                                    { cards.map((card) => <Option value={card.id}>{card.cardHolderName}</Option>) }
                                </Select>
                            )}
                        </Form.Item>
                    </Col>
                </Row> */}
                {/* <Row gutter={24}>
                    <Col span={3} />
                    <Col span={18}>
                        <Form.Item label="Default Credit Card: ">
                            {getFieldDecorator('defaultCreditCard', {})(
                                <Select>
                                    { associatedCardsList.map((card) => <Option value={card.id}>{card.cardHolderName}</Option>) }
                                </Select>
                            )}
                        </Form.Item>
                    </Col>
                </Row> */}
                <Row className="switch-buttons-container">
                    <Col span={6}>
                        <Form.Item label="Prime Account:" className="switch-container">
                            <Switch checked={isPrime} onChange={() => this.setState({ isPrime: !isPrime })} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item label="Admin Account:" className="switch-container">
                            <Switch checked={isAdmin} onChange={() => this.setState({ isAdmin: !isAdmin })}/>
                        </Form.Item>
                    </Col>
                    {/* <Col span={6}>
                        <Form.Item label="Block Account: " className="switch-container">
                            <Switch disabled />
                        </Form.Item>
                    </Col> */}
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
            <Button onClick={this.updateOrCreateCred}>
              { selectedCred ? 'Update' : 'Submit' }
            </Button>
        </div>
      </div>
    );
  }
}

const Credentials = Form.create()(CredentialsForm);

export default Credentials;
