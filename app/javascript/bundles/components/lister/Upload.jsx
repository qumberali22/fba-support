import React from 'react';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row } from 'antd';
import moment from 'moment';

import upload from '../../actions/utils/uploadJsonToS3';

const { Option } = Select;
message.config({ top: 60 });

class UploadForm extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: []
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

        if (!fileJson?.length) {
          notification.warning({
            top: 65,
            message: 'UPLOAD DROP SHIP FILE',
            duration: 7,
            description: 'Uploaded Drop Ship file contains no data !!'
          });
          this.clearFieldsAndFileData();
          return;
        }

        const fileColumns = Object.keys(fileJson[0]);
        this.setState({ fileColumns, fileData: fileJson });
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

  constructFileName = () => {
    const { currentUser } = this.props;
    const { id: userId } = currentUser;
    return `${userId}-lister-${moment().format('DDMMYYYY-HH:MM:SS')}.json`;
  }

  handleSubmit = (e) => {
    e.preventDefault();
    const { form, submitWalkmartFile, setFetching } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { fileData } = this.state;

        const dataToBeUploaded = fileData.map((data) => {
          const formattedObject = {};
          Object.entries(values).forEach(([key, value]) => {
            const [csvKey, csvValue] = Object.entries(data).find(([csvKey]) => value == csvKey);
            if (value == csvKey) {
              formattedObject[key] = csvValue;
            }
          });

          return formattedObject;
        });

        const filename = this.constructFileName();

        setFetching({ fetching: true });
        upload({
          name: filename,
          json: dataToBeUploaded,
          url: '/api/v2/file_uploads/presiged_url',
          onSuccess: ({ url }) => {
            submitWalkmartFile({ url }).then(({ isSuccess }) => {
              if (!isSuccess) return;
              this.clearFieldsAndFileData();
            })
          },
          onError: (data) => console.log('......', data)
        });

        if (error) {
          notification.error({
            message: 'Upload File',
            description: error,
            top: 65
          });
          return;
        }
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
    this.setState({ fileColumns: excludedList });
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
      { sourceUrl: 'https://www.amazon.com/dp/b07fz8s74r', destinationUrl: 'https://www.walmart.com/ip/REST-APIs-with-Django-eBook/895131492' },
    ];

    const headers = { sourceUrl: 'Source URL', destinationUrl: 'Destination URL' };

    downloadCsv(sampleList, headers, 'sample_lister_file.csv');
  };

  checkChange = (value) => {
    const { updateWalMartStatus, currentUser } = this.props || {};
    const { id } = currentUser || {}
    updateWalMartStatus(value, id);
  }

  render() {
    const { form, fetching } = this.props;
    const { fileList, fileColumns } = this.state;
    const { getFieldDecorator } = form;

    const columnOptions = fileColumns?.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>;
    });

    return (
      <div id='main-div-lister-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Lister'
        />
        <div style={{ height: 'calc(100% - 54px)', padding: '10px' }}>
          <div style={{ height: '10%' }}>
            <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
              <div>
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
                          <Icon type='upload' /> Click to Upload Lister File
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
                        <Col span={12}>
                          <h5>Source URL <span style={{ color: 'red' }}>*</span></h5>
                          <Form.Item style={{ width: '95%' }}>
                            {getFieldDecorator('sourceUrl', {
                              rules: [
                                {
                                  required: true,
                                  message: 'Please select source URL',
                                }
                              ]
                            })(
                              <Select
                                style={{ width: '100%' }}
                                allowClear
                                showSearch
                                optionFilterProp='children'
                                onChange={(columnName) => this.selectIdentifier(columnName, 'sourceUrl')}>
                                {columnOptions}
                              </Select>
                            )}
                          </Form.Item>
                        </Col>

                        <Col span={12}>
                          <h5>Destination URL <span style={{ color: 'red' }}>*</span></h5>
                          <Form.Item style={{ width: '95%' }}>
                            {getFieldDecorator('destinationUrl', {
                              rules: [
                                {
                                  required: true,
                                  message: 'Please select destination URL',
                                },
                              ]
                            })(
                              <Select
                                allowClear
                                showSearch
                                optionFilterProp='children'
                                onChange={(columnName) => this.selectIdentifier(columnName, 'destinationUrl')}>
                                {columnOptions}
                              </Select>
                            )}
                          </Form.Item>
                        </Col>

                      </Row>
                      <div style={{ textAlign: 'center' }}>
                        <Form.Item>
                          <Button
                            loading={fetching}
                            htmlType='submit'
                            icon='upload'
                            onClick={this.handleSubmit}
                            type="primary">
                              Upload Walmart File
                          </Button>
                        </Form.Item>
                      </div>
                    </Form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const wrappedUploadForm = Form.create({ name: 'upload_form' })(UploadForm);
export default wrappedUploadForm;



