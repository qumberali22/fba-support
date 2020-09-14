import React from 'react';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row } from 'antd';
import { isEmpty, trim } from 'lodash';
import moment from 'moment';

import WEBSITE_NAMES from '../../constants/dropShips';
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
    columnOptions: []
  }

  checkMultipleFileSelection = (file) => {
    const { fileList } = this.state;
    if (fileList && fileList.length){
      notification.error({
        message: 'Upload File',
        description: 'Only single file upload allowed',
        top: 65
      });
    }
    return false;
  }

  uploadFile = (info) =>{
    if (info.fileList.length <= 1){
      let fileList = [...info.fileList];
      fileList = fileList.splice(0,1);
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
    reader.onload = (({target}) => {
      const wb = XLSX.read(target.result, { type: 'binary', raw: true });
      wb.SheetNames.forEach((sheetName) => {
        const fileJson = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 2, defval: "" });
        if (fileJson && fileJson.length){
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
      fileList:[],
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
        const objectWithKeyFound = mappedList.find((obj) => {
          if (obj.fileColumn === rowKeys){
            return obj;
          }
        });
        if (objectWithKeyFound && objectWithKeyFound.actualKey) {
          const parsedColumnValue = this.parseFileData(objectWithKeyFound.actualKey, row[rowKeys]);
          formattedObject[objectWithKeyFound.actualKey] = parsedColumnValue;
        }
      };
      if ((!isEmpty(formattedObject)) && formattedObject.amazon_identifier && formattedObject.site_identifier){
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
      value = trim(value,'\\t');
      return value;
    }

    return parsedValue;
  }

  constructFileName = () => {
    const { currentUser } = this.props;
    const { id: userId } = currentUser;
    return `${userId}-dropship-${moment().format('DDMMYYYY-HH:MM:SS')}.json`;
  }

  insertSiteNameInUploadedData = (uploadedFileData, mappedList) => {
    const siteName = mappedList.find(({ actualKey }) => actualKey === 'site_name');
    return uploadedFileData.map((data) => {
      return {
        ...data,
        site_name: siteName.fileColumn
      };
    });
  }

  handleSubmit = (e) => {
    e.preventDefault();
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const mappedList = this.convertFormValuesIntoArray(values);
        const { fileData } = this.state;
        const { error, uploadedFileData } = this.createUploadedFileJSON(fileData, mappedList);
        const uploadedData = this.insertSiteNameInUploadedData(uploadedFileData, mappedList);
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
        uploadFileOnS3(uploadedData, fileName).then(() => {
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

  selectWebsiteColumn = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['site_name'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue){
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
    const formValue = formValuesHash['amazon_identifier'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue){
      excludedList.push(formValue);
    }
    this.setState({
      fileColumns: excludedList
    });
  }

  selectWebsiteIdentifier = (columnName) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { fileColumns } = this.state;
    const formValue = formValuesHash['site_identifier'];
    let excludedList = [];
    excludedList = fileColumns.filter((col) => col !== columnName);

    if (formValue){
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
      { amazonIdentifier: 'ZX-H3UR-I3W8', siteIdentifier: 'ZX-H3UR-I3W8-22' },
      { amazonIdentifier: 'zan-drymate-clning-pad-12x20-03-26-19', siteIdentifier: 'zan-drymate-clning-pad-12x20-03-26-19-22' },
      { amazonIdentifier: 'YT77347', siteIdentifier: 'YT77347-22' }
    ];

    const headers = { amazonIdentifier: 'SellerSku', siteName: 'Site Name', siteIdentifier: 'Site Identifier' };

    downloadCsv(sampleList, headers, 'sample_file.csv');
  };

  renderUploadFormControls = () => {
    const { form, dropShipUpload } = this.props;
    const { fetchingForUploading } = dropShipUpload;
    const { fileList, fileColumns } = this.state;
    const { getFieldDecorator } = form;

    const columnOptions = fileColumns && fileColumns.length && fileColumns.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>;
    });
    const columnOptionsForWebsites = WEBSITE_NAMES.map(({name, value}, index) => {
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
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Form layout='inline'>
            <Row>
              <Col span={8}>
                <h5>Amazon Seller SKU <span style={{color:'red'}}>*</span></h5>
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
                      onChange={this.selectSellerSku}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={8}>
                <h5>Website <span style={{color:'red'}}>*</span></h5>
                <Form.Item style={{ width: '95%' }}>
                  {getFieldDecorator('site_name', {
                    initialValue: 'vitaminWorld',
                    rules: [
                      {
                        required: true,
                        message: 'Please enter a website name',
                      },
                    ]
                  })(
                    <Select
                      disabled
                      allowClear
                      showSearch
                      optionFilterProp='children'
                      onChange={this.selectWebsiteColumn}>
                      {columnOptionsForWebsites}
                    </Select>
                  )}
                </Form.Item>
              </Col>

              <Col span={8}>
                <h5>Website Identifier <span style={{color:'red'}}>*</span></h5>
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
                      onChange={this.selectWebsiteIdentifier}>
                      {columnOptions}
                    </Select>
                  )}
                </Form.Item>
              </Col>
            </Row>
            <div style={{textAlign: 'center'}}>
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

  render() {
    return (
      <div id='mainDivForUploadPurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Drop Ship'
        />
        <div style={{ height: 'calc(100% - 54px)', padding: '10px' }}>
          <div style={{ height: '10%' }}>
            {this.renderContentForUploadDropShip()}
          </div>
        </div>
      </div>
    );
  }
}

const wrappedUploadForm = Form.create({ name: 'upload_form' })(UploadForm);
export default wrappedUploadForm;



