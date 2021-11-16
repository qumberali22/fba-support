import React from 'react';
import downloadCsv from 'download-csv';
import { isEmpty, trim, invert } from 'lodash';
import moment from 'moment';
import papa from 'papaparse';
import { notification, Switch, Table, Form, Spin, Modal, Progress, Upload, Tooltip, message, Pagination, Icon, PageHeader, Input, Row, Col, Select, Button } from 'antd';
import { AgGridReact } from 'ag-grid-react';
import ListDrawer from './SelectList'

const { Dragger } = Upload;
const { Option } = Select;
const { Group } = Input;

const sideBar = {
  toolPanels: [{
    id: 'columns',
    labelDefault: 'Columns',
    labelKey: 'columns',
    iconKey: 'columns',
    toolPanel: 'agColumnsToolPanel',
    toolPanelParams: {
      suppressPivots: true,
      suppressPivotMode: true,
      suppressValues: true
    }
  }, {
    id: 'filters',
    labelDefault: 'Filters',
    labelKey: 'filters',
    iconKey: 'filter',
    toolPanel: 'agFiltersToolPanel'
  }],
  defaultToolPanel: false
};

class Grid extends React.Component {

  componentDidMount() {
    const { getUploadedFiles, fetchVendorNames } = this.props;
    getUploadedFiles().then(() => {
      fetchVendorNames();
    }).then(() => {
      const intervalId = setInterval(getUploadedFiles, 30000);
      this.setState({ intervalId });
    });
  }

  componentWillUnmount() {
    const { intervalId } = this.state;
    clearInterval(intervalId);
    this.setState({ intervalId: -1 });
  }

  componentDidUpdate(nextProps) {
    const { vendors } = this.props;
    const { files } = nextProps;
    const { intervalId } = this.state;

    if (this.gridApi && (vendors.length !== nextProps.vendors.length)) {
      const vendorFilterList = vendors.map(({ name }) => (name));

      const vendorFilter = this.gridApi.getFilterInstance('vendor.name');
      vendorFilter.setFilterValues(vendorFilterList, false, false, vendorFilterList);
      vendorFilter.selectEverything();
      this.gridApi.onFilterChanged();
    }

    if (files && files.length && intervalId !== -1) {
      const unCompletedFiles = files.filter(({ current_progress }) => (current_progress < 100));
      if (!unCompletedFiles.length) {
        const { intervalId } = this.state;
        clearInterval(intervalId);
        this.setState({ intervalId: -1 });
      }
    } else if (files && (!files.length) && intervalId !== -1) {
      const { intervalId } = this.state;
      clearInterval(intervalId);
      this.setState({ intervalId: -1 });
    }
  }

  constructor(props) {
    super(props);
    this.fileInputRef = React.createRef();
    this.upcRef = React.createRef();
    this.costRef = React.createRef();
    this.skuRef = React.createRef();
    this.quantityRef = React.createRef();
    this.descriptionRef = React.createRef();
    this.vendorRef = React.createRef();
  }

  state = {
    isModalForInvalidItemsVisible: false,
    validatedFileProducts: [],
    excludedList: [],
    newVendorName: null,
    isNewVendorModalOpen: false,
    productIdentifier: '',
    vendorId: -1,
    intervalId: -1,
    uploadedFileList: [],
    fieldForUniqueIdentifier: '',
    fieldsToMap: [],
    mappedFields: {},
    data: null,
    fileUploading: false,
    ListForFileIssues: [],
    fileList: [],
    is_sku_required: false,
    upcSelected: false,
    is_walmart_processing_required: false,
    is_amazon_processing_required: true,
    openListDrawer: false
  }

  renderProcessedCatalogsListings = (fileId) => {
    this.props.history.push({
      pathname: '/react/catalogs/processed',
      search: `?id=${fileId}`
    });
  }

  onPageSizeChange = (current, pageSize) => {
    const { setPageNumber, setPageSize, getUploadedFiles } = this.props;

    setPageNumber(1);
    setPageSize(pageSize);
    getUploadedFiles();
  }

  onPageChange = (pageNumber) => {
    const { setPageNumber, getUploadedFiles } = this.props;
    setPageNumber(pageNumber);
    getUploadedFiles();
  }

  onSortChange = (params) => {
    const { setSortOptions, getUploadedFiles } = this.props;
    const sort = params.api.getSortModel();
    let sortOptions = {};
    if (sort.length > 0) {
      sort.forEach(({ colId, sort }) => {
        sortOptions[colId] = sort
      });
    }

    setSortOptions(sortOptions);
    getUploadedFiles();
  }

  onFilterChange = (params) => {
    const { setPageNumber, setGridFilters, getUploadedFiles, vendors } = this.props;
    let filters = params.api.getFilterModel();
    filters = Object.keys(filters).map((key) => {
      let { values } = filters[key];
      if (values.length !== 0) {
        if (key === 'vendor.name') {
          const { vendors } = this.props;
          const vendorIds = values && values.map((name) => {
            const { id } = vendors.find((vendor) => vendor.name === name);
            return id;
          });

          values = vendorIds;
          key = 'vendor_id'
        }
        return {
          field: key,
          operator: 'in',
          value: values
        }
      }
    });
    filters = filters.filter((filter) => {
      return filter && filter.value;
    });
    setGridFilters(filters);
    setPageNumber(1);
    getUploadedFiles();
  }

  refreshGrid = () => {
    const { getUploadedFiles } = this.props;
    getUploadedFiles();
  }

  defaultColDef = {
    singleClickEdit: true,
    resizable: true,
    sortable: true
  }

  gridReady = (params) => {
    window.grid = params;
    this.gridApi = params.api;
    this.columnApi = params.columnApi;
  }

  sendDataForPo = () => {
  }

  exportData = () => {

    const sampleList = [
      { upc: '89382112303', item: 'AK702', name: 'AK ORIGINAL SALSA', cost: '$2.58', quantity: 12, sku: 'WCF-AK702' },
      { upc: '89382112808', item: 'AK712', name: 'AK STEAK SAUCE', cost: '$2.93', quantity: 12, sku: 'WCF-AK712' },
      { upc: '89382116295', item: 'AK729', name: 'AK BBQ SAUCE AZ STYLE', cost: '$2.93', quantity: 12, sku: 'WCF-AK729' }
    ];

    const headers = { upc: 'UPC', item: 'ITEM', name: 'NAME', cost: 'COST', quantity: 'CASE QTY', sku: 'SKU' };

    downloadCsv(sampleList, headers, 'sample_template.csv');
  }

  fileUploadProps = {
    name: 'file',
    accept: '.csv',
    showUploadList: {
      showPreviewIcon: true,
      showRemoveIcon: true
    },
    action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
    headers: {
      authorization: 'authorization-text',
    }
  };

  populateFieldsFromFile = (uploadedFile) => {
    const { originFileObj } = uploadedFile[0];

    papa.parse(originFileObj, {
      header: true,
      skipEmptyLines: 'greedy',
      trimHeaders: true,
      dynamicTyping: false,
      complete: res => {
        const fieldsToMap = res.meta.fields;
        this.setState({
          fieldsToMap,
          excludedList: fieldsToMap,
          data: res.data
        });
      }
    });

  }

  uploadFile = (info) => {
    if (info.fileList.length <= 1) {
      let fileList = [...info.fileList];
      fileList = fileList.splice(0, 1);
      this.setState({ fileList });

      message.config({ top: 60 });
      message.success(`${info.file.name} file uploaded successfully.`);
      this.setState({ uploadedFileList: fileList });
      this.populateFieldsFromFile(fileList);
    }
  }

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

  saveVendorId = (vendorId) => {
    this.setState({ vendorId });
  }

  excludeSelectedProperty = ({ previousValue, newValue }) => {
    const { excludedList } = this.state;
    let updatedList = [];
    updatedList = excludedList;

    if (newValue && newValue !== "undefined") {
      updatedList = updatedList.filter((col) => (col !== newValue));
    }
    if (previousValue && previousValue !== "undefined") {
      updatedList.push(previousValue);
    }
    this.setState({ excludedList: updatedList });
  }

  mapUniqueIdentifier = (val) => {
    let mappedFields = this.state.mappedFields;

    const { productIdentifier } = this.state;
    const previousValue = invert(mappedFields)[productIdentifier.toLowerCase()];
    this.excludeSelectedProperty({ previousValue, newValue: val });

    if (val && val !== 'undefined') {
      mappedFields = { ...mappedFields, [val]: productIdentifier.toLowerCase() };
      delete mappedFields[previousValue];
      this.setState({ fieldForUniqueIdentifier: val, mappedFields });
    } else if (previousValue) {
      delete mappedFields[previousValue]
      this.setState({ mappedFields })
    }
  }

  mapCost = (val) => {
    let mappedFields = this.state.mappedFields;

    const previousValue = invert(mappedFields)['cost_price'];
    this.excludeSelectedProperty({ previousValue, newValue: val });

    if (val && val !== 'undefined') {
      mappedFields = { ...mappedFields, [val]: "cost_price" };
      delete mappedFields[previousValue];
      this.setState({ mappedFields });
    } else if (previousValue) {
      delete mappedFields[previousValue]
      this.setState({ mappedFields })
    }
  }

  mapSku = (val) => {
    let mappedFields = this.state.mappedFields;

    const previousValue = invert(mappedFields)['sku'];
    this.excludeSelectedProperty({ previousValue, newValue: val });

    if (val && val !== 'undefined') {
      mappedFields = { ...mappedFields, [val]: "sku" };
      delete mappedFields[previousValue];
      this.setState({ mappedFields });
    } else if (previousValue) {
      delete mappedFields[previousValue]
      this.setState({ mappedFields })
    }
  }

  mapQuantity = (val) => {
    let mappedFields = this.state.mappedFields;

    const previousValue = invert(mappedFields)['case_quantity'];
    this.excludeSelectedProperty({ previousValue, newValue: val });

    if (val && val !== 'undefined') {
      mappedFields = { ...mappedFields, [val]: "case_quantity" };
      delete mappedFields[previousValue];
      this.setState({ mappedFields });
    } else if (previousValue) {
      delete mappedFields[previousValue]
      this.setState({ mappedFields })
    }
  }

  mapDescription = (val) => {
    let mappedFields = this.state.mappedFields;

    const previousValue = invert(mappedFields)['item_description'];
    this.excludeSelectedProperty({ previousValue, newValue: val });

    if (val && val !== 'undefined') {
      mappedFields = { ...mappedFields, [val]: "item_description" };
      delete mappedFields[previousValue];
      this.setState({ mappedFields });
    } else if (previousValue) {
      delete mappedFields[previousValue]
      this.setState({ mappedFields })
    }
  }

  saveProductIdentifier = (productIdentifier) => {
    if (productIdentifier == 'UPC') {
      this.setState({ upcSelected: true })
    }
    else {
      this.setState({ upcSelected: false, is_walmart_processing_required: false })
    }
    this.setState({ productIdentifier });
  }
  getFields() {
    const { fieldsToMap, productIdentifier, excludedList } = this.state;
    const { vendors, form } = this.props;

    const selectOptions = excludedList.map(field => {
      return <Option key={field} value={field}>{field}</Option>
    });
    const vendorsList = vendors.map(({ id, name }) => {
      return <Option key={id} value={id}>{name}</Option>
    });

    const { getFieldDecorator } = this.props.form;
    const children = [];
    children.push(
      <Row key='1' gutter={8} style={{ height: 'calc(100% - 60px)', overflowY: 'auto' }}>
        <Col key='2' span={12}>
          <Form.Item style={{ marginBottom: '-1px' }} label='Vendors'>
            {getFieldDecorator(`vendorName`, {
              rules: [
                {
                  required: true,
                  message: 'Select a value'
                },
              ],
            })(
              <Select
                allowClear={true}
                showSearch
                optionFilterProp='children'
                onChange={this.saveVendorId}
                style={{ width: 150 }}
                getPopupContainer={trigger => trigger.parentNode}
              >
                {vendorsList}
              </Select>
            )}
            <Tooltip title='Add a new vendor'>
              <Button style={{ marginLeft: 5 }} onClick={() => this.setState({ isNewVendorModalOpen: true })} type='primary' icon='plus' />
            </Tooltip>
          </Form.Item>
        </Col>
        <Col key='3' span={12}>
          <Form.Item style={{ marginBottom: '-1px' }} label='Search by'>
            {getFieldDecorator(`searchby`, {
              rules: [
                {
                  required: true,
                  message: 'Select a value'
                },
              ],
            })(
              <Select getPopupContainer={trigger => trigger.parentNode} allowClear={true} onChange={this.saveProductIdentifier} style={{ width: 150 }}>
                <Option key='asin' value='ASIN'>ASIN</Option>
                <Option key='upc' value='UPC'>UPC</Option>
                <Option key='ean' value='EAN'>EAN</Option>
                <Option key='isbn' value='ISBN'>ISBN</Option>
              </Select>
            )}
          </Form.Item>
        </Col>
        <Col key='4' span={12}>
          <Form.Item style={{ marginBottom: '-1px' }} label={productIdentifier ? productIdentifier : 'Identifier'}>
            {getFieldDecorator(`identifierField`, {
              rules: [
                {
                  required: true,
                  message: 'Select a value',
                  initialValue: ''
                },
              ],
            })(
              <Select getPopupContainer={trigger => trigger.parentNode} ref={this.upcRef} allowClear={true} disabled={productIdentifier ? false : true} onChange={this.mapUniqueIdentifier} style={{ width: 150 }}>
                {selectOptions}
              </Select>
            )}
          </Form.Item>
        </Col>
        <Col key='5' span={12}>
          <Form.Item style={{ marginBottom: '-1px' }} label='Cost'>
            {getFieldDecorator(`costField`, {
              rules: [
                {
                  required: true,
                  message: 'Select a value',
                  initialValue: ''
                },
              ],
            })(
              <Select getPopupContainer={trigger => trigger.parentNode} ref={this.costRef} allowClear={true} onChange={this.mapCost} style={{ width: 150 }}>
                {selectOptions}
              </Select>
            )}
          </Form.Item>
        </Col>
        <Col key='6' span={12}>
          <Form.Item style={{ marginBottom: '-1px' }} label='SKU'>
            {getFieldDecorator(`skuField`, {
              rules: [
                {
                  required: true,
                  message: 'Select a value',
                  initialValue: ''
                },
              ],
            })(
              <Select getPopupContainer={trigger => trigger.parentNode} ref={this.skuRef} allowClear={true} onChange={this.mapSku} style={{ width: 150 }}>
                {selectOptions}
              </Select>
            )}
          </Form.Item>
        </Col>
        <Col key='7' span={12}>
          <Form.Item style={{ marginBottom: '-1px' }} label='Case Quantity'>
            {getFieldDecorator(`quantityField`, {
              rules: [
                {
                  message: 'Select a value',
                  initialValue: ''
                },
              ],
            })(
              <Select getPopupContainer={trigger => trigger.parentNode} ref={this.quantityRef} allowClear={true} onChange={this.mapQuantity} style={{ width: 150 }}>
                {selectOptions}
              </Select>
            )}
          </Form.Item>
        </Col>
        <Col key='10' span={12}>
          <Form.Item style={{ marginBottom: '-1px' }} label='Inbound Fee '>
            {getFieldDecorator(`inbound_fee`, {
              initialValue: 1,
              rules: [
                {
                  required: true,
                  message: 'Select a value'
                },
              ],
            })(
              <Select style={{ width: 150 }} getPopupContainer={trigger => trigger.parentNode}>
                <Option key={1} value={1}>1</Option>
                <Option key={0.75} value={0.75}>0.75</Option>
                <Option key={0.5} value={0.5}>0.5</Option>
                <Option key={0.25} value={0.25}>0.25</Option>
                <Option key={0} value={0}>0</Option>
              </Select>
            )}
          </Form.Item>
        </Col>

        <Col key='11' span={12} >
          <Form.Item labelCol={{ lg: { span: 14 }, md: { span: 12 } }} labelAlign="left" label='Include Actual Prep Fees'>
            {getFieldDecorator(`real_prep_fee`, {
              initialValue: false
            })(
              <Switch />
            )}
          </Form.Item>
        </Col>

        <Col key='8' span={12}>
          <Form.Item labelCol={{ lg: { span: 9 }, md: { span: 7 } }} style={{ paddingLeft: '2rem' }} labelAlign="left" label="Run Analyzer For">
            {
              getFieldDecorator('is_walmart_processing_required', {
                initialValue: false
              })(
                <Group >
                  <Tooltip title={!this.state.upcSelected && 'Please select UPC from "Search by" to enable'}>
                    <Switch
                      checked={this.state.is_walmart_processing_required}
                      checkedChildren="Walmart"
                      unCheckedChildren="Walmart"
                      style={{ marginRight: '1rem' }}
                      disabled={!this.state.upcSelected}
                      onChange={(checkedValue) => this.setState({ is_walmart_processing_required: checkedValue })}
                    />
                  </Tooltip>
                  <Switch
                    checkedChildren="Amazon"
                    unCheckedChildren="Amazon"
                    onChange={(checkedValue) => this.setState({ is_amazon_processing_required: checkedValue })}
                    defaultChecked={this.state.is_amazon_processing_required}
                    checked={this.state.is_amazon_processing_required}
                  />
                </Group>

                // <Switch disabled={!this.state.upcSelected} onChange={this.walmartProcessingRequired} />
              )
            }
          </Form.Item>
        </Col >
        <Col key='9' span={12}>
          <Form.Item labelCol={{ lg: { span: 10 }, md: { span: 8 } }} style={{ marginBottom: '-1px', }} label='Product Description '>
            {getFieldDecorator(`descriptionField`, {
              rules: [
                {
                  message: 'Select a value',
                  initialValue: ''
                },
              ],
            })(
              <Select getPopupContainer={trigger => trigger.parentNode} ref={this.descriptionRef} allowClear={true} onChange={this.mapDescription} style={{ width: 150 }}>
                {selectOptions}
              </Select>
            )}
          </Form.Item>
        </Col>
      </Row >
    );
    return children;
  }

  // walmartProcessingRequired = (checkedValue) => {
  //   this.setState({is_walmart_processing_required: checkedValue})
  // }

  validateFileProducts = (fileProducts) => {
    const { fieldForUniqueIdentifier, mappedFields, productIdentifier } = this.state;
    const validatedProducts = [];
    fileProducts.forEach((product) => {
      let isInvalid = false;
      let errorMessage = '';

      let productIdentifierValue;
      if (productIdentifier && product[fieldForUniqueIdentifier]) {
        productIdentifierValue = trim(product[fieldForUniqueIdentifier]);
        productIdentifierValue = trim(productIdentifierValue, '\\t');

        productIdentifierValue = productIdentifierValue.replace(/[&\/\\#,+()$~%.'":*?<>{}]/g, '');
      }

      if ((productIdentifier === 'ISBN') && productIdentifierValue && (productIdentifierValue.includes('-'))) {
        productIdentifierValue = productIdentifierValue.replace('-', '');
      }

      if ((productIdentifier === 'ISBN') && productIdentifierValue && !((/^(97(8|9))?\d{9}(\d|X)$/.test(productIdentifierValue)))) {
        isInvalid = true;
        errorMessage = 'needs to be a valid 10 or 13 digit ISBN number';
      }

      if ((productIdentifier === 'UPC') && productIdentifierValue && (!(/^[0-9]{12}$/.test(productIdentifierValue)))) {
        if (productIdentifierValue.includes('E')) {
          isInvalid = true;
          errorMessage = 'needs to be a valid 12 digit UPC';
        } else {
          if (productIdentifierValue.length >= 7 && (/^\d+$/.test(productIdentifierValue))) {
            if (productIdentifierValue.length < 12) {
              productIdentifierValue = productIdentifierValue.padStart(12, '0');
              isInvalid = false;
            } else if (productIdentifierValue.length > 12) {
              const zeroRemoval = productIdentifierValue.substring(0, (productIdentifierValue.length - 12));
              if (Number(zeroRemoval) === 0) {
                productIdentifierValue = productIdentifierValue.substring(zeroRemoval.length, (productIdentifierValue.length));
                isInvalid = false;
              } else {
                isInvalid = true;
                errorMessage = 'needs to be a valid 12 digit UPC';
              }
            }
          } else {
            isInvalid = true;
            errorMessage = 'needs to be a valid 12 digit UPC';
          }
        }
      }

      if ((productIdentifier === 'ASIN') && productIdentifierValue && ((!(/^[0-9A-Z]{10}$/.test(productIdentifierValue))))) {
        isInvalid = true;
        errorMessage = 'needs to contain 10 charachters exact';
      }

      if ((productIdentifier === 'EAN') && productIdentifierValue && ((!(/^[0-9]{13}$/.test(productIdentifierValue))))) {
        if (productIdentifierValue.includes('E')) {
          isInvalid = true;
          errorMessage = 'needs to be a valid 13 digit EAN';
        } else {
          if (productIdentifierValue.length >= 7 && (/^\d+$/.test(productIdentifierValue))) {
            if (productIdentifierValue.length < 13) {
              productIdentifierValue = productIdentifierValue.padStart(13, '0');
              isInvalid = false;
            } else if (productIdentifierValue.length > 13) {
              const zeroRemoval = productIdentifierValue.substring(0, (productIdentifierValue.length - 13));
              if (Number(zeroRemoval) === 0) {
                productIdentifierValue = productIdentifierValue.substring(zeroRemoval.length, (productIdentifierValue.length));
                isInvalid = false;
              } else {
                isInvalid = true;
                errorMessage = 'needs to be a valid 13 digit EAN';
              }
            }
          } else {
            isInvalid = true;
            errorMessage = 'needs to be a valid 13 digit EAN';
          }
        }
      }
      const item = {};
      Object.keys(product).forEach((key) => {
        const newKey = mappedFields[key];
        if (newKey) {
          if (product[fieldForUniqueIdentifier]) {
            if (newKey === 'upc' || newKey === 'isbn' || newKey === 'asin' || newKey === 'ean') {
              item['product_id_type'] = productIdentifier;
              item['product_id_value'] = productIdentifierValue;

              if (isInvalid) {
                item['isInvalid'] = isInvalid;
                item['error_message'] = errorMessage;
              } else {
                item['isInvalid'] = isInvalid;
              }
            } else if (newKey === 'cost_price') {
              if (typeof (product[key]) === 'string' && product[key].includes('$')) {
                item[newKey] = Number(product[key].split('$')[1]);
              } else {
                item[newKey] = Number(product[key]);
              }
            } else if (newKey === 'case_quantity') {
              item[newKey] = Number(product[key]);
            } else {
              const value = trim(product[key]);
              item[newKey] = value;
            }
          }
        }
      });
      Object.keys(item).length && validatedProducts.push(item);

      isInvalid = false;
      errorMessage = '';
    });
    return validatedProducts;
  }




  generateUniqueIds() {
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


  addDataToProducts = ({ products, importedAt, fileName, real_prep_fee, inbound_fee, is_amazon_processing_required, is_walmart_processing_required }) => {
    const { vendorId } = this.state;
    const uniqueId = this.generateUniqueIds() + '.json';
    const importedData = {
      data: products,
      importedAt,
      uniqueId,
      is_amazon_processing_required,
      is_walmart_processing_required
    };

    const { importProducts, saveFileNameAndVendorId, getUploadedFiles } = this.props;
    const promise = importProducts(importedData);
    promise.then(() => {
      const { result } = this.props;
      if (!result.status) {
        notification.error({
          message: 'File Upload:',
          description: `Error: ${result.message}`,
          top: 60
        });
        this.setState({ fileUploading: false });
        this.clearFieldsAndFileData();
      } else {
        notification.success({
          message: 'File Upload:',
          description: `${result.message}`,
          top: 60
        });
        this.setState({ fileUploading: false, });
        this.clearFieldsAndFileData();
        saveFileNameAndVendorId(fileName, uniqueId, vendorId, real_prep_fee, inbound_fee, is_amazon_processing_required, is_walmart_processing_required).then(() => {
          this.setState({ is_amazon_processing_required: false, is_walmart_processing_required: false, upcSelected: false })
          getUploadedFiles().then(() => {
            const intervalId = setInterval(getUploadedFiles, 30000);
            this.setState({ intervalId });
          });
        });
      }
    }).catch((error) => {
      notification.error({
        message: 'File Upload:',
        description: `Error: ${error}`,
        top: 60
      });
      this.setState({ fileUploading: false });
      this.clearFieldsAndFileData();
    });
  }

  handleSubmit = (e) => {
    e.preventDefault();
    this.setState({ openListDrawer: true });
  }

  startProcessingHandler = (e) => {
    this.setState({ openListDrawer: false });
    e.preventDefault();
    const { form } = this.props;
    const { is_amazon_processing_required, is_walmart_processing_required } = this.state
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
        const { data, mappedFields, fileList } = this.state;
        const fileData = data;

        if (fileData.length !== 0) {
          let { real_prep_fee, inbound_fee } = values;
          real_prep_fee = real_prep_fee || false;

          if (!isEmpty(mappedFields)) {
            const validatedProducts = this.validateFileProducts(fileData);
            this.setState({
              fileUploading: true
            });
            const importedAt = new Date();
            const { name } = fileList[0];
            if (validatedProducts.length) {
              const finalList = validatedProducts.filter(({ isInvalid }) => (!isInvalid));
              if (!finalList.length) {
                this.setState({
                  isModalForInvalidItemsVisible: true,
                  validatedFileProducts: validatedProducts
                });
              } else {
                this.addDataToProducts({ products: validatedProducts, importedAt, fileName: name, real_prep_fee, inbound_fee, is_amazon_processing_required, is_walmart_processing_required });
              }
            } else {
              notification.error({
                duration: 10,
                top: 60,
                message: 'File Upload:',
                description: `Imported file contains invalid data!... \n We cannot find any valid rows in your file, please map the headers correctly`
              });
              this.clearFieldsAndFileData();
            }
          }
        } else if (fileData && fileData.length === 0) {
          notification.error({
            top: 60,
            message: 'File Upload:',
            description: 'Imported file contains no Data ...',
            duration: 3
          });
          this.clearFieldsAndFileData();
        }
      }
    });
  }

  clearFieldsAndFileData = () => {
    const { form } = this.props;
    form.resetFields();
    this.setState({
      validatedFileProducts: [],
      isModalForInvalidItemsVisible: false,
      excludedList: [],
      fileList: [],
      productIdentifier: '',
      vendorId: -1,
      ListForFileIssues: [],
      uploadedFileList: [],
      fieldForUniqueIdentifier: '',
      fieldsToMap: [],
      mappedFields: {},
      data: null,
      fileUploading: false,
      is_walmart_processing_required: false,
      upcSelected: false
    });

  }

  onKeywordFilterChange = (event) => {
    const { setKeywordFilter, setPageNumber, getUploadedFiles, } = this.props;
    const keyword = event.target.value;

    setKeywordFilter(keyword);
    setPageNumber(1);
    getUploadedFiles();
  }

  retryFileProcessing = (fileId) => {
    const { retryFileProcessing } = this.props;
    retryFileProcessing(fileId);
  }

  downloadFile = (fileId) => {
    if (fileId) {
      const fileUrl = `/api/v2/file_uploads/${fileId}/download_csv`;
      window.open(fileUrl, '_blank');
    }
    else {
      notification.error({
        message: 'DOWNLOAD FILE',
        description: 'FileId does not exist',
        top: 65
      });
    }
  }

  checkMultipleFileSelection = (file) => {
    const { fileList } = this.state;
    if (fileList && fileList.length) {
      notification.error({
        message: 'Upload File',
        description: 'Only single file upload allowed',
        top: 65
      });
      return false;
    } else {
      return false;
    }
  }

  createNewVendor = () => {
    const { newVendorName } = this.state;
    const { saveNewVendor, fetchVendorNames } = this.props;

    saveNewVendor(newVendorName).then(() => {
      fetchVendorNames();
    });
    this.setState({ isNewVendorModalOpen: false, newVendorName: null });
  }

  openModalForVendorCreation = () => {
    const { isNewVendorModalOpen, newVendorName } = this.state;
    return (
      <Modal
        title='New Vendor'
        visible={isNewVendorModalOpen}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        onOk={this.createNewVendor}
        okText='Create'
        okButtonProps={(newVendorName && newVendorName.length) ? { disabled: false } : { disabled: true }}
        onCancel={() => this.setState({ isNewVendorModalOpen: false, newVendorName: null })}
        cancelText='Close'>
        <b><p>Name:</p></b>
        <Input onChange={(e) => this.setState({ newVendorName: e.target.value.trim() })}></Input>
      </Modal>
    );
  }

  openModalForInvalidProducts = () => {
    const columns = [
      {
        title: 'Product Identifier',
        dataIndex: 'product_id_type',
        key: 'product_id_type',
        width: 140,
        render: (text) => (
          <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>
            {text}
          </div>
        )
      },
      {
        title: 'Identifier Value',
        dataIndex: 'product_id_value',
        key: 'product_id_value',
        width: 250,
        render: (text) => (
          <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>
            {text}
          </div>
        )
      },
      {
        title: 'Error Message',
        dataIndex: 'error_message',
        key: 'error_message',
        render: (text) => (
          <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>
            {text}
          </div>
        )
      }
    ];

    const { isModalForInvalidItemsVisible, fileList, validatedFileProducts } = this.state;
    let invalidFileItems = [];
    validatedFileProducts.map((item, index) => {
      if (index <= 9) {
        invalidFileItems.push({
          key: index,
          ...item
        });
      }
    });
    const { name: fileName } = fileList && fileList.length && fileList[0];
    return (
      <Modal
        width='70%'
        title={`Kindly Upload (${fileName ? fileName : 'N/A'}) again because we found some errors in it which needs to be fixed!.`}
        visible={isModalForInvalidItemsVisible}
        destroyOnClose={true}
        maskClosable={false}
        onCancel={() => this.clearFieldsAndFileData()}
        footer={null}>
        <div>
          {(validatedFileProducts && validatedFileProducts.length > 10) && <p>Currently showing first <b>10</b> items of the imported File</p>}
          <Table
            pagination={false}
            size='small'
            bordered
            columns={columns}
            dataSource={invalidFileItems} />
        </div>
      </Modal>
    );
  }

  openListDrawerHandler = () => {
    this.setState({ openListDrawer: true })
  }
  closeListDrawerHandler = () => {
    this.setState({ openListDrawer: false })
  }

  render() {
    const { ListForFileIssues, fileUploading, fileList, isNewVendorModalOpen, is_walmart_processing_required, is_amazon_processing_required } = this.state;
    const { fetching, fetchingForFileUploading, files, pagination, total_records, form } = this.props;

    const columnDefinitions = [
      {
        headerName: 'FileName',
        field: 'file_name',
        width: 230
      }, {
        headerName: 'Type',
        field: 'file_type',
        width: 100
      }, {
        headerName: 'Vendor',
        field: 'vendor.name',
        width: 250,
        sortable: false,
        filter: true,
        filterParams: {
          newRowsAction: 'keep',
          cellHeight: 20,
        }
      }, {
        headerName: 'File Status',
        field: 'current_progress',
        width: 200,
        sortable: false,
        cellRendererFramework: ({ data }) => {
          const { status, current_progress, error_message } = data;
          return (
            <div>
              {status == 'errored' && <span>{error_message}</span>}
              {status != 'errored'
                && (
                  <Progress
                    percent={current_progress}
                    status={current_progress === 100 ? 'success' : 'active'}
                  />
                )}
            </div>
          );
        }
      }, {
        headerName: 'Output',
        field: 'file_url',
        width: 130,
        sortable: false,
        cellRendererFramework: ({ data }) => {
          const { id, output_file_name } = data;
          return (
            <div>
              {output_file_name ? <Button type="primary" icon="cloud-download" onClick={() => this.downloadFile(id)} size='small'>Download</Button> : 'Not available'}
            </div>
          );
        }
      }, {
        headerName: 'Created At',
        field: 'created_at',
        width: 200,
        cellRenderer: ({ value }) => (value ? moment(value).format('LL') : 'N/A')
      },
      {
        headerName: 'Actions',
        field: 'actions',
        width: 100,
        sortable: false,
        pinned: 'right',
        cellRendererFramework: ({ data }) => {
          const { status, id, vendor_id } = data;
          return (
            <div>
              <Tooltip title='View Results'>
                <Button
                  style={{ width: 50, marginRight: 2 }}
                  size='small'
                  onClick={() => {
                    this.renderProcessedCatalogsListings(id);
                  }}>
                  <Icon type='exclamation-circle' />
                </Button>
              </Tooltip>

              {status === 'error' &&
                <Tooltip title='Retry file processing'>
                  <Button
                    style={{ width: 50, marginRight: 2 }}
                    size='small'
                    onClick={() => {
                      this.retryFileProcessing(id);
                    }}>
                    <Icon type="redo" />
                  </Button>
                </Tooltip>
              }
              {/* <Tooltip title="Open Drawer">
                <Button
                  type="primary"
                  icon="inbox"
                  size="small"
                  style={{width: 50, marginRight: 2}}
                  // onClick={() => warPandeWch('Open Drawer is cliked')}
                  onClick={this.openListDrawerHandler}
                />
              </Tooltip> */}
            </div>
          );
        }
      }
    ];
    const formValuesHash = form.getFieldsValue();
    const { vendorName, searchby, costField, identifierField, inbound_fee, skuField } = formValuesHash
    return (
      <div id='mainDivForInventoryJobs' style={{ height: '100%', marginLeft: '-20px', marginRight: '15px' }}>
        <PageHeader
          style={{ height: '54px', marginTop: '-10px' }}
          title='CSV Catalogs Uploader'
          extra={[
            // <Button
            //   type="primary"
            //   onClick={this.openListDrawerHandler}
            // >
            //   Edit Files
            // </Button>,
            <Button type='primary' icon='info-circle' style={{ marginRight: 10 }} onClick={this.exportData} key='1'>Download CSV Template</Button>,
            <Input key='2' placeholder="Search by File name" onChange={(e) => this.onKeywordFilterChange(e)} style={{ width: 310 }} />
          ]}
        />
        <h5 style={{ textAlign: 'center', height: '25px', marginTop: 10, textDecoration: "underline" }} class="text-warning">*Note: Any files older than 7 days will be automatically deleted!</h5>
        <div style={{ height: '48%', width: '100%', marginTop: 10 }}>
          <div style={{ marginLeft: 20, height: '80%', width: '30%', float: 'left' }}>
            <Dragger className="ant-advanced-search-form" {...this.fileUploadProps} onRemove={this.clearFieldsAndFileData} beforeUpload={this.checkMultipleFileSelection} onChange={this.uploadFile} fileList={fileList}>
              <p className="ant-upload-drag-icon">
                <Icon type="inbox" />
              </p>
              <p style={{ marginTop: '-25px' }} className="ant-upload-text">Drag CSV file to upload or click here</p>
              <p className="ant-upload-hint">
                Only CSV and Tab-Separated files are supported
              </p>
            </Dragger>
          </div>
          <div style={{ height: '100%', width: '65%', float: 'right', border: '1px solid', borderRadius: 10 }}>
            <h4 style={{ textAlign: 'center', height: '25px', marginTop: 10 }}>Select Parameters to finish uploading</h4>
            <Form style={{ height: 'calc(100% - 25px)' }} layout='inline' labelCol={{ sm: { span: 8 } }} onSubmit={this.handleSubmit}>
              {this.getFields()}
              <Row style={{ height: '60px' }}>
                <Col span={24} style={{ textAlign: 'center' }}>
                  <Button loading={fetchingForFileUploading} disabled={(this.state.uploadedFileList && this.state.uploadedFileList.length) && (vendorName !== undefined && searchby !== undefined && costField !== undefined && identifierField !== undefined && skuField !== undefined && inbound_fee !== undefined && (is_amazon_processing_required || is_walmart_processing_required)) ? false : true} style={{ width: '70%' }} type="primary" htmlType="submit">
                    {/* <Button loading={fetchingForFileUploading} disabled={(this.state.uploadedFileList && this.state.uploadedFileList.length) && (vendorName !== undefined && searchby !== undefined && costField !== undefined && identifierField !== undefined && skuField !== undefined && inbound_fee !== undefined    ) ? false : true} style={{ width: '70%' }} type="primary" htmlType="submit"> */}
                    Finish Uploading
                  </Button>
                </Col>
              </Row>
            </Form>
          </div>
        </div>
        <Spin tip='Loading...' spinning={fetching}>
          <div className='ag-theme-balham' style={{ height: '100%', paddingLeft: '25px', paddingRight: '5px', paddingTop: '10px' }}>
            <AgGridReact
              reactNext={true}
              onGridReady={this.gridReady}
              rowSelection='multiple'
              deltaRowDataMode={false}
              animateRows={true}
              columnDefs={columnDefinitions}
              rowData={files}
              rowHeight={30}
              enableCellTextSelection={true}
              getRowNodeId={({ id }) => id}
              pagination={false}
              suppressRowClickSelection={true}
              suppressPaginationPanel={true}
              suppressScrollOnNewData={true}
              sideBar={sideBar}
              onSelectionChanged={this.handleSelectionChange}
              defaultColDef={this.defaultColDef}
              onSortChanged={this.onSortChange}
              onFilterChanged={this.onFilterChange}
            />
          </div>
        </Spin>
        <div style={{ marginTop: '5px', marginBottom: '3px', height: '29px' }}>
          <Row gutter={24}>
            <Col span={22}>
              <Pagination
                style={{ float: 'right' }}
                current={pagination.pageNumber}
                defaultPageSize={pagination.pageSize}
                pageSizeOptions={['25', '50', '100']}
                showSizeChanger
                onShowSizeChange={this.onPageSizeChange}
                showQuickJumper
                total={total_records}
                onChange={this.onPageChange}
                showTotal={(total, range) => `${range[0]}-${range[1]} of ${total} items`}
              />
            </Col>
            <Col span={1}>
              <div>
                <Button onClick={this.refreshGrid} key="2" type="primary" icon="reload"></Button>
              </div>
            </Col>
          </Row>
        </div>
        {this.openModalForVendorCreation()}
        {this.openModalForInvalidProducts()}
        <ListDrawer
          close={this.closeListDrawerHandler}
          {...this.state}
          {...this.props}
          startProcess={(e) => this.startProcessingHandler(e)}
        />
      </div>
    );
  }
}
const WrappedAdvancedSearchForm = Form.create({ name: 'advanced_search' })(Grid);
export default WrappedAdvancedSearchForm;
