import React from 'react';
import XLSX from 'xlsx';
import downloadCsv from 'download-csv';
import { notification, Form, Button, Select, PageHeader, Upload, message, Icon, Col, Row, Spin, Pagination, Tooltip, Input, Switch, Popconfirm, Modal } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import { round } from 'lodash'
import moment from 'moment';
import RemoveItemModal from './RemoveItemModal.jsx';
import DimensionsModal from './DimensionsModal.jsx';
import MissingProductsModal from './MissingProductsModal.jsx'
import SourceModal from './SourceModal.jsx'

import upload from '../../actions/utils/uploadJsonToS3';

const { Option } = Select;
const { Group } = Input;
const { confirm } = Modal;
message.config({ top: 60 });

class UploadForm extends React.Component {
  state = {
    fileList: [],
    uploadedFileData: [],
    fileColumns: [],
    fileData: [],
    columnOptions: [],
    source_type: ['Walmart', 'Amazon'],
    openRemoveModal: false,
    selectedListingSku: '',
    selectedUserId: '',
    twoLevelDropshippingRows: [],
    openDimensionModal: false,
    selectedNode: {},
    openMissingProductsModal: false,
    isAddSourceModalVisible: false,
    currentSupplier: 'Amazon',
    currentListingType: 'Walmart'
  }

  componentDidMount() {
    const { getDataForGrid, currentUser, getSuppliers } = this.props || {};
    const { id, cunsumer_key, walmart_consumer_key: client_id } = currentUser || {};
    getDataForGrid(id);
    getSuppliers();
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
    const { form, submitWalkmartFile, setFetching, is_listing, currentUser } = this.props;
    const { email } = currentUser || {}
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { fileData } = this.state;
        let dataToBeUploaded;
        dataToBeUploaded = fileData.map((data) => {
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
          url: '/api/v2/file_uploads/presigned_url_for_lister',
          onSuccess: ({ url }) => {
            submitWalkmartFile({ url, is_listing, email }).then(({ isSuccess }) => {
              if (!isSuccess) return;
              this.clearFieldsAndFileData();
            })
          },
          onError: (data) => {
            setFetching({ fetching: false })
          }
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
    const { is_listing } = this.props;
    let sampleList, headers;
    if (is_listing) {
      sampleList = [
        { sourceUrl: 'https://www.amazon.com/dp/b07fz8s74r', destinationUrl: 'https://www.walmart.com/ip/REST-APIs-with-Django-eBook/895131492', bundleQuantity: 1 },
      ];

      headers = { sourceUrl: 'Source URL', destinationUrl: 'Destination URL', bundleQuantity: 'Bundle Quantity' };
    } else {
      sampleList = [
        {
          sku: 'SKU_WM_123_TEST'
        },
        {
          sku: 'SKU_WM_1234_TEST'
        },
        {
          sku: 'SKU_WM_12345_TEST'
        },
        {
          sku: 'SKU_WM_123456_TEST'
        },
      ];
      headers = {
        sku: 'sku'
      }
    }
    downloadCsv(sampleList, headers, 'sample_lister_file.csv');
  };

  checkChange = (value) => {
    const { updateUser, currentUser } = this.props || {};
    const { id } = currentUser || {}
    updateUser('is_walmart_plus_account', value, id);
  }
  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }
  defaultColDef = {
    resizable: true,
    singleClickEdit: true,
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
    const { getReasonSuggestions } = this.props || {}
    getReasonSuggestions().then((res) => {
      const { payload } = res || {};
      if (payload) {
        this.setState({ openRemoveModal: true, selectedListingSku: listing_sku, selectedUserId: userId });
      }
    })
  }
  closeModal = () => {
    this.setState({ openRemoveModal: false })
  }

  setSourceModalOpen = (node) => {
    this.setState({ isAddSourceModalVisible: true, selectedNode: node });
  }

  bundleQuantitySetter = (params) => {
    const { updateSupplierListing, currentUser: { id: saleSupportUserId } } = this.props;
    console.log("🚀 ~ file: Upload.jsx ~ line 258 ~ UploadForm ~ currentUser", saleSupportUserId)
    let { newValue, oldValue, node, column } = params;
    let isValueChanged = false;
    if (newValue) {
      newValue = parseInt(newValue);
      oldValue = parseInt(oldValue);
      if (newValue > 0 && newValue !== oldValue) {
        console.log("🚀 ~ file: Upload.jsx ~ line 265 ~ UploadForm ~ newValue", newValue)
        confirm({
          title: 'Are you sure you want to update this Bundle Quantity?',
          okText: 'Yes',
          cancelText: 'No',
          onOk() {
            isValueChanged = true;
  
            const { colDef } = column;
            const { headerName, field } = colDef
            console.log("🚀 ~ file: Upload.jsx ~ line 273 ~ UploadForm ~ onOk ~ field", field)
            const { id } = params.data;
            console.log("🚀 ~ file: Upload.jsx ~ line 275 ~ UploadForm ~ onOk ~ id", id)
            // updateSupplierListing({
            //   id,
            //   saleSupportUserId,
            //   field,
            //   value: newValue
            // }).then(({ payload }) => {
            //   if (payload) {
            //     const { bundle_quantity } = payload
            //     node.data.bundle_quantity = bundle_quantity;
            //     gridApi.redrawRows({
            //       rowNodes: [node]
            //     });
            //   }
            // });
          }
        });
      }
    }
    return isValueChanged;
  }

  columnDefinitions = [
    {
      headerName: '',
      width: 35,
      headerCheckboxSelection: false,
      checkboxSelection: true,
      // cellRendererFramework: ({ data }) => {
      //   const { fetch_dimension } = data || {}
      //   const { itemHeight, itemLength, itemWidth, itemWeight } = fetch_dimension || {};
      //   if ((!itemHeight && !itemLength && !itemWidth) || !(itemWeight)) {
      //     return (<Tooltip title="something else">
      //       <Button
      //         type="primary"
      //       />
      //     </Tooltip>)
      //   }
      //   return <div>""</div>
      // }
    },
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
      headerName: 'Source Identifier',
      field: 'source_identifier',
      width: 150,
      cellRendererFramework: ({ value, data, node }) => {
        const { source_path } = data || {};
        return value ? <a href={source_path} target='_blank'>{value}</a> : <a onClick={() => this.setSourceModalOpen(node)}>Add Source</a>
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
      headerName: 'Bundle Quantity',
      field: 'custom_bundle_quantity',
      width: 140,
      // cellRenderer: ({ value }) => value ? value : 'N/A',
      editable: true,
      cellRendererFramework: ({ value }) => {
        if (value) {
          value = parseInt(value)
        }
        return (
          <div>
            <Icon type="edit" style={{ float: 'right', fontSize: '16px', marginTop: '5px', marginRight: 10 }} />
            {(value && value > 0) ? value : 'N/A'}
          </div>
        );
      },
      valueSetter: (params) => this.bundleQuantitySetter(params)
    },
    {
      headerName: 'Refreshed At',
      field: 'supplier_refresh_time',
      width: 150,
      cellRenderer: ({ value }) => value ? moment(value).format('DD, MMM YYYY, h A') : 'N/A'
    },
    {
      headerName: 'Source Price',
      field: 'source_price',
      width: 120,
      headerTooltip: '(Unit Price * Bundle Quantity)',
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Destination Price',
      field: 'destination_price',
      width: 130,
      cellRenderer: ({ value }) => this.formatAmount(value)
    },
    {
      headerName: 'Two Level Shipping Price',
      field: 'two_level_shipping_price',
      width: 150,
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Warehouse Packaging Fees',
      field: 'warehouse_packaging_fees',
      width: 150,
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Tax',
      field: 'tax_price',
      width: 100,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Total Cost',
      field: 'repricer_price',
      width: 130,
      headerTooltip: '(Price Submitted to Repricer)',
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Listing Price',
      field: 'listing_price',
      width: 130,
      headerTooltip: '(Approximate listing price)',
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Shipping Price',
      field: 'shipping_price',
      width: 130,
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Source Title',
      field: 'source_title',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Destination Title',
      field: 'destination_title',
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Listing Status',
      field: 'listing_status',
      width: 130,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Listing Error Message',
      field: 'error_message',
      width: 170,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Reason',
      field: 'retire_reason',
      width: 140,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: 'Brand',
      field: 'brand',
      width: 140,
      cellRenderer: ({ value }) => value ? value : 'N/A'
    },
    {
      headerName: '2-STEP Shipping',
      field: 'two_level_dropshipping',
      width: 180,
      cellRenderer: ({ value }) => {
        if (value) {
          return 'Enable'
        } else {
          return 'Disable'
        }
      }
    },
    {
      headerName: 'Dimensions',
      children: [
        {
          headerName: 'Length',
          field: 'fetch_dimension.item_length',
          width: 110,
          cellRenderer: ({ value, data }) => {
            const { fetch_dimension } = data || {}
            const { length_unit } = fetch_dimension || {}
            if (value) {
              return `${value}${length_unit}`
            }
            return ''
          }
        },
        {
          headerName: 'Width',
          field: 'fetch_dimension.item_width',
          width: 110,
          cellRenderer: ({ value, data }) => {
            const { fetch_dimension } = data || {}
            const { width_unit } = fetch_dimension || {}
            if (value) {
              return `${value}${width_unit}`
            }
            return ''
          },
        },
        {
          headerName: 'Height',
          field: 'fetch_dimension.item_height',
          width: 110,
          cellRenderer: ({ value, data }) => {
            const { fetch_dimension } = data || {}
            const { height_unit } = fetch_dimension || {}
            if (value) {
              return `${value}${height_unit}`
            }
            return ''
          }
        },
        {
          headerName: 'Weight',
          field: 'fetch_dimension.item_weight',
          width: 110,
          cellRenderer: ({ value, data }) => {
            const { fetch_dimension } = data || {}
            const { weight_unit } = fetch_dimension || {}
            if (value) {
              return `${value}${weight_unit}`
            }
            return ''
          },
        }
      ]
    },
    {
      headerName: 'Stock',
      field: 'active_stock',
      width: 110,
      cellRenderer: ({ value }) => value
    },
    {
      headerName: 'Update Manual Refreshing',
      field: 'manual_refreshing_status',
      width: 150,
      pinned: 'right',
      headerTooltip: "Update Manual Refreshing",
      cellRendererFramework: ({ node }) => {
        const { currentUser, updateManualRefreshingStatus } = this.props || {};
        const { walmart_consumer_key: client_id } = currentUser || {};
        const { data } = node || {};
        const { manual_refreshing_status, listing_sku: sku, platform_name: supplier_name } = data || {};
        let nodeToBeUpdated = node;

        return (
          <Switch
            style={{ margin: '0px 8px' }}
            unCheckedChildren=''
            checkedChildren=''
            defaultChecked={manual_refreshing_status}
            onChange={(value) => {
              updateManualRefreshingStatus({ client_id, sku, supplier_name, enable_manual_refresher: value }).then(() => {
                nodeToBeUpdated.data.manual_refreshing_status = value;
                this.gridApi.redrawRows({
                  rowNodes: [nodeToBeUpdated]
                });
              });
            }}
          />
        )
      }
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
        const { listing_sku, listing_status, is_match_valid, dimensions_exist } = data || {};
        return (
          <Group>
            {
              (is_match_valid == true) ?
                <Tooltip title="Remove Item">
                  <Button
                    size="small"
                    onClick={() => this.removeItem(listing_sku, id)}
                  >
                    <Icon type='delete' />
                  </Button>
                </Tooltip> : null
            }
            <Tooltip title={!dimensions_exist ? 'Please Add Dimensions' : "Edit Dimensions"}>
              <Button
                size="small"
                icon="edit"
                style={!dimensions_exist ? { color: 'red' } : {}}
                type={!dimensions_exist && 'danger'}
                onClick={() => this.openDimensionsModal(node)}
              />
            </Tooltip>
          </Group>
        )
      }

    }
  ]

  openDimensionsModal = (node) => {
    this.setState({ openDimensionModal: true, selectedNode: node });
  }

  closeDimensionsModal = () => {
    this.setState({ openDimensionModal: false });
  }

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

  setKeywordFilter = _.debounce(({ target: { value } }) => {
    const { keywordFilter, getDataForGrid, setPageNum, currentUser } = this.props;
    const { id } = currentUser || {};
    keywordFilter(value);
    setPageNum(1)
    getDataForGrid(id)
  }, 500);

  exportRecordsHandler = () => {
    const { getListingReport, currentUser } = this.props || {};
    const { id } = currentUser || {}
    getListingReport({ userId: id })
  }

  supplierChangeHandler = (value) => {
    const { supplierFilter, setPageNum, getDataForGrid, currentUser, listingTypeFilter } = this.props || {}
    const { id } = currentUser || {}
    const { currentListingType } = this.state;

    if (value === 'Amazon' && currentListingType === 'Amazon') {
      this.columnApi?.setColumnVisible('manual_refreshing_status', true);
      this.setState({ currentListingType: 'Walmart' });
      listingTypeFilter('Walmart');
    }
    else if (value === 'Walmart' && currentListingType === 'Walmart') {
      this.columnApi?.setColumnVisible('manual_refreshing_status', false);
      this.setState({ currentListingType: 'Amazon' });
      listingTypeFilter('Amazon');
    }

    this.setState({ currentSupplier: value });
    supplierFilter(value)
    setPageNum(1)
    getDataForGrid(id)
  }

  handleRowSelected = () => {
    const selectedUserIdList = [];
    const rows = this.gridApi.getSelectedRows();
    rows.length > 0 && rows.forEach((data) => {
      selectedUserIdList.push(data)
    });

    this.setState({ twoLevelDropshippingRows: selectedUserIdList });
  }

  twoLevelDropShippingHandler = ({ actionValue }) => {
    const { dropShippingVerificationHandler, currentUser, getDataForGrid } = this.props || {};
    const { cunsumer_key, id } = currentUser || {}
    const { twoLevelDropshippingRows } = this.state
    dropShippingVerificationHandler({ matching_ids_arr: twoLevelDropshippingRows, actionValue, client_id: cunsumer_key }).then(() => {
      getDataForGrid(id);
    })
    this.setState({ twoLevelDropshippingRows: [] })
    this.gridApi.deselectAll();
  }


  rowClassRules = ({ data }) => {
    const { fetch_dimension } = data || {}
    const { item_weight, item_height, item_width, item_length } = fetch_dimension || {};
    if (!item_height && !item_width && !item_length) {
      if (item_weight) {
        return '';
      } else {
        return 'affiliated-row';
      }
    } else if (item_height && item_width && item_length) {
      return ''
    } else if (!item_weight) {
      return 'affiliated-row'
    }
    return '';
  }

  missingProductsModalHandler = ({ value }) => {
    if (!value) {
      const { clearFields } = this.props
      clearFields()
    }
    this.setState({ openMissingProductsModal: value })
  }

  handleListingType = (value) => {
    const { listingTypeFilter, setPageNum, getDataForGrid, currentUser, supplierFilter } = this.props || {};
    const { id } = currentUser || {};
    const { currentSupplier } = this.state;

    if (value === 'Amazon' && currentSupplier === 'Amazon') {
      this.columnApi?.setColumnVisible('manual_refreshing_status', false);
      this.setState({ currentSupplier: 'Walmart' });
      supplierFilter('Walmart');
    }
    else if (value === 'Walmart' && currentSupplier === 'Walmart') {
      this.columnApi?.setColumnVisible('manual_refreshing_status', true);
      this.setState({ currentSupplier: 'Amazon' });
      supplierFilter('Amazon');
    }

    this.setState({ currentListingType: value });
    listingTypeFilter(value);
    setPageNum(1);
    getDataForGrid(id);
  }

  render() {
    const { form, fetching, pagination, total, currentUser, profitableProducts, is_listing, setListingToggleValue, loadingExportButton, suppliers, vacation_mode, fetching_vacation_mode, account_manual_refreshing_status, fetching_account_manual_refreshing_status, getSourceDimensions, source_loading, packageDimensions, updateSupplierDetails, supplier_loading, getDataForGrid } = this.props;
    const { per_page, page_num } = pagination || {};
    const { id, walmart_consumer_key: client_id } = currentUser || {};
    const { fileList, fileColumns, source_type, twoLevelDropshippingRows, isAddSourceModalVisible, currentListingType, currentSupplier, openDimensionModal } = this.state;
    const { getFieldDecorator } = form;
    const activeStyle = { backgroundColor: '#23b7e5', color: 'white' };

    const columnOptions = fileColumns?.map((column, index) => {
      return <Option value={column} key={index}>{column}</Option>;
    });

    const suppliers_data = suppliers?.map(({ name }, index) => {
      return <Option value={name} key={index}>{name}</Option>
    })
    return (
      <div id='main-div-lister-upload' style={{ height: '100%', marginLeft: '-8px', marginRight: '-8px' }}>
        <div style={{ padding: '10px' }}>
          <div >
            <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
              <div>
                <div>
                  <div style={{ position: 'relative', clear: 'both' }}>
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
                    <Switch
                      checkedChildren="Listing"
                      unCheckedChildren="Retire"
                      defaultChecked={is_listing}
                      style={{ float: 'right', marginTop: '-2.5rem', marginRight: '1rem' }}
                      onChange={(val) => setListingToggleValue({ val, type: 'listing' })}
                    />
                  </div>
                  <div style={{ textAlign: 'center', marginTop: '20px' }}>
                    <Form layout='inline'>
                      {is_listing ?
                        <Row>
                          <Col span={8}>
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
                                  getPopupContainer={trigger => trigger.parentNode}
                                  allowClear
                                  showSearch
                                  optionFilterProp='children'
                                  onChange={(columnName) => this.selectIdentifier(columnName, 'sourceUrl')}>
                                  {columnOptions}
                                </Select>
                              )}
                            </Form.Item>
                          </Col>

                          <Col span={8}>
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
                                  getPopupContainer={trigger => trigger.parentNode}
                                  showSearch
                                  optionFilterProp='children'
                                  onChange={(columnName) => this.selectIdentifier(columnName, 'destinationUrl')}>
                                  {columnOptions}
                                </Select>
                              )}
                            </Form.Item>
                          </Col>

                          <Col span={8}>
                            <h5>Bundle Quantity <span style={{ color: 'red' }}>*</span></h5>
                            <Form.Item style={{ width: '95%' }}>
                              {getFieldDecorator('bundleQuantity', {
                                rules: [
                                  {
                                    required: true,
                                    message: 'Please select bundle quantity',
                                  },
                                ]
                              })(
                                <Select
                                  allowClear
                                  getPopupContainer={trigger => trigger.parentNode}
                                  showSearch
                                  optionFilterProp='children'
                                  onChange={(columnName) => this.selectIdentifier(columnName, 'bundleQuantity')}>
                                  {columnOptions}
                                </Select>
                              )}
                            </Form.Item>
                          </Col>
                        </Row>
                        :
                        <Col span={24}>
                          {/* <h5>Choose the Field<span style={{ color: 'red' }}>*</span></h5> */}
                          <Form.Item style={{ width: '100%' }}>
                            {
                              getFieldDecorator('sku', {
                                rules: [
                                  {
                                    required: true,
                                    message: 'Please Select the Retire Field'
                                  }
                                ]
                              })(
                                <Select
                                  allowClear
                                  getPopupContainer={trigger => trigger.parentNode}
                                  showSearch
                                  optionFilterProp='children'
                                  onChange={(columnName) => this.selectIdentifier(columnName, 'retireField')}
                                  placeholder="Select the Sku Field"
                                >
                                  {columnOptions}
                                </Select>
                              )
                            }
                          </Form.Item>
                        </Col>
                      }
                      <div style={{ textAlign: 'center' }}>
                        <Form.Item>
                          <Button
                            loading={fetching}
                            htmlType='submit'
                            icon='upload'
                            onClick={this.handleSubmit}
                            type="primary">
                            Upload File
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
        <div style={{ marginTop: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ marginLeft: '10px'}}>
            <Button.Group style={{marginRight: '10px'}} value='Amazon' onClick={(e) => this.handleListingType(e.target.value)}>
              <Button style={currentListingType === 'Amazon' ? activeStyle : {}} value='Amazon'>Amazon</Button>
              <Button style={currentListingType === 'Walmart' ? activeStyle : {}} value='Walmart'>Walmart</Button>
            </Button.Group>
          </div>
          <div style={{marginTop: '5px', display: 'flex'}}>
            <p style={{ fontWeight: 'bolder', margin: 'auto 10px auto 2px', padding: 0 }}>Supplier: </p>
            <Select
              key="supplier"
              getPopupContainer={trigger => trigger.parentNode}
              placeholder="Select Supplier"
              style={{ width: '15rem', paddingRight: '5px' }}
              showSearch
              value={currentSupplier}
              onChange={this.supplierChangeHandler}
            >
              {suppliers_data}
            </Select>
            <Popconfirm
              disabled={!twoLevelDropshippingRows.length || fetching}
              placement="bottomLeft"
              title="Are You Sure you want to enable warehouse Shipping"
              okText='Yes'
              cancelText='No'
              onConfirm={() => this.twoLevelDropShippingHandler({ actionValue: true })}
            >
              <Tooltip title={twoLevelDropshippingRows.length ? '' : 'Select At Least one Row'}>
                <Button
                  type="primary"
                  style={{ marginRight: '0.4rem' }}
                  disabled={!twoLevelDropshippingRows.length || fetching}
                >
                  Enable 2-STEP Shipping
                </Button>
              </Tooltip>
            </Popconfirm>

            <Popconfirm
              disabled={!twoLevelDropshippingRows.length || fetching}
              placement="bottomLeft"
              title="Are You Sure you want to disable warehouse Shipping"
              okText='Yes'
              cancelText='No'
              onConfirm={() => this.twoLevelDropShippingHandler({ actionValue: false })}
            >
              <Tooltip title={twoLevelDropshippingRows.length ? '' : 'Select At Least one Row'}>
                <Button
                  type="primary"
                  style={{ marginRight: '0.4rem' }}
                  disabled={!twoLevelDropshippingRows.length || fetching}
                >
                  Disable 2-STEP Shipping
                </Button>
              </Tooltip>
            </Popconfirm>

            <Input
              suffix={
                <Tooltip title="Sku/Source Identifier/Destination Identifier">
                  <Icon type="question-circle" />
                </Tooltip>
              }
              placeholder="Search Keyword"
              style={{ width: '20rem', marginRight: '5px' }}
              onChange={(e) => {
                e.persist();
                this.setKeywordFilter(e)
              }}
            />
            <Tooltip title="Export as xlsx">
              <Button
                type="primary"
                style={{ marginRight: '11px' }}
                loading={loadingExportButton}
                onClick={() => this.exportRecordsHandler()}
              >
                Export Listing
              </Button>

            </Tooltip>
          </div>
        </div>
        <div style={{ height: `calc(100% - 54px - 32px - 196px - ${fileList?.length ? '30px' : '0px'})`, margin: '10px' }}>
          <Spin tip="Loading ..." spinning={fetching}>
            <div className="ag-theme-balham" style={{ height: '100%', pading: '10px' }}>
              <AgGridReact
                reactNext={true}
                onGridReady={this.gridReady}
                deltaRowDataMode={false}
                animateRows={true}
                rowSelection='multiple'
                defaultColDef={this.defaultColDef}
                columnDefs={this.columnDefinitions}
                rowData={profitableProducts}
                rowHeight={30}
                getRowNodeId={({ id }) => id}
                pagination={false}
                suppressRowClickSelection={true}
                suppressPaginationPanel={true}
                suppressScrollOnNewData={true}
                rowMultiSelectWithClick={true}
                onSelectionChanged={this.handleRowSelected}
                getRowClass={this.rowClassRules}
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
        <RemoveItemModal
          {...this.props}
          {...this.state}
          onClose={this.closeModal}
        />
        { openDimensionModal ? 
          <DimensionsModal
            getDataForGrid={this.props.getDataForGrid}
            currentUser={this.props.currentUser}
            profitableProducts={this.props.profitableProducts}
            dimensionsHandler={this.props.dimensionsHandler}
            dimension_loading={this.props.dimension_loading}
            {...this.state}
            close={this.closeDimensionsModal}
          />
          : <></>
        }
        <MissingProductsModal
          {...this.state}
          {...this.props}
          closeMissingProductsModal={() => this.missingProductsModalHandler({ value: false })}
        />

        <SourceModal
          openModal={isAddSourceModalVisible}
          currentUser={this.props.currentUser}
          closeModal={() => this.setState({ isAddSourceModalVisible: false })}
          suppliers={suppliers}
          getSourceDimensions={getSourceDimensions}
          source_loading={source_loading}
          supplier_loading={supplier_loading}
          packageDimensions={packageDimensions}
          updateSupplierDetails={updateSupplierDetails}
          getDataForGrid={getDataForGrid}
          {...this.state}
        />
      </div>
    );
  }
}

const wrappedUploadForm = Form.create({ name: 'upload_form' })(UploadForm);
export default wrappedUploadForm;



