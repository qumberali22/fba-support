import React from 'react';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row, Spin, Pagination, Tooltip, Input } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash'
import moment from 'moment';

const { Option } = Select;
const { Group } = Input;
message.config({ top: 60 });

class UploadForm extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
    source_type: ['Walmart', 'Amazon'],
  }
  componentDidMount() {
    const { getDataForGrid, currentUser } = this.props || {};
    const { id } = currentUser || {};
    getDataForGrid(id);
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
        const { destinationUrl, sourceUrl, destination_type, source_type } = values || {};
        const something = {
          destinationUrl,
          sourceUrl
        }

        const dataToBeUploaded = fileData.map((data) => {
          const formattedObject = {};
          Object.entries(something).forEach(([key, value]) => {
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
            submitWalkmartFile({ url, source_type, destination_type }).then(({ isSuccess }) => {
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
  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }
  defaultColDef = {
    resizable: true
  }

  formatAmount = (amount) => {
    let value = 'N/A';
    if (amount || amount === 0) {
      value = round(amount, 2).toFixed(2);
      value = `$${value}`;
    }
    return value;
  }

  removeItem = (listing_sku, userId) => {
    const { deleteItem, getDataForGrid } = this.props || {}
    deleteItem(listing_sku, userId).then(() => {
      getDataForGrid()
    })
  }

  columnDefinitions = [
    {
      headerName: 'Id',
      field: 'id',
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'

    },
    {
      headerName: 'Listing Sku',
      field: "listing_sku",
      width: 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Soucrce Identifier',
      field: 'source_identifier',
      width: 150,
      cellRendererFramework: ({ value, data }) => {
        const { source_path } = data || {};
        return value ? <a href={source_path} target='_blank'>{value}</a> : 'N/A'
      }

    },
    {
      headerName: 'Destination Identifier',
      field: 'destination_identifier',
      width: 150,
      cellRendererFramework: ({ value, data }) => {
        const { destination_path } = data || {};
        return value ? <a href={destination_path} target='_blank'>{value}</a> : 'N/A'
      }
    },
    {
      headerName: 'Source Price',
      field: 'source_price',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Destination Price',
      field: 'destination_price',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Source Title',
      field: 'source_title',
      // width : 120,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Destination Title',
      field: 'destination_title',
      // width : '',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Actions',
      width: 100,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ node }) => {
        const { currentUser } = this.props || {};
        const { id } = currentUser || {};
        const { data } = node || {};
        const { listing_sku } = data || {};
        return (
          <Group>
            <Tooltip title="Remove Icon">
              <Button
                size="small"
                onClick={() => this.removeItem(listing_sku, id)}
              >
                <Icon type='delete' />
              </Button>
            </Tooltip>
          </Group>
        )
      }

    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { setPerPage, getDataForGrid, currentUser } = this.props;
    const { id } = currentUser || {};
    setPerPage(per_page);
    getDataForGrid(id);
  }
  onPageChange = (pageNumber) => {
    const { setPageNum, getDataForGrid, currentUser } = this.props;
    const { id } = currentUser || {};
    setPageNum(pageNumber);
    getDataForGrid(id)
  }

  refreshGrid = () => {
    const { getDataForGrid, currentUser, setPageNum } = this.props || {};
    const { id } = currentUser || {};
    setPageNum(1);
    getDataForGrid(id)
  }

  changeSourceTypeHandler = (columnName, mappingKey) => {
    const { form } = this.props;
    const formValuesHash = form.getFieldsValue();
    const { source_type } = this.state;
    const formValue = formValuesHash[mappingKey];
    let excludedList = [];
    excludedList = source_type.filter((col) => col !== columnName);

    if (formValue) {
      excludedList.push(formValue);
    }
    this.setState({ source_type: excludedList });
  }

  render() {
    const { form, fetching, pagination, total, currentUser, profitableProducts } = this.props;
    const { per_page, page_num } = pagination || {};
    const { id } = currentUser || {};
    const { fileList, fileColumns, source_type } = this.state;
    const { getFieldDecorator } = form;

    const columnOptions = fileColumns?.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>;
    });

    const source_type_columns = source_type.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>
    })

    return (
      <div id='main-div-lister-upload' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Lister'
        />
        <div style={{ padding: '10px' }}>
          <div >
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
                        {/* <Col span={6}>
                          <h5>Source Type <span style={{ color: 'red' }}>*</span></h5>
                          <Form.Item style={{ width: '95%' }}>
                            {
                              getFieldDecorator('source_type', {
                                rules: [
                                  {
                                    required: true,
                                    message: 'Please select the Source Type'
                                  }
                                ]
                              })(
                                <Select
                                  allowClear
                                  showSearch
                                  optionFilterProp='children'
                                  onChange={(columnName) => this.changeSourceTypeHandler(columnName, 'source_type')}
                                >
                                  {source_type_columns}
                                </Select>
                              )
                            }
                          </Form.Item>
                        </Col>
                        <Col span={6}>
                          <h5>Destination Type <span style={{ color: 'red' }}>*</span></h5>
                          <Form.Item style={{ width: '95%' }}>
                            {
                              getFieldDecorator('destination_type', {
                                rules: [
                                  {
                                    required: true,
                                    message: 'Please select the Destination Type'
                                  }
                                ],

                              })(
                                <Select
                                  allowClear
                                  showSearch
                                  optionFilterProp='children'
                                  onChange={(columnName) => this.selectIdentifier(columnName, 'destination_type')}
                                >
                                  {source_type_columns}
                                </Select>
                              )
                            }
                          </Form.Item>
                        </Col> */}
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
        <div style={{ height: 'calc(100% - 54px - 32px - 196px )', margin: '10px' }}>
          <Spin tip="Loading ..." spinning={fetching}>
            <div className="ag-theme-balham" style={{ height: '100%', pading: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={false}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={profitableProducts}
                rowHeight={30}
                enableCellTextSelection={true}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
              />
            </div>
          </Spin>
          <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
            <Row gutter={24}>
              <Col span={22}>
                <Pagination
                  style={{ float: 'right' }}
                  current={page_num}
                  defaultPageSize={per_page ? per_page : 25}
                  pageSizeOptions={['25', '50', '100']}
                  showSizeChanger
                  onShowSizeChange={this.onPageSizeChange}
                  showQuickJumper
                  total={total}
                  onChange={this.onPageChange}
                  showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
                />
              </Col>
              <Col span={1}>
                <div>
                  <Button onClick={this.refreshGrid} key='2' type='primary' icon='reload'></Button>
                </div>
              </Col>
            </Row>
          </div>
        </div>
      </div>
    );
  }
}

const wrappedUploadForm = Form.create({ name: 'upload_form' })(UploadForm);
export default wrappedUploadForm;



