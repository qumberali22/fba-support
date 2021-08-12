import React, { Component } from 'react';
import { Upload, PageHeader, Form, Button, Icon, Row, Col, Select, Spin, Pagination, Input, Tooltip, message, notification, Tag } from 'antd'
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash';
import SuggestionModal from './SuggestionsModal';
import axios from 'axios';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';

const { Group } = Input;

let nodeToBeUpdated;
class ProfitableMatchesGrid extends Component {

  state = {
    uploadTypes: ['Walmart'],
    showSuggestionsModal: false,
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
    file_name: '',
  }

  componentDidMount() {
    const { getProfitableMatches, currentUser } = this.props;
    const { id } = currentUser || {};
    getProfitableMatches(id)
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

  showSuggestions = (matches) => {
    const { setSuggestionMatches } = this.props;
    if (matches || matches.length > 0) {
      setSuggestionMatches(matches)
      this.setState({ showSuggestionsModal: true })
    }
  }


  approved = (match_id, destination_identifier) => {
    const { approve, currentUser, getProfitableMatches } = this.props || {};
    const { id } = currentUser || {};
    approve({ match_id, id, destination_identifier }).then(({ payload }) => {
      if (payload) {
        const { returnedData } = payload || {};
        if (returnedData) {
          this.closeSuggestionModal();
          if (nodeToBeUpdated) {
            nodeToBeUpdated.data = returnedData;
            this.gridApi.redrawRows({
              rowNodes: [nodeToBeUpdated]
            })
          }
        }
      }
    })
  }

  disapprove = (match_id) => {
    const { disapprove, currentUser, getProfitableMatches } = this.props;
    const { id } = currentUser || {};
    disapprove({ match_id, id }).then(({ payload }) => {
      if (payload) {
        const { returnedData } = payload || {};
        if (returnedData) {
          this.closeSuggestionModal();
          getProfitableMatches(id)
        }
      }
    })
  }

  closeSuggestionModal = () => {
    const { clearSuggestionMatches } = this.props;
    clearSuggestionMatches()
    this.setState({ showSuggestionsModal: false })
  }

  columnDefinitions = [
    {
      headerName: 'UPC',
      field: 'upc',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Soucrce Type',
      field: 'source_type',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'

    },
    {
      headerName: 'Source Identifier',
      field: 'source_path',
      cellRendererFramework: ({ value, data }) => {
        const { source_identifier } = data || {}
        return value ? <a href={`${value}`} target={'_blank'}>{source_identifier}</a> : 'N/A'
      }
    },
    {
      headerName: 'Source Price',
      field: 'source_price',
      width: 120,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },

    {
      headerName: 'Destination Type',
      field: 'destination_type',
      width: 150,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Destination Identifier',
      field: 'destination_path',
      cellRendererFramework: ({ value, data }) => {
        const { destination_identifier } = data || {}
        return value ? <a href={`${value}`} target={'_blank'}>{destination_identifier}</a> : 'N/A'
      }
    },
    {
      headerName: 'Destination Price',
      field: 'destination_price',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Profitable',
      field: 'profitable',
      width: 120,
      cellRendererFramework: ({ value }) => value ? <div style={{ textAlign: 'center' }}><Icon type="check" /></div> : <div style={{ textAlign: 'center' }}><Icon type="close" /></div>
    },
    {
      headerName: 'Category',
      field: 'category',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Sub-Category',
      field: 'sub_category',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Actions',
      width: 200,
      sortable: false,
      pinned: 'right',
      cellRendererFramework: ({ node }) => {
        const { data } = node || {};
        const { id, destination_identifier, status, related_products } = data || {};
        const { matches } = related_products || {}
        if (status == 'PENDING') {
          return (
            <Group >
              <Tooltip title="Approve">
                <Button
                  type="success"
                  style={{ color: '#fff', background: '#52c41a', }}
                  onClick={() => { nodeToBeUpdated = node; return this.approved(id, destination_identifier, nodeToBeUpdated) }}
                  disabled={status === 'PENDING' ? false : true}
                  size="small"
                >
                  Approve
                </Button>
              </Tooltip>
              <Tooltip title="Disapprove">
                <Button
                  type="danger"
                  style={{ color: '#fff', background: '#FF4848', }}
                  onClick={() => {
                    nodeToBeUpdated = node;
                    return matches.length > 1 ? this.showSuggestions(matches) : this.disapprove(id)
                  }}
                  disabled={status === 'PENDING' ? false : true}
                  size="small"
                >
                  DisApprove
                </Button>
              </Tooltip>
            </Group>
          )
        } else if (status == 'APPROVED') {
          return <div>
            <Tag color="#52c41a">Approved</Tag>
          </div>
        } else if (status == "APPROVED BY SYSTEM") {
          return <div>
            <Tag color="#52c41a">APPROVED BY SYSTEM</Tag>
          </div>
        }else {
          return <div>
            <Tag color="#FF4848">Disapproved</Tag>
          </div>
        }
      }
    }
  ]

  onPageSizeChange = (current, per_page) => {
    const { changePageSize, changePage, getProfitableMatches, currentUser } = this.props;
    const { id } = currentUser || {}
    changePage(1);
    changePageSize(per_page);
    getProfitableMatches(id);

  }

  onPageChange = (pageNumber) => {
    const { changePage, getProfitableMatches, currentUser } = this.props;
    const { id } = currentUser || {}
    changePage(pageNumber);
    getProfitableMatches(id);
  }
  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  uploadFileProps = {
    name: 'file',
    accept: '.csv,.xls,.xlsx',
    headers: {
      authorization: 'authorization-text',
    }
  };

  generateUniqueIds = () => {
    const length = 8;
    const timestamp = +new Date;
    const timestampList = timestamp.toString();
    const parts = timestampList.split("").reverse();
    let id = "";

    for (let i = 0; i < length; ++i) {
      let index = Math.floor(Math.random() * ((parts.length - 1) - 0 + 1)) + 0;
      id += parts[index];
    }
    return id;
  }

  change = (info) => {
    if (info.fileList.length <= 1) {
      const file_id = this.generateUniqueIds();
      const file_name = info.file.name.split('.')
      let fileList = [...info.fileList];
      fileList = fileList.splice(0, 1);
      this.setState({ fileList, file_name: `lister_${file_name[0]}-${file_id}.json` });
      message.config({ top: 65 });
      this.fileUploadtoS3(fileList);
    }
  }

  fileUploadtoS3 = (uploadedFile) => {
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

  handleSubmit = (e) => {
    e.preventDefault();
    const { form, getPreSignedUrl, saveToDataBase, getProfitableMatches, currentUser } = this.props;
    const { validateFieldsAndScroll } = form;
    const { id } = currentUser;

    validateFieldsAndScroll((err, values) => {
      if (err) {
        return
      }
      const { fileData } = this.state;
      const { uploadType } = values || {};
      const items = fileData.map((url) => {
        const key = Object.keys(url);
        const sourceURL = url[key[0]];
        if (sourceURL.includes(`www.${uploadType.toLowerCase()}.com`)) {
          if (key[0].includes('Source')) {
            key[0] = 'souceURL'
          }
          return { sourceURL }
        }
      });
      const uploadedItems = items.filter(item => (item != undefined));
      const s = uploadedItems.reduce((item) => item != undefined ? item : null)
      if (s != null) {
        getPreSignedUrl(this.state.file_name, uploadedItems).then(({ url }) => {
          const preSignedUrl = url.split('?');
          saveToDataBase(preSignedUrl[0], uploadType).then(({ payload }) => {
            if (payload) {
              getProfitableMatches(id);
              this.clearFieldsAndFileData()
            }
          })
        })
      } else {
        notification.error({
          message: 'FILE UPLOAD FAIL',
          description: 'Please Provide the correct data',
          top: 65
        })
      }
    })
  }

  refreshGrid = () => {
    const { getProfitableMatches, currentUser } = this.props;
    const { id } = currentUser || {};
    getProfitableMatches(id)
  }

  downloadSampleFile = () => {
    const sampleList = [
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' },
      { sourceUrl: 'https://www.walmart.com/ip/Werther-s-Original-Hard-Candies-5-5-oz-bag/947238197' }
    ];

    const headers = { sourceUrl: 'Source Url' };

    downloadCsv(sampleList, headers, 'sample_profitable_file.csv');
  }


  setKeywordFilter = _.debounce(({ target: { value } }) => {
    const { keywordFilter, getProfitableMatches, currentUser, changePage } = this.props;
    const { id } = currentUser || {};
    keywordFilter(value);
    changePage(1)
    getProfitableMatches(id)
  }, 500)

  render() {
    const { showSuggestionsModal } = this.state;
    const { form, fetching, pagination, total, gridData, uploadingToS3 } = this.props;
    const { getFieldDecorator } = form;
    const columnOptions = this.state.uploadTypes.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>;
    });

    return (
      <div id="profit-able-matches" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title="Profitable Matches"
        />
        <div style={{ padding: '10px' }}>
          <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
            <div style={{ display: "flex", justifyContent: 'flex-end' }}>
              <Button type="primary" onClick={this.downloadSampleFile}>
                <Icon type='download' /> Download Sample File
            </Button>
            </div>
            <Row style={{ paddingTop: '5px' }}>
              <Spin tip="Loading ..." spinning={uploadingToS3}>
                <Form>
                  <Col span={3}>
                    <Form.Item className="form.item" style={{ width: '100%' }}>
                      <Upload className="upload" onChange={this.change} fileList={this.state.fileList} {...this.uploadFileProps} beforeUpload={() => false}>
                        <Button style={{ textAlign: 'center', width: 'inherit' }}>
                          <Icon type='upload' /> Upload File
                      </Button>
                      </Upload>
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item style={{ width: '100%' }}>
                      {getFieldDecorator('uploadType', {
                        rules: [
                          {
                            required: true,
                            message: 'Please select Upload Type',
                          }
                        ]
                      })(
                        <Select
                          style={{ width: '100%', marginLeft: '10px' }}
                          allowClear
                          showSearch
                          optionFilterProp='children'
                          placeholder="SourceUrl"
                          getPopupContainer={trigger => trigger.parentNode}
                        >
                          {columnOptions}
                        </Select>
                      )}
                    </Form.Item>
                  </Col>
                  <Col span={6}>
                    <Form.Item>
                      <Button
                        style={{ float: 'right', clear: 'both', width: '80%', marginTop: '4px' }}
                        htmlType='submit'
                        icon='upload'
                        onClick={this.handleSubmit}
                        type="primary">
                        Submit
                    </Button>
                    </Form.Item>
                  </Col>
                </Form>
              </Spin>
            </Row>
          </div>
        </div>
        <div style={{ marginTop: 5, display: 'flex', justifyContent: 'flex-end' }}>
          <Input
            placeholder="Search Source Identifier"
            style={{ width: '20rem', marginRight: 20 }}
            onChange={(e) => {
              e.persist();
              this.setKeywordFilter(e)
            }}
          />
        </div>
        <div style={{ height: 'calc(100% - 250px)' }}>
          <Spin tip="Loading ....." spinning={fetching} size="large">
            <div className="ag-theme-balham" style={{ height: '100%', padding: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={true}
                animateRows={true}
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={gridData}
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
        </div>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '23px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pagination.page_num}
                defaultPageSize={pagination.per_page ? pagination.per_page : 25}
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
        <SuggestionModal
          showSuggestionsModal={showSuggestionsModal}
          closeSuggestionModal={this.closeSuggestionModal}
          approved={this.approved}
          disapproved={this.disapprove}
          {...this.props}
          {...this.state}
        />
      </div>
    )
  }
}

export default Form.create({ name: 'ProfitableMatches' })(ProfitableMatchesGrid);
