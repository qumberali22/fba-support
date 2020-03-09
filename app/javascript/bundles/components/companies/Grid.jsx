import React from "react";
import {
  Card,
  Icon,
  Input,
  Form,
  Button,
  Modal,
  notification,
  Row,
  Col,
  Spin,
  Tooltip
} from "antd";
import { AgGridReact } from "ag-grid-react";
import { find, findIndex } from "lodash";
import AddressForm from "./AddressForm";

class CompanyGrid extends React.Component {
  constructor() {
    super();

    this.state = {
      visible: false,
      selectedCompany: null,
      nameInput: "",
      successVisible: false,
      addresses_attributes: []
    };

    this.handleNameInputChange = this.handleNameInputChange.bind(this);
  }

  handleNameInputChange = e => {
    this.setState({ nameInput: e.target.value });
  };

  addAddress = addressObj => {
    console.log("addressObj:", addressObj);
    const { addresses_attributes } = this.state;

    const index = findIndex(addresses_attributes, { title: addressObj.title });

    if (index === -1) {
      const dIndex = findIndex(addresses_attributes, { default_address: true });
      if (dIndex !== -1) {
        addresses_attributes[dIndex].default_address = false;
      }

      addressObj.default_address = true;
      addresses_attributes.push(addressObj);
      this.setState({ addresses_attributes });
      console.log("address_attributes:", this.state.addresses_attributes);
      this.handleCancel();
      this.refreshGrid(addresses_attributes);
    } else {
      notification.error({
        message: "Add address",
        description: "You cannot create multiple address with same title",
        top: 65
      });
    }
  };
  updateAddress = (title, addressObj) => {
    const { addresses_attributes } = this.state;
    console.log(
      "BeforeUpdateaddressList:",
      addresses_attributes,
      "title:",
      addressObj
    );
    const index = findIndex(addresses_attributes, { title });
    console.log("Index:", index);
    addresses_attributes[index] = {
      ...addresses_attributes[index],
      ...addressObj
    };
    this.setState({ addresses_attributes });
    console.log("UpdatedaddressList:", addresses_attributes);
    this.handleCancel();
    this.refreshGrid(addresses_attributes);
  };

  showModal = () => {
    this.setState({
      visible: true
    });
  };

  componentDidMount() {
    const { getCompanies } = this.props;
    // console.log("COMPANY:", company);
    getCompanies().then(() => {
      const { companies } = this.props;
      const { company } = companies;
      console.log("companies:", companies, "company:", company);
      this.setState({
        formFilled: true,
        addresses_attributes: company.addresses || []
      });
    });
    // this.setAddresses();
  }
  setAddresses = () => {
    const { companies } = this.props;
    const { company } = companies || {};
    const { addresses } = company || {};
    if (addresses) {
      this.setState({
        formFilled: true,
        addresses_attributes: company.addresses || []
      });
      console.log("ADDREESS STATE .....:", this.state.addresses_attributes);
    }
  };
  handleOk = e => {
    console.log(e);
    this.setState({
      visible: false,
      selectedCompany: null
    });
  };

  refreshGrid = addressList => {
    addressList = addressList.filter(({ _destroy }) => !_destroy);
    this.gridApi.setRowData(addressList);
  };

  handleCancel = e => {
    console.log(e);
    this.setState({
      visible: false,
      selectedCompany: null
    });
  };
  // columnDefinitions = [
  //   {
  //     headerName: "AddressLine1",
  //     field: "addressline1"
  //   },
  //   {
  //     headerName: "AddressLine2",
  //     field: "addressline2"
  //   },
  //   {
  //     headerName: "City",
  //     field: "city"
  //   },
  //   {
  //     headerName: "State",
  //     field: "state"
  //   }
  // ];

  // addresses = [
  //   {
  //     id: 1,
  //     title: "Conor Mccgeregor",
  //     address_line_1: "Diana white",
  //     address_line_2: "Ireland",
  //     city: "None",
  //     zipcode: "2345",
  //     country: "US"
  //   },
  //   {
  //     id: 2,
  //     title: "Khabib nurmagomadov",
  //     address_line_1: "Russaia  ",
  //     address_line_2: "Dakistan",
  //     city: "None",
  //     state_or_province: "AZ",
  //     zipcode: "2345",
  //     country: "US"
  //   },
  //   {
  //     id: 3,
  //     title: "Tonny Fergusson",
  //     address_line_1: " L-21 los Angeles",
  //     address_line_2: "America",
  //     city: "None",
  //     state_or_province: "AK",
  //     zipcode: "2345",
  //     country: "US"
  //   }
  // ];
  columnDefinitions = [
    {
      headerName: "Name",
      field: "title",
      width: 250,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      }
    },
    {
      headerName: "Default",
      field: "default_address",
      width: 100,
      filter: false,
      cellRendererFramework: ({ value }) => {
        const type = value ? "check-circle" : "close-circle";
        return (
          <div style={{ textAlign: "center" }}>
            <Icon type={type}></Icon>
          </div>
        );
      }
    },
    {
      headerName: "Addressline1",
      field: "address_line_1",
      width: 280,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      }
    },
    {
      headerName: "Addressline2",
      field: "address_line_2",
      width: 200,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      }
    },
    {
      headerName: "City",
      field: "city",
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      }
    },
    {
      headerName: "ZipCode",
      field: "zipcode",
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      }
    },
    {
      headerName: "State",
      field: "state_or_province",
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      }
    },
    {
      headerName: "Country",
      field: "country",
      width: 150,
      cellRenderer: ({ value }) => {
        if (value) {
          return value;
        }
        return "N/A";
      }
    },
    {
      headerName: "Actions",
      width: 150,
      sortable: false,
      pinned: "right",
      cellRendererFramework: params => {
        const { id, title } = params.data;
        return (
          <div>
            <Tooltip name="Edit Company">
              <Button
                style={{ width: 35, marginRight: "5px" }}
                size="small"
                onClick={() => this.showCompanyUpdate(params.data)}
              >
                <Icon type="edit" />
              </Button>
            </Tooltip>
            <Tooltip name="Delete Company">
              <Button
                style={{ width: 35 }}
                size="small"
                onClick={() => this.showCompanyDeleteConfirm(title)}
              >
                <Icon type="delete" />
              </Button>
            </Tooltip>
            <Tooltip name="Mark Default Address">
              <Button
                style={{ width: 35 }}
                size="small"
                onClick={() => this.handleDefaultAddress(title)}
              >
                <Icon type="check" />
              </Button>
            </Tooltip>
          </div>
        );
      }
    }
  ];
  showCompanyUpdate = company => {
    this.setState({
      visible: true
    });

    this.setState({
      selectedCompany: company
    });
  };
  handleDefaultAddress = data => {
    console.log("My name:", data);
    // const { addressList } = this.state;
    const index = findIndex(this.addresses, { data });
    if (this.addresses[index]) {
      const dIndex = findIndex(addresses, { default_address: true });
      if (dIndex !== -1) {
        this.addresses[dIndex].default_address = false;
      }

      this.addresses[index].default_address = true;
    }
    // this.setState({ addressList });
    // this.refreshGrid(addressList);
  };
  showCompanyDeleteConfirm = title => {
    const { addresses_attributes } = this.state;

    const index = findIndex(addresses_attributes, { title });
    if (addresses_attributes[index].id) {
      addresses_attributes[index]._destroy = true;

      if (addresses_attributes[index].default_address) {
        const dIndex = findIndex(addresses_attributes, {
          default_address: false
        });
        if (dIndex !== -1) {
          addresses_attributes[dIndex].default_address = true;
        }
        addresses_attributes[index].default_address = false;
      }
      console.log("before address_delete::", this.state.addresses_attributes);
      addresses_attributes.splice(index, 1);
    } else {
      // console.log("before address_delete::", this.state.addresses_attributes);
      // addresses_attributes.splice(index, 1);
    }

    this.setState({ addresses_attributes });
    console.log("after address_delete::", this.state.addresses_attributes);
    this.refreshGrid(addresses_attributes);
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
  // saveCompany = () => {
  //   const { createCompany } = this.props;
  //   createCompany();
  //   this.state.addressList = [];
  // }
  clearLocalState = () => {
    this.setState({
      visible: false,
      selectedCompany: null
    });
  };
  handleDefaultAddress = title => {
    const { addresses_attributes } = this.state;

    const index = findIndex(addresses_attributes, { title });
    if (addresses_attributes[index]) {
      const dIndex = findIndex(addresses_attributes, { default_address: true });
      if (dIndex !== -1) {
        addresses_attributes[dIndex].default_address = false;
      }

      addresses_attributes[index].default_address = true;
    }
    console.log("AddressList:", addresses_attributes);
    this.setState({ addresses_attributes });
    this.refreshGrid(addresses_attributes);
  };
  updateOrCreateCompany = () => {
    const { form, updateCompany, createCompany, getCompanies } = this.props;
    const { selectedCompany } = this.state;
    const { companies } = this.props;
    const { company } = companies || {};
    const { name, id } = company || {};
    const { addresses } = company || {};
    if (addresses.length != 0) {
      this.setState({ addresses_attributes: addresses });
    }
    var companyObj = {
      name: name,
      addresses_attributes: []
    };
    console.log("SELECTED COMPANY.......:", company.addresses);
    form.validateFieldsAndScroll((err, values) => {
      console.log("Values:", values);
      if (!err) {
        const { addresses_attributes } = this.state;

        if (addresses_attributes.length) {
          values.addresses_attributes = addresses_attributes;
        }
        // console.log("ADDRESS:", addresses_attributes);
        console.log("Values:::::", values);
        var companyUpdateObj = {
          name: name,
          addresses_attributes: [...addresses_attributes]
        };
        console.log("CompanyObj:", companyUpdateObj);
        updateCompany(id, companyUpdateObj).then(() => {
          this.clearLocalState();
          this.setState({
            successVisible: true
          });
          setTimeout(() => {
            this.setState({
              successVisible: false
            });
          }, 2000);
          getCompanies();
        });
        // if (company.addresses.length == 0) {
        //   console.log("COMPANYADDRESSES", company.addresses);
        //   companyObj.addresses_attributes.push(addresses_attributes);
        //   console.log("-----:", companyObj);
        //   createCompany(companyObj).then(() => {
        //     this.clearLocalState();
        //     getCompanies();
        //   });
        // }
        // else {
        //   var companyUpdateObj = {
        //     name: name,
        //     addresses_attributes: [
        //       {
        //         ...addresses_attributes
        //       }
        //     ]
        //   };
        //   console.log("CompanyObj:", companyUpdateObj);
        //   updateCompany(id, companyUpdateObj).then(() => {
        //     this.clearLocalState();
        //     getCompanies();
        //   });
        // }
      }
    });
  };
  render() {
    console.log(this.props);
    const { companies } = this.props;
    const { company } = companies || {};
    const { name } = company || {};
    console.log("Company name......................", name);
    const { selectedCompany, nameInput } = this.state;
    // const { getFieldDecorator } = this.props.form;

    return (
      <div>
        <Form /*onSubmit="{}"*/ className="login-form">
          <Form.Item>
            <Card>
              <div style={{ float: "right"}}>
                <span>
                  {this.state.successVisible && name ? (
                    <label style={{ color: "green", marginRight:'2px'  }}>Success</label>
                  ) : null}
                </span>
                <span>
                  <Button onClick={this.updateOrCreateCompany}>
                    Save Company
                  </Button>
                  
                </span>
              </div>
              <p></p>
              <h4>My Company</h4>
              <Card name="General Settings">
                <Form.Item label="Name">
                  <Input
                    placeholder="Name"
                    value={name}
                    onChange={this.handleNameInputChange}
                  />
                </Form.Item>
              </Card>
              <Button
                style={{ float: "right", marginTop: "3px" }}
                onClick={this.showModal}
              >
                Add Company Address
              </Button>
            </Card>
          </Form.Item>
        </Form>
        <div
          className="ag-theme-balham"
          style={{ height: "500px", padding: "10px" }}
        >
          <AgGridReact
            reactNext={true}
            onGridReady={this.gridReady}
            rowSelection="multiple"
            deltaRowDataMode={false}
            animateRows={true}
            columnDefs={this.columnDefinitions}
            rowData={this.state.addresses_attributes}
            rowHeight={30}
            getRowNodeId={({ id }) => id}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
            defaultColDef={this.defaultColDef}
            pagination={false}
            suppressRowClickSelection={true}
            suppressPaginationPanel={true}
            suppressScrollOnNewData={true}
          />
        </div>
        <Modal
          visible={this.state.visible}
          // onOk={this.handleOk}
          onCancel={this.handleCancel}
          width="70%"
          height="80%"
          okButtonProps={{ style: { display: "none" } }}
        >
          <AddressForm
            selectedCompany={selectedCompany}
            addAddress={this.addAddress}
            updateAddress={this.updateAddress}
            refreshGrid={this.refreshGrid}
            companyName={name}
            data={this.props}
          />
        </Modal>
      </div>
    );
  }
}
const Grid = Form.create({ name: "grid_address_form" })(CompanyGrid);
export default Grid;
