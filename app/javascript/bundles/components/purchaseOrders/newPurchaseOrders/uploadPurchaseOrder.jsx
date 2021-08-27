import PropTypes from 'prop-types';
import React from 'react';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';
import { Modal, notification, Switch, Form, Table, Divider, Tag, Button, Select, PageHeader, Upload, message, Icon, Col, Row, Tooltip, Input } from 'antd';
import papa from 'papaparse';
import { isEmpty, trim, find } from 'lodash';
import moment from 'moment';
import voca from 'voca';

const { Option } = Select;

class Grid extends React.Component {
  componentDidMount() {
    const { getVendors } = this.props;
    getVendors()
  }

  renderContentForUploadPO = () => {
    return (
      <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForUploadPO()}
        {this.displayUploadFormForPO()}
        {this.displayModalForInvalidItems()}
      </div>
    );
  }

  uploadPoFileWithOnlyValidItems = () => {
    const { uploadedFileData, identityType, fileList, isSwitched } = this.state;
    const { uploadFileOnS3, saveFileName, updateServerlessDB, getSimplePurchaseOrdersVendors, getSimplePurchaseOrders } = this.props;
    const fileName = this.constructFileName();
    this.setState({
      showModalForInvalidUploadedItems: false
    });
    if (uploadedFileData && uploadedFileData.length) {
      uploadFileOnS3(uploadedFileData, fileName).then((res) => {
        const [{ name }] = fileList;
        const [actualFileName] = name.split('.');
        const { url } = res || {}

        saveFileName({
          fileName,
          po_name: isSwitched ? actualFileName : null,
          presignedUrl: url
        }).then(() => {
          getSimplePurchaseOrdersVendors();
          getSimplePurchaseOrders();
          this.clearFieldsAndFileData();
        }).catch(() => {
          this.clearFieldsAndFileData();
        });
        // if(identityType === 'asin') {
        //   updateServerlessDB(fileName);
        // }
      }).catch(() => {
        this.clearFieldsAndFileData();
      });
    } else {
      notification.warning({
        top: 65,
        duration: 8,
        message: 'UPLOAD PO FILE',
        description: 'There are no valid items in PO file'
      });
    }
  }

  displayModalForInvalidItems = () => {
    const { showModalForInvalidUploadedItems, fileList, invalidItems } = this.state;
    const list = invalidItems.map((obj, index) => {
      return {
        key: index,
        ...obj
      };
    });

    const { name: fileName } = fileList[0] || {};
    return (
      <div>
        <Modal
          width='60%'
          title={`${fileName ? fileName : 'N/A'} contains following invalid data!`}
          visible={showModalForInvalidUploadedItems}
          destroyOnClose={true}
          maskClosable={false}
          closable={false}
          okText='Continue'
          cancelText='Go Back'
          onOk={this.uploadPoFileWithOnlyValidItems}
          onCancel={() => this.setState({ showModalForInvalidUploadedItems: false })}>
          <div>
            <h5>Are you sure you want to upload this file and skip the following invalid data?</h5>
            <Table
              pagination={false}
              size='small'
              bordered
              columns={this.tableColumns}
              dataSource={list}
            />
          </div>
        </Modal>
      </div>
    );
  }

  state = {
    isSwitched: false,
    disableSwitch: false,
    invalidItems: [],
    showModalForInvalidUploadedItems: false,
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
    identityType: null,
    isNewVendorModalOpen: false,
    newVendorName: ''
  }

  downloadSampleTemplate = () => {
    const dummyData = [{
      asin: '', upc: '', vendorUpc: '', sellerSku: '', buyQuantity: '', caseQuantity: '', bundleQuantity: '', unitCost: '', constrSku: '', title: '', minPrice: '', maxPrice: ''
    }];
    const headers = { asin: 'ASIN', upc: 'UPC', vendorUpc: 'Vendor UPC', sellerSku: 'SELLER SKU', buyQuantity: 'BUY QUANTITY', caseQuantity: 'CASE QUANTITY', bundleQuantity: 'BUNDLE QUANTITY', unitCost: 'UNIT COST', vendorSku: 'VENDOR SKU', title: 'PRODUCT TITLE', minPrice: 'MIN PRICE', maxPrice: 'MAX PRICE' };

    downloadCsv(dummyData, headers, 'sample_po_template.csv');
  }

  displayHeaderInfoForUploadPO = () => {
    return (
      <div style={{ height: '140px', overflowY: 'auto' }}>
        <h4>Step 1: Please use this box to upload a New Purchase Order</h4>
        <p style={{ textAlign: 'center' }}>
          Download Template <Button type='link' onClick={this.downloadSampleTemplate} style={{ marginRight: '-13px', marginLeft: '-13px' }}>Here</Button>. Paste your PO details into this sheet
          then upload it here. Choose your identity column such as asin.
          These choose the column which contains your asin. Please map out the
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px' }}>
          remaining header so the system contains the correct information.
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px' }}>
          <b>
            If you want to generate a new SKU, please leave the SellerSKU column blank,
            system will automatically create SKUs for those items!
          </b>
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }} />
      </div>
    );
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
    const { form } = this.props;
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
            fileData: fileJson,
            disableSwitch: true
          });

          fileColumns.forEach((column) => {
            form.setFieldsValue({ [voca.camelCase(column)]: column });
          });
        } else {
          notification.warning({
            top: 65,
            message: 'UPLOAD PO',
            duration: 7,
            description: 'Uploaded PO file contains no data !!'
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
      isSwitched: false,
      disableSwitch: false,
      uploadedFileData: [],
      fileList: [],
      invalidItems: [],
      fileData: [],
      fileColumns: [],
      columnOptions: [],
      showModalForInvalidUploadedItems: false,
      identityType: null
    });
  }

  convertFormValuesIntoArray = (formValues) => {
    const mappedList = [];

    Object.entries(formValues).forEach((value) => {
      let fileColumn;
      let actualKey;
      fileColumn = value[1];
      actualKey = value[0];
      if (actualKey !== 'identityType' && actualKey !== 'vendorId') {
        mappedList.push({
          fileColumn,
          actualKey
        })
      }
    });
    return mappedList;
  }

  createUploadedFileJSON = (fileData, mappedList, identityType, vendorId) => {
    const { isSwitched } = this.state;
    const uploadedFileData = [];
    const invalidItems = [];
    let error = null;

    for (let j = 0; j < fileData.length; j += 1) {
      const row = fileData[j];
      if (error) break;

      const formattedObject = {};
      let invalidValue = {};
      const allKeys = Object.keys(row);
      for (let i = 0; i < allKeys.length; i += 1) {
        const rowKeys = allKeys[i];

        if (error) break;

        const objectWithKeyFound = mappedList.find((obj) => {
          if (obj.fileColumn === rowKeys) {
            return obj;
          }
        });
        if (objectWithKeyFound && objectWithKeyFound.actualKey) {
          let { parsedValue, invalidItem } = this.parseFileData(objectWithKeyFound.actualKey, row[rowKeys], identityType);
          if (!(isEmpty(invalidItem))) {
            invalidItems.push(invalidItem);
            invalidValue = invalidItem;
          } else {
            formattedObject[objectWithKeyFound.actualKey] = parsedValue;
          }
        }
      };

      const { caseQuantity, buyQuantity, bundleQuantity, unitCost } = formattedObject;

      if (caseQuantity && buyQuantity && !(buyQuantity % caseQuantity === 0)) {
        error = 'Buy Quantity(Singles) must be divisible by Case Quantity (If both provided)';
        break;
      }

      if (bundleQuantity && buyQuantity && !(buyQuantity % bundleQuantity === 0)) {
        error = 'Buy Quantity(Singles) must be divisible by Bundle Quantity (If both provided)';
        break;
      }

      if (caseQuantity && bundleQuantity && caseQuantity > 1 && !(caseQuantity % bundleQuantity === 0)) {
        error = 'Case Quantity must be divisible by Bundle Quantity (If both provided)';
        break;
      }

      if (!bundleQuantity) {
        error = 'Please provide a Valid Bundle Quantity for each record!';
        break;
      }

      if (!unitCost) {
        error = 'Please provide a Valid Unit Cost for each record!';
        break;
      }

      if ((isEmpty(invalidValue)) && (!isEmpty(formattedObject))) {
        uploadedFileData.push({
          identityType,
          vendorId,
          ...formattedObject
        });
      }
    };

    if (error) return { error };

    return { uploadedFileData, invalidItems };
  }

  parseFileData = (actualKey, value, identityType) => {

    const invalidItem = {};
    let parsedValue = value;

    if (actualKey === 'identityColumn' || actualKey === 'vendorUpc') {
      value = trim(value);
      value = trim(value, '\\t');
      value = value.replace(/[&\/\\#,+()$~%.'":*?<>{}]/g, '');
    }

    if (actualKey === 'identityColumn' && identityType === 'asin' && (!(/^[0-9A-Za-z]{10}$/.test(value)))) {
      invalidItem.identityColumn = value;
      invalidItem.identityType = identityType;
      invalidItem.reason = 'ASIN must always be a block of 10 letters and/or numbers';
    }
    else if (actualKey === 'identityColumn' && identityType === 'upc' && (!(/^[0-9]{12}$/.test(value)))) {
      invalidItem.identityColumn = value;
      invalidItem.identityType = identityType;
      invalidItem.reason = 'The following UPC is not 12 digit format.';
    }
    else if (actualKey === 'upc' && value && (!(/^[0-9]{12}$/.test(value)))) {
      invalidItem.identityColumn = value;
      invalidItem.identityType = identityType;
      invalidItem.reason = 'The following UPC is not 12 digit format.';
    }
    else if (actualKey === 'vendorUpc' && value && (!(/^[0-9]{1,12}$/.test(value)))) {
      invalidItem.identityColumn = value;
      invalidItem.identityType = actualKey;
      invalidItem.reason = 'The following Vendor UPC is not 12-digit format.';
    }
    else if (actualKey === 'sellerSku' && value && (value.length >= 40)) {
      invalidItem.identityColumn = value;
      invalidItem.identityType = actualKey;
      invalidItem.reason = 'The following Seller Sku is not 40-digit format.';
    }
    else if (['minPrice', 'maxPrice', 'unitCost', 'shipFee'].includes(actualKey) && typeof (value) === 'string') {
      parsedValue = value.replace(/[$]/g, "");
      parsedValue = trim(parsedValue);
      parsedValue = (/^[.0-9]*$/.test(parsedValue) ? (Number(parsedValue) || null) : null);
    }
    else if (['buyQuantity', 'caseQuantity', 'bundleQuantity'].includes(actualKey) && typeof (value) === 'string') {
      parsedValue = trim(parsedValue);
      parsedValue = (/^\d+$/.test(parsedValue) ? (Number(parsedValue) || null) : null);
    }

    return { parsedValue, invalidItem };
  }

  constructFileName = () => {
    const { form, uploadPurchaseOrder } = this.props;
    const { vendors } = uploadPurchaseOrder;

    const { vendorId } = form.getFieldsValue();
    const vendor = find(vendors, { id: parseInt(vendorId, 10) });

    const fileName = `${vendor.user.id}-${moment().format('DDMMYYYY-HH:MM:SS')}-${vendor.id}.json`;
    return fileName;
  }

  handleSubmit = (e) => {
    e.preventDefault();
    const { form, getSimplePurchaseOrders } = this.props;
    const { isSwitched, fileList } = this.state;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const mappedList = this.convertFormValuesIntoArray(values);
        const { fileData } = this.state;
        const { identityType, vendorId } = values;

        const { error, uploadedFileData, invalidItems } = this.createUploadedFileJSON(fileData, mappedList, identityType, Number(vendorId));
        if (error) {
          notification.error({
            message: 'Upload File',
            description: error,
            top: 65
          });

          return;
        }

        if (invalidItems && invalidItems.length) {
          this.setState({
            invalidItems,
            uploadedFileData,
            identityType: values.identityType,
            showModalForInvalidUploadedItems: true
          });
        } else {
          const { uploadFileOnS3, saveFileName, updateServerlessDB, getSimplePurchaseOrdersVendors } = this.props;
          const fileName = this.constructFileName();
          uploadFileOnS3(uploadedFileData, fileName).then((res) => {

            const [{ name }] = fileList;
            const [actualFileName] = name.split('.');
            const { url } = res || {}

            saveFileName({
              fileName,
              po_name: isSwitched ? actualFileName : null,
              presignedUrl: url
            }).then(() => {
              this.clearFieldsAndFileData();
              getSimplePurchaseOrders();
              getSimplePurchaseOrdersVendors();
            }).catch(() => {
              this.clearFieldsAndFileData();
            });
            // if (values.identityType === 'asin') {
            // updateServerlessDB(fileName);
            // }
          }).catch(() => {
            this.clearFieldsAndFileData();
          });
        }
      }
    });
  }

  selectIdentityColumn = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['identityColumn'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectUpcColumn = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['vendorUpc'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectSellerSku = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['sellerSku'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectBuyQuantity = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['buyQuantity'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectCaseQuantity = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['caseQuantity'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectBundleQuantity = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['bundleQuantity'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectUnitCost = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['unitCost'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectShipFee = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['shipFee'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectVendorSku = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['vendorSku'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectProductTitle = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['productTitle'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectMinPrice = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['minPrice'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectMaxPrice = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['maxPrice'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  validateFormValues = () => {
    const { isSwitched } = this.state;
    const { form } = this.props;
    const { getFieldsValue } = form;
    const formValuesHash = getFieldsValue();
    const areFormValuesPresent = Object.entries(formValuesHash).filter((value) => {
      return ((value[0] === 'vendorId' && value[1]) || (value[0] === 'identityType' && value[1]) || (value[0] === 'unitCost' && value[1]) || (value[0] === 'identityColumn' && value[1]) || (value[0] === 'bundleQuantity' && value[1]));
    });
    if (areFormValuesPresent && areFormValuesPresent.length && areFormValuesPresent.length === 5) {
      return true;
    } else if (isEmpty(formValuesHash)) {
      return false;
    }
    return false;
  }

  uploadFileProps = {
    name: 'file',
    accept: '.csv,.xls,.xlsx',
    action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
    headers: {
      authorization: 'authorization-text',
    }
  };

  tableColumns = [
    {
      title: 'IdentityType',
      dataIndex: 'identityType',
      key: 'identityType',
      render: text => <Tag color={text === 'asin' ? 'red' : 'blue'}>{text ? text.toUpperCase() : 'N/A'}</Tag>
    },
    {
      title: 'Value',
      dataIndex: 'identityColumn',
      key: 'identityColumn'
    },
    {
      title: 'Message',
      dataIndex: 'reason',
      key: 'reason'
    }
  ];

  renderUploadFormControls = () => {
    const { form, uploadPurchaseOrder } = this.props;
    const { fetchingForUploading, vendors, fetching } = uploadPurchaseOrder;
    const { fileList, fileColumns, disableSwitch, isSwitched } = this.state;
    const { getFieldDecorator, getFieldValue } = form;
    let vendorNamesList = [];

    const identityType = getFieldValue('identityType');

    if (vendors && vendors.length) {
      vendorNamesList = vendors.map(({ id, name }) => {
        return <Option key={id}>{name}</Option>;
      });
    }
    const columnOptions = fileColumns && fileColumns.length && fileColumns.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>;
    });
    const isValid = this.validateFormValues();
    return (
      <div>
        <Form>
          <div>
            <Row type='flex'>
              <Col span={8}>
                <Upload
                  fileList={fileList}
                  onRemove={this.clearFieldsAndFileData}
                  onChange={this.uploadFile}
                  beforeUpload={this.checkMultipleFileSelection}
                  {...this.uploadFileProps}>
                  <Button>
                    <Icon type='upload' /> Click to Upload Vendor File
              </Button>
                </Upload>
              </Col>
              <Col span={5} >
                <Switch
                  className="switch-black"
                  style={{
                    marginTop: '5px',
                    color: 'black'
                  }}
                  unCheckedChildren='Use File Name as PO #'
                  checkedChildren='Use File Name as PO #'
                  checked={isSwitched}
                  onChange={(isSwitched) => this.setState({ isSwitched })}
                  disabled={!disableSwitch}
                />
              </Col>
            </Row>
          </div>
          <div style={{ textAlign: 'center', marginTop: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ flexGrow: 1 }}>
                <h5>Identity Type <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('identityType')(
                    <Select placeholder='Select Identity type' getPopupContainer={trigger => trigger.parentNode}>
                      <Option value='asin' key='1'>ASIN</Option>
                      <Option value='upc' key='2'>UPC</Option>
                    </Select>
                  )}
                </Form.Item>
              </div>

              <div style={{ flexGrow: 1 }}>
                <h5>Identity Column <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('identityColumn')(
                    <Select
                      getPopupContainer={trigger => trigger.parentNode}
                      allowClear
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectIdentityColumn}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </div>

              <div style={{ flexGrow: 1 }}>
                <h5>Vendor UPC</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('vendorUpc')(
                    <Select
                      getPopupContainer={trigger => trigger.parentNode}
                      allowClear
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectUpcColumn}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </div>

              <div style={{ flexGrow: 1 }}>
                <h5>SellerSKU</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('sellerSku')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectSellerSku}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </div>

              <div style={{ flexGrow: 1 }}>
                <h5>Buy Qty (in Singles)</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('buyQuantity')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectBuyQuantity}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </div>

              <div style={{ flexGrow: 1 }}>
                <h5>Case Quantity</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('caseQuantity')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectCaseQuantity}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </div>

              <div style={{ flexGrow: 1 }}>
                <h5>Bundle Quantity <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('bundleQuantity')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectBundleQuantity}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </div>

            </div>
            <Row>
              <Col span={3}>
                <h5>Unit Cost <span style={{ color: 'red' }}>*</span></h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('unitCost')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectUnitCost}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>
              <Col span={3}>
                <h5>Ship Fee</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('shipFee')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectShipFee}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>
              <Col span={4}>
                <div style={{ display: "flex", justifyContent: "center" }}>
                  <h5>Vendor <span style={{ color: 'red' }}>*</span></h5>
                  <Tooltip title='Add a new vendor'>
                    <Button size="small" style={{ marginLeft: '1rem' }} onClick={() => this.setState({ isNewVendorModalOpen: true })} type='primary' icon='plus' />
                  </Tooltip>
                </div>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('vendorId')(
                    <Select
                      loading={fetching}
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      placeholder='Select Vendors' >
                      {vendorNamesList && vendorNamesList}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Vendor SKU</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('vendorSku')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectVendorSku}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Product Title</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('productTitle')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectProductTitle}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={3}>
                <h5>Min Price</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('minPrice')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectMinPrice}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={3}>
                <h5>Max Price</h5>
                <Form.Item style={{ width: '90%', marginBottom: '3px' }}>
                  {getFieldDecorator('maxPrice')(
                    <Select
                      allowClear
                      getPopupContainer={trigger => trigger.parentNode}
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectMaxPrice}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>
            </Row>
            <div style={{ textAlign: 'center' }}>
              <Form.Item>
                <Button
                  disabled={!isValid}
                  htmlType='submit'
                  icon='upload'
                  loading={fetchingForUploading}
                  onClick={this.handleSubmit}
                  type="primary">
                  {fetchingForUploading ? 'Uploading' : 'Upload'}
                </Button>
              </Form.Item>
            </div>
          </div>
        </Form>
      </div>
    );
  }

  displayUploadFormForPO = () => {
    return (
      <div>
        {this.renderUploadFormControls()}
      </div>
    );
  }

  createNewVendor = () => {
    const { newVendorName } = this.state;
    const { saveNewVendors, getVendors } = this.props;
    saveNewVendors(newVendorName).then(() => {
      this.setState({ isNewVendorModalOpen: false });
      getVendors()
    })
  }

  showVendorModal = () => {
    return (
      <Modal
        title='New Vendor'
        visible={this.state.isNewVendorModalOpen}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        onOk={this.createNewVendor}
        okText='Create'
        okButtonProps={(this.state.newVendorName && this.state.newVendorName.length) ? { disabled: false } : { disabled: true }}
        onCancel={() => this.setState({ isNewVendorModalOpen: false })}
        cancelText='Close'>
        <b><p>Name:</p></b>
        <Input onChange={(e) => this.setState({ newVendorName: e.target.value.trim() })}></Input>
      </Modal>
    )
  }

  render() {
    return (
      <div id='mainDivForUploadPurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Purchase Order'
        />
        <div style={{ height: 'calc(100% - 54px)' }}>
          <div style={{ height: '100%', marginTop: '10px', paddingLeft: '20px', paddingRight: '20px' }}>
            {this.renderContentForUploadPO()}
            {this.showVendorModal()}
          </div>
        </div>
      </div>
    );
  }
}

const uploadForm = Form.create({ name: 'upload_form' })(Grid);
export default uploadForm;



