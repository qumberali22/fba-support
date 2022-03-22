import React from 'react';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row, Switch, Tooltip, Modal, Typography, InputNumber } from 'antd';
const { Text } = Typography;
import { isEmpty, trim } from 'lodash';
import moment from 'moment';
import WEBSITE_NAMES from '../../constants/dropShips';

const { confirm } = Modal;
const { Option } = Select;
class UploadForm extends React.Component {
  renderContentForUploadDropShip = () => {
    return (
      <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayUploadFormForDropShip()}
      </div>
    );
  }

  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
    isHandlingTimeModalVisible: false,
    handlingTime: this.props.currentUser.handling_time,
    isAuthorizationModalEnable: false,
    reason: '',
    switchDefaultCheck: false,
  }

  componentDidMount() {
    const { currentUser: { authToken, refresh_token }, checkSupplier } = this.props;
    if (authToken) {
      if(refresh_token) {
        checkSupplier().then(({payload}) => {
          const { success, reason } = payload || {};
          if (success) this.setState({isAuthorizationModalEnable: false});
          else this.setState({isAuthorizationModalEnable: true, reason})
        })
      } else {
        this.setState({isAuthorizationModalEnable: true, reason: 'Refresh token not found'});
      }
    } else {
      this.setState({isAuthorizationModalEnable: true, reason: 'Auth token not found'});
    };
  }

  checkMultipleFileSelection = (file) => {
    const { fileList } = this.state;
    if (fileList && fileList.length) {
      notification.error({
        message: 'Upload File',
        description: 'Only single file upload allowed',
        top: 65
      });
    }
    return false;
  }

  uploadFile = (info) => {
    if (info.fileList.length <= 1) {
      let fileList = [...info.fileList];
      fileList = fileList.splice(0, 1);
      this.setState({ fileList });

      message.config({ top: 60 });
      message.success(`${info.file.name} file uploaded successfully.`);
      this.populateFormFieldsWithFileData(fileList);
    }
  }

  populateFormFieldsWithFileData = (uploadedFile) => {
    const { originFileObj } = uploadedFile[0];

    const reader = new FileReader();
    reader.readAsBinaryString(originFileObj);
    reader.onload = (({ target }) => {
      const wb = XLSX.read(target.result, { type: 'binary', raw: true });
      wb.SheetNames.forEach((sheetName) => {
        const fileJson = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 2, defval: "" });
        if (fileJson && fileJson.length) {
          const fileColumns = Object.keys(fileJson[0]);
          this.setState({
            fileColumns,
            fileData: fileJson
          });
        } else {
          notification.warning({
            top: 65,
            message: 'UPLOAD DROP SHIP FILE',
            duration: 7,
            description: 'Uploaded Drop Ship file contains no data !!'
          });
          this.clearFieldsAndFileData();
        }
      });
    })
  }

  clearFieldsAndFileData = () => {
    const { form } = this.props;
    form.resetFields();
    this.setState({
      uploadedFileData: [],
      fileList: [],
      fileData: [],
      fileColumns: [],
      columnOptions: []
    });
  }

  convertFormValuesIntoArray = (formValues) => {
    const mappedList = [];
    Object.entries(formValues).forEach((value) => {
      let fileColumn;
      let actualKey;
      fileColumn = value[1];
      actualKey = value[0];
      mappedList.push({
        fileColumn,
        actualKey
      })
    });
    return mappedList;
  }

  createUploadedFileJSON = (fileData, mappedList) => {
    const uploadedFileData = [];
    let error = null;

    for (let j = 0; j < fileData.length; j += 1) {
      const row = fileData[j];
      if (error) break;

      const formattedObject = {};
      const allKeys = Object.keys(row);
      for (let i = 0; i < allKeys.length; i += 1) {
        const rowKeys = allKeys[i];

        if (error) break;
        const siteNameObject = mappedList.find(({ actualKey }) => actualKey === 'site_name');
        const objectWithKeyFound = mappedList.find((obj) => {
          if (obj.fileColumn === rowKeys) {
            return obj;
          }
        });
        if (objectWithKeyFound && objectWithKeyFound.actualKey && siteNameObject && siteNameObject.actualKey && siteNameObject.fileColumn) {
          const parsedColumnValue = this.parseFileData(objectWithKeyFound.actualKey, row[rowKeys]);
          formattedObject[objectWithKeyFound.actualKey] = parsedColumnValue;
          formattedObject[siteNameObject.actualKey] = siteNameObject.fileColumn;
        }
      };
      if ((!isEmpty(formattedObject))
        && formattedObject.amazon_identifier
        && formattedObject.site_name
        && formattedObject.site_identifier
        && formattedObject.bundle_quantity) {
        uploadedFileData.push({
          ...formattedObject
        });
      }
    };

    if (error) return { error };

    return { uploadedFileData };
  }

  parseFileData = (actualKey, value) => {
    let parsedValue = value;

    if (actualKey === 'amazon_identifier' || actualKey === 'site_identifier') {
      value = trim(value);
      value = trim(value, '\\t');
      return value;
    }

    if (actualKey === 'bundle_quantity') {
      if (value && !isEmpty(value)) {
        value = parseInt(value, 10)
      } else {
        value = null;
      }
      return value;
    }

    return parsedValue;
  }

  constructFileName = () => {
    const { currentUser } = this.props;
    const { id: userId } = currentUser;
    return `${userId}-dropship-${moment().format('DDMMYYYY-HH:MM:SS')}.json`;
  }

  handleSubmit = (e) => {
    e.preventDefault();
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const mappedList = this.convertFormValuesIntoArray(values);
        const { fileData } = this.state;
        const { error, uploadedFileData } = this.createUploadedFileJSON(fileData, mappedList);

        if (error) {
          notification.error({
            message: 'Upload File',
            description: error,
            top: 65
          });
          return;
        }

        const { uploadFileOnS3, saveFileName } = this.props;
        const fileName = this.constructFileName();
        uploadFileOnS3(uploadedFileData, fileName).then(() => {
          saveFileName(fileName).then(() => {
            this.clearFieldsAndFileData();
          }).catch(() => {
            this.clearFieldsAndFileData();
          });
        }).catch(() => {
          this.clearFieldsAndFileData();
        });
      }
    });
  }

  selectIdentifier = (columnName, mappingKey) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash[mappingKey];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  uploadFileProps = {
    name: 'file',
    accept: '.csv,.xls,.xlsx',
    action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
    headers: {
      authorization: 'authorization-text',
    }
  };

  downloadSampleFile = () => {
    const sampleList = [
      { amazonIdentifier: 'ZX-H3UR-I3W8', siteIdentifier: 'ZX-H3UR-I3W8-22', bundleQuantity: 1 },
    ];

    const headers = { amazonIdentifier: 'Amazon Seller SKU', siteIdentifier: 'Site Identifier/Link', bundleQuantity: 'Bundle Quantity' };

    downloadCsv(sampleList, headers, 'sample_dropship_file.csv');
  };

  renderUploadFormControls = () => {
    const { form, dropShipUpload } = this.props;
    const { fetchingForUploading } = dropShipUpload;
    const { fileList, fileColumns } = this.state;
    const { getFieldDecorator } = form;

    const columnOptions = fileColumns && fileColumns.length && fileColumns.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>;
    });
    const columnOptionsForWebsites = WEBSITE_NAMES.map(({ name, value }, index) => {
      return <Option value={value} key={index}>{name}</Option>;
    });
    return (
      <div>
        <div style={{ position: 'relative' }}>
          <div>
            <Upload
              fileList={fileList}
              onRemove={this.clearFieldsAndFileData}
              onChange={this.uploadFile}
              beforeUpload={this.checkMultipleFileSelection}
              {...this.uploadFileProps}>
              <Button style={{ marginRight: 5 }}>
                <Icon type='upload' /> Click to Upload Drop Ship File
              </Button>
            </Upload>
          </div>
          <div style={{ position: 'absolute', top: 0, left: 250 }}>
            <Button type='primary' onClick={this.downloadSampleFile}>
              <Icon type='download' /> Download Sample File
            </Button>
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: '20px', height: '100%' }}>
          <Form layout='inline'>
            <Row>
              <Col span={6}>
                <h5>Amazon Seller SKU <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '95%' }}>
                  {getFieldDecorator('amazon_identifier', {
                    rules: [
                      {
                        required: true,
                        message: 'Please enter a SKU',
                      },
                    ]
                  })(
                    <Select
                      allowClear
                      showSearch
                      optionFilterProp='children'
                      getPopupContainer={trigger => trigger.parentNode}
                      onChange={(columnName) => this.selectIdentifier(columnName, 'amazon_identifier')}
                    >
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={6}>
                <h5>Website <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '95%' }}>
                  {getFieldDecorator('site_name', {
                    rules: [
                      {
                        required: true,
                        message: 'Please enter a website name',
                      },
                    ]
                  })(
                    <Select
                      allowClear
                      showSearch
                      optionFilterProp='children'
                      getPopupContainer={trigger => trigger.parentNode}
                      onChange={(columnName) => this.selectIdentifier(columnName, 'site_name')}>
                      {columnOptionsForWebsites}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={6}>
                <h5>Website Identifier <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '95%' }}>
                  {getFieldDecorator('site_identifier', {
                    rules: [
                      {
                        required: true,
                        message: 'Please enter a website identifier',
                      },
                    ]
                  })(
                    <Select
                      allowClear
                      showSearch
                      optionFilterProp='children'
                      getPopupContainer={trigger => trigger.parentNode}
                      onChange={(columnName) => this.selectIdentifier(columnName, 'site_identifier')}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={6}>
                <h5>Bundle Quantity <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '95%' }}>
                  {getFieldDecorator('bundle_quantity', {
                    rules: [
                      {
                        required: true,
                        message: 'Please enter Bundle Quantity',
                      },
                    ]
                  })(
                    <Select
                      allowClear
                      showSearch
                      optionFilterProp='children'
                      getPopupContainer={trigger => trigger.parentNode}
                      onChange={(columnName) => this.selectIdentifier(columnName, 'bundle_quantity')}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>
            </Row>
            <div style={{ textAlign: 'center' }}>
              <Form.Item>
                <Button
                  htmlType='submit'
                  icon='upload'
                  loading={fetchingForUploading}
                  onClick={this.handleSubmit}
                  type="primary">
                  {fetchingForUploading ? 'Uploading' : 'Upload'}
                </Button>
              </Form.Item>
            </div>
          </Form>
        </div>
      </div>
    );
  }

  displayUploadFormForDropShip = () => {
    return (
      <div>
        {this.renderUploadFormControls()}
      </div>
    );
  }

  checkChange = (value) => {
    const { updateUser, currentUser } = this.props || {};
    const { id } = currentUser || {}
    updateUser('is_walmart_plus_account', value, id);
  }

  twoStepStatusChange = (value) => {
    const { UpdateTwoStepStatus, currentUser } = this.props || {};
    const { two_step_shipping_status } = currentUser || {}
    confirm({
      okText: 'Confirm',
      cancelText: 'Cancel',
      title: `By ${two_step_shipping_status ? 'disabling' : 'enabling'} this, we will turn ${two_step_shipping_status ? 'Off' : 'On'} the 2-Step Process for all SKUs.`,
      onOk() {
        UpdateTwoStepStatus(value);
      },
      onCancel() {
      },
    });   
  }

  handleHandlingTimeChange = () => {
    this.setState({isHandlingTimeModalVisible: true});
  }

  closeHandlingTimeModal = () => {
    this.setState({isHandlingTimeModalVisible: false});
  }

  handleHandlingTimeChangeModal = () => {
    const { updateUser, currentUser } = this.props || {};
    const { id } = currentUser || {}
    updateUser('handling_time', this.state.handlingTime, id);
    this.setState({isHandlingTimeModalVisible: false});
  }

  closeAuthorizationModal = () => {
    this.setState({isAuthorizationModalEnable: false})
  }

  handleSwitchChange = () => {
    const { currentUser: { email, refresh_token, id }, addAmazonSupplier } = this.props;
    addAmazonSupplier(id, email, refresh_token).then(({payload}) => {
      const { success, reason } = payload || {};
      if (success) {
        window.location.reload();
      }
      else {
        this.setState({isAuthorizationModalEnable: true, reason, switchDefaultCheck: false});
      }
    })
  }

  render() {
    const { currentUser } = this.props;
    const { isHandlingTimeModalVisible, handlingTime, isAuthorizationModalEnable, reason, switchDefaultCheck } = this.state;
    return (
      <div id='mainDivForUploadPurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          extra={[
            <Row>
              <div key="1" style={{ display: 'flex', alignItems: 'center', marginRight: '20px'}}>
                <Text style={{ marginRight: '10px', fontWeight: '800', fontSize: '15px' }}>Handling Time: </Text>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {handlingTime || "N/A"}
                  <Icon
                    type="edit"
                    style={{ float: "right", fontSize: "17px", marginLeft: '5px' }}
                    onClick={this.handleHandlingTimeChange}
                  />
                </div>
              </div>
              <Tooltip key="2" title="Two Step Shipping">
                <Switch
                  checkedChildren="Two Step Enable"
                  unCheckedChildren="Two Step Disable"
                  checked={currentUser.two_step_shipping_status}
                  style={{ marginRight: '10px' }}
                  onChange={this.twoStepStatusChange}
                />
              </Tooltip>
              <Tooltip key="3" title="We will ignore 6$(< 35$ price products) shippping fee if walmart Plus account.">
                <Switch
                  checkedChildren="Walmart Plus Account"
                  unCheckedChildren="Walmart Plus Account"
                  defaultChecked={currentUser.is_walmart_plus_account}
                  style={{ marginRight: '10px' }}
                  onChange={this.checkChange}
                />
              </Tooltip>
            </Row>
          ]}
        />
        <div style={{ height: 'calc(100% - 54px)', padding: '10px' }}>
          <div style={{ height: '20rem', padding: '0 23px' }}>
            {this.renderContentForUploadDropShip()}
          </div>
        </div>
        { isHandlingTimeModalVisible && 
          <Modal
            title="Handling Time"
            okText="Submit"
            style={{ width: '25%' }}
            width="25%"
            maskClosable={false}
            destroyOnClose={true}
            visible={isHandlingTimeModalVisible}
            onCancel={() => this.closeHandlingTimeModal()}
            onOk={() => this.handleHandlingTimeChangeModal()}
          >
            <div style={{ textAlign: 'center' }}>
              <Form layout='vertical'>
                <Row gutter={12} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <Col style={{ width: "85%" }}>
                    <InputNumber value={handlingTime} onChange={(value) => this.setState({ handlingTime: value })} style={{ width: "100%" }} />
                  </Col>
                </Row>
              </Form>
            </div>
          </Modal>
        }
        {isAuthorizationModalEnable &&
          <Modal
            title="Amazon Supplier Authorization"
            maskClosable={false}
            destroyOnClose={true}
            width='612px'
            visible={isAuthorizationModalEnable}
            footer={false}
            onCancel={() => this.closeAuthorizationModal()}
          >
            <div>
              {
                ['Supplier not founds', 'Refresh token not found', 'Auth token not found', "wrong refresh token", "Something went wrong"].includes(reason) ?
                  <Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>
                    {'Your account is not setup with Amazon FBM yet. Please turn on here: '}
                    <Switch defaultChecked={switchDefaultCheck} onChange={() => this.handleSwitchChange()} />
                  </Text>
                  : ['Invalid refresh token'].includes(reason) ?
                    < Text key='1' style={{ marginRight: 20, fontWeight: '800', fontSize: '15px' }}>
                      {'You need to reauthorize Sales Support application over Seller Central. '}
                      <a href='https://sellercentral.amazon.com/apps/authorize/consent?application_id=amzn1.sellerapps.app.5ddb8e47-d21c-4ad4-b2d7-db98f8d2b613'>Click here to Re Authorize.</a>
                    </Text>
                    : <></>
              }
            </div>
          </Modal>
        }
      </div>
    );
  }
}

const wrappedUploadForm = Form.create({ name: 'upload_form' })(UploadForm);
export default wrappedUploadForm;



