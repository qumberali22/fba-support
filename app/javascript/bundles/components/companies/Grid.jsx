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
  Tooltip,
  Upload
} from "antd";
import { AgGridReact } from "ag-grid-react";
import { find, findIndex } from "lodash";
import AddressForm from "./AddressForm.jsx";
import axios from 'axios';

import Resizer from "react-image-file-resizer";

class CompanyGrid extends React.Component {
  constructor() {
    super();

    this.state = {
      visible: false,
      selectedAddress: null,
      nameInput: "",
      successVisible: false,
      addresses_attributes: [],
      isAddressModalVisible: false,
      fileList: [],
      uploadingLogo: false,
      distributionNameInput: "",
      currentDistributionLogo: null
    };

    this.handleNameInputChange = this.handleNameInputChange.bind(this);
    this.handleDistributionNameInputChange = this.handleDistributionNameInputChange.bind(this);
  }

  handleNameInputChange = e => {
    this.setState({ nameInput: e.target.value });
  };

  handleDistributionNameInputChange = e => {
    this.setState({ distributionNameInput: e.target.value });
  };

  addAddress = addressObj => {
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
    const index = findIndex(addresses_attributes, { title });
    addresses_attributes[index] = {
      ...addresses_attributes[index],
      ...addressObj
    };
    this.setState({ addresses_attributes });
    this.handleCancel();
    this.refreshGrid(addresses_attributes);
  };

  showModal = () => {
    this.setState({
      isAddressModalVisible: true
    });
  };

  componentDidMount() {
    const { getCompanies } = this.props;
    getCompanies().then(() => {
      const { companies } = this.props;
      const { company } = companies;
      const { name, distribution_name, distribution_logo } = company || {};
      const { addresses } = company || {};
      if (name) {
        this.setState({
          nameInput: name
        });
      }
      if (distribution_name) {
        this.setState({
          distributionNameInput: distribution_name
        });
      }
      if (distribution_logo) {
        this.setState({
          currentDistributionLogo: distribution_logo
        });
      }
      if (addresses) {
        this.setState({
          formFilled: true,
          addresses_attributes: company.addresses || []
        });
      }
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
    }
  };
  handleOk = e => {
    this.setState({
      visible: false,
      selectedAddress: null
    });
  };

  refreshGrid = addressList => {
    addressList = addressList.filter(({ _destroy }) => !_destroy);
    this.gridApi.setRowData(addressList);
  };

  handleCancel = e => {
    this.setState({
      visible: false
    });
  };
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
                onClick={() => this.deleteAddress(title)}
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
      isAddressModalVisible: true,
      selectedAddress: null
    });

    this.setState({
      selectedAddress: company
    });
  };
  deleteAddress = title => {
    const { addresses_attributes } = this.state;
    const index = findIndex(addresses_attributes, { title });
    if (addresses_attributes[index].id) {
      addresses_attributes[index]._destroy = true;

      if (addresses_attributes[index].default_address) {
        let addressList = addresses_attributes.filter(
          ({ _destroy }) => !_destroy
        );
        const dIndex = findIndex(addressList, {
          default_address: false
        });
        if (dIndex !== -1) {
          addressList[dIndex].default_address = true;
        }
        addresses_attributes[index].default_address = false;
      }
    } else {
      if (addresses_attributes[index].default_address) {
        let addressList = addresses_attributes.filter(
          ({ _destroy }) => !_destroy
        );
        const dIndex = findIndex(addressList, {
          default_address: false
        });
        if (dIndex !== -1) {
          addressList[dIndex].default_address = true;
        }
        addresses_attributes[index].default_address = false;
      }
      addresses_attributes.splice(index, 1);
    }

    this.setState({ addresses_attributes });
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
  clearLocalState = () => {
    this.setState({
      visible: false,
      selectedAddress: null
    });
  };
  closeAddressModal = () => {
    this.setState({
      isAddressModalVisible: false,
      selectedAddress: null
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
    this.setState({ addresses_attributes });
    this.refreshGrid(addresses_attributes);
  };
  updateOrCreateCompany = () => {
    const { form, updateCompany, createCompany, getCompanies } = this.props;
    const { selectedAddress } = this.state;
    const { companies } = this.props;
    const { company } = companies || {};
    const { name, id } = company || {};
    if (company !== null) {
      const { addresses } = company || {};
      if (addresses.length != 0) {
        this.setState({ addresses_attributes: addresses });
      }
    }

    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { addresses_attributes } = this.state;

        if (addresses_attributes.length) {
          values.addresses_attributes = addresses_attributes;
        }
        if (company) {
          var companyUpdateObj = {
            name: this.state.nameInput,
            addresses_attributes: [...addresses_attributes],
            distribution_name: this.state.distributionNameInput
          };
          updateCompany(id, companyUpdateObj)
            .then(() => {
              this.clearLocalState();
              getCompanies();
            })
            .then(() => {
              notification["success"]({
                message: "Successfully Updated Company",
                top: 65
              });
              this.refreshGrid(addresses_attributes);
            });
        } else {
          var companyObj = {
            name: this.state.nameInput,
            addresses_attributes: [...addresses_attributes],
            distribution_name: this.state.distributionNameInput
          };
          createCompany(companyObj)
            .then(() => {
              this.clearLocalState();
              getCompanies();
            })
            .then(() => {
              notification["success"]({
                message: "Successfully Created Company",
                top: 65
              });
              this.refreshGrid(addresses_attributes);
            });
        }
      }
    });
  };

  uploadToS3 = ({ url, buffer, type }) => {
    return axios({
      method: 'PUT',
      url,
      data: buffer,
      headers: { 'Content-Type': type }
    }).catch((error) => console.log(error));
  };

  uploadLogoLink = ({ url }) => {
    const onlyImageName = url.split('?');
    const { companies: { company: { id } = {} } = {} } = this.props || {};
    return axios({
      method: 'PUT',
      url: `/api/v2/companies/${id}`,
      data: {
        distribution_logo: onlyImageName?.[0] || ''
      }
    }).catch((error) => console.log(error));
  };

  getPresignedURL = ({ name, content_type }) => {
    return axios({
      method: 'GET',
      url: '/api/v2/companies/presigned_url',
      params: {
        file_name: name,
        content_type
      }
    }).then(({ data }) => {
      const { url } = data || {};

      if (!url || !url.length) {
        throw new Error('Presigned URL not found');
      }
      return { presignedUrl: url };
    }).catch((error) => console.log(error));
  };

  handleFileObjectToBuffer = ({ file }) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    })
  }

  resizeFile = (file) =>
    new Promise((resolve) => {
      Resizer.imageFileResizer(
        file,
        500,
        800,
        "PNG",
        100,
        0,
        (uri) => {
          resolve(uri);
        },
        "file"
      );
    });

  handleUploadCompanyLogo = ({ file }) => {
    const { name, type } = file || {};
    this.setState({ uploadingLogo: true })

    this.resizeFile(file).then((resizedFile) => {
      Promise.all([
        this.getPresignedURL({ name, content_type: type }),
        this.handleFileObjectToBuffer({ file: resizedFile })
      ]).then(([{ presignedUrl }, buffer]) => {
        this.uploadToS3({ url: presignedUrl, buffer, type }).then(() => this.uploadLogoLink({ url: presignedUrl })).then(() => {
          this.setState({ uploadingLogo: false, currentDistributionLogo: presignedUrl.split('?')?.[0] })
          notification.success({
            top: 65,
            message: 'UPLOAD COMPANY LOGO',
            description: 'Successfully Uploaded!'
          });
        })
      })
    }).catch((error) => {
      this.setState({ uploadingLogo: false })
      notification.error({
        top: 65,
        message: 'UPLOAD COMPANY LOGO',
        description: 'Something went wrong!'
      });
      console.log(error)
    });
  }

  render() {
    const { companies } = this.props;
    const { company } = companies || {};
    const { name } = company || {};
    const { selectedAddress, nameInput, distributionNameInput, currentDistributionLogo } = this.state;
    const { isAddressModalVisible, fileList, uploadingLogo } = this.state;
    // const { getFieldDecorator } = this.props.form;

    return (
      <div>
        <Spin tip='Uploading Logo...' spinning={uploadingLogo}>
          <Form /*onSubmit="{}"*/ className="login-form">
            <Form.Item>
              <Card>
                <h4>My Company</h4>
                <Card name="General Settings">
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Form.Item style={{ width: '45%', margin: 0 }}>
                      <Input
                        placeholder="Company Name"
                        value={nameInput}
                        onChange={this.handleNameInputChange}
                        addonBefore={<b>Company Name</b>}
                      />
                    </Form.Item>
                    {currentDistributionLogo && <img src={currentDistributionLogo} width={120} height={80} style={{ marginRight: 55, marginBottom: 5 }} />}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Form.Item style={{ width: '45%', margin: 0 }}>
                      <Input
                        placeholder="Distribution Name"
                        value={distributionNameInput}
                        onChange={this.handleDistributionNameInputChange}
                        addonBefore={<b>Distribution Name</b>}
                      />
                    </Form.Item>
                    <Form.Item>
                      <Upload
                        listType='picture'
                        accept='image/*'
                        className="upload-list-inline"
                        fileList={fileList}
                        onChange={this.handleUploadCompanyLogo}
                        beforeUpload={() => (false)}
                        showUploadList={false}
                        maxCount={1}
                        multiple={false}
                      >
                        <Tooltip key='3' title='Upload Logo for PDF'>
                          <Button style={{ marginRight: 5 }}>
                            <Icon type="upload" /> {currentDistributionLogo ? 'Replace' : 'Upload'} Distribution Logo
                          </Button>
                        </Tooltip>
                      </Upload>
                    </Form.Item>
                  </div>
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
            style={{ height: "300px", padding: "10px" }}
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
              enableCellTextSelection={true}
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

          <AddressForm
            selectedAddress={selectedAddress}
            addAddress={this.addAddress}
            updateAddress={this.updateAddress}
            refreshGrid={this.refreshGrid}
            companyName={name}
            data={this.props}
            closeAddressModal={this.closeAddressModal}
            isAddressModalVisible={isAddressModalVisible}
          />
          <div style={{ textAlign: "center", marginTop: "10px" }}>
            <span>
              <Button type="primary" onClick={this.updateOrCreateCompany}>
                Save Company
              </Button>
            </span>
          </div>
        </Spin>
      </div>
    );
  }
}
const Grid = Form.create({ name: "grid_address_form" })(CompanyGrid);
export default Grid;
