import PropTypes from 'prop-types';
import React from 'react';
import moment from 'moment';
import { round } from 'lodash';
import { AgGridReact } from 'ag-grid-react';
import { Tooltip, Tag, Form, Input, Spin, Drawer, Button, Select, PageHeader, DatePicker, Divider, Upload, message, Icon, Col, Row } from 'antd';

const { Option } = Select;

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
  componentDidMount(){
    const { getCompanyAddresses } = this.props;
    getCompanyAddresses();
  }
  
  state = { 
    isCompanyAddressDrawerVisible: false 
  };

  renderContentForUploadPO = () => {
    return (
      <div style={{ height: '100%', border: '1px solid black', borderRadius: '5px', paddingTop: '10px', paddingLeft: '20px', paddingRight: '20px', paddingBottom: '10px' }}>
        {this.displayHeaderInfoForUploadPO()}
        {this.displayUploadFormForPO()}
      </div>
    );
  }

  displayHeaderInfoForUploadPO = () => {
    return (
      <div style={{ height: '125px', overflowY: 'auto' }}>
        <h4>Upload PO</h4>
        <p style={{textAlign: 'center'}}>
          Download Template Here. Paste your PO details into this sheet
          then upload it here. Choose your identity column such as asin.
          These choose the column which contains your asin. Please map out the
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px'}}>
          remaining header so the system contains the correct information.
        </p>
        <p style={{ textAlign: 'center', marginTop: '-12px'}}>
          <b>
              If you want to generate a new SKU, please leave the SellerSKU column blank,
              system will automatically create SKUs for those items!
          </b>
        </p>
        <Divider style={{ marginTop: '-12px', border: '1px solid' }}/>
      </div>
    );
  }

  handleSubmitForCompanyAddress = (e) => {
    e.preventDefault();
    const { form } = this.props;
    form.validateFieldsAndScroll((err, values) => {
      if (!err) {
       const { title, city, addressTwo, addressOne, zipCode, stateProvince, country } = values;
       const { saveCompanyAddress, getCompanyAddresses } = this.props;
       saveCompanyAddress({ title, city, addressTwo, addressOne, zipCode, stateProvince, country }).then(() => {
        getCompanyAddresses().then(() => {
          this.setState({
            isCompanyAddressDrawerVisible: false
          });
        });
       });
      }
    });
  }

  renderFormForAddresses = () => {
    const { fetching, form } = this.props;
    const { getFieldDecorator } = form;
    return (
      <div style={{textAlign: 'center'}}>
        <div>
          <Form layout='inline'>
            <Row>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="Title">
                  {getFieldDecorator(`title`, {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your title'
                      },
                    ],
                  })(
                    <Input />
                  )}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="City">
                  {getFieldDecorator(`city`, {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your city'
                      },
                    ],
                  })(
                    <Input />
                  )}
                </Form.Item>
              </Col>
            </Row>
            <Row style={{marginTop:'20px'}}>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="address Line 2">
                  {getFieldDecorator(`addressTwo`, {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your address'
                      },
                    ],
                  })(
                    <Input />
                  )}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="address Line 1">
                  {getFieldDecorator(`addressOne`, {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your address'
                      },
                    ],
                  })(
                    <Input />
                  )}
                </Form.Item>
              </Col>
            </Row>
            <Row style={{marginTop:'20px'}}>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="Zipcode">
                  {getFieldDecorator(`zipCode`, {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your zipcode'
                      },
                    ],
                  })(
                    <Input />
                  )}
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item style={{width: '90%'}} label="State/Province">
                  {getFieldDecorator(`stateProvince`, {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your state/province'
                      },
                    ],
                  })(
                    <Input />
                  )}
                </Form.Item>
              </Col>
            </Row>
            <Row style={{marginTop:'20px'}}>
              <Col span={24}>
                <Form.Item style={{width: '70%'}} label="Country">
                  {getFieldDecorator(`country`, {
                      rules: [
                      {
                        required: true,
                        message: 'Enter your country'
                      },
                    ],
                  })(
                    <Input />
                    )}
                </Form.Item>
              </Col>
            </Row>
            <Row>
              <Form.Item>
                <Button htmlType="submit" loading={fetching} onClick={this.handleSubmitForCompanyAddress} type="primary">{fetching ? 'Saving' : 'Save'}</Button>
              </Form.Item>
            </Row>
          </Form>
        </div>
      </div>
    );
  }

  renderDrawerForCompanyAddress = () => {
    const { isCompanyAddressDrawerVisible } = this.state;
    return (
      <div>
        <Drawer
          title="Add a New Company Address"
          width='50%'
          style={{marginTop:'55px'}}
          closable={true}
          maskClosable={false}
          destroyOnClose={true}
          onClose={() => this.setState({isCompanyAddressDrawerVisible:false})}
          visible={isCompanyAddressDrawerVisible}>
            {this.renderFormForAddresses()}
        </Drawer>
      </div>
    );
  }

  renderUploadFormControls = () => {
    const { fetching } = this.props;
    const uploadFileProps = {
      name: 'file',
      action: 'https://www.mocky.io/v2/5cc8019d300000980a055e76',
      headers: {
        authorization: 'authorization-text',
      },
      onChange(info) {
        if (info.file.status !== 'uploading') {
          console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
          message.config({ top: 60 });
          message.success(`${info.file.name} file uploaded successfully`);
        } else if (info.file.status === 'error') {
          message.config({ top: 60 });
          message.error(`${info.file.name} file upload failed.`);
        }
      },
    };
    return (
      <div>
        <div>
          <Upload {...uploadFileProps}>
            <Button>
              <Icon type='upload' /> Click to Upload Vendor File
            </Button>
          </Upload>
        </div>  
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <Form layout='inline'>
            <Row>
              <Col span={4}>
                <h5>Identity Type</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                  
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Identity Column</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                  
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>SellerSKU</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                  
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Buy Qty (in Singles)</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Packcount</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Unit Cost</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <Row style={{ marginTop: '21px' }}>
              <Col span={4}>
                <h5>Vendor</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
        
              <Col span={4}>
                <h5>Vendor SKU</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
              
              <Col span={4}>
                <h5>Product Title</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>
          
              <Col span={4}>
                <h5>Min Price</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <h5>Max Price</h5>
                <Form.Item style={{ width: '90%' }}>
                  <Select>
                    
                  </Select>
                </Form.Item>
              </Col>

              <Col span={4}>
                <Tooltip title='New company address'>
                  <Button 
                    style={{ height: '22px' }}
                    onClick={() => this.setState({isCompanyAddressDrawerVisible: true})}
                    type='link'>
                      Company Address
                  </Button>
                </Tooltip>
                <Form.Item style={{ width: '90%' }}>
                  <Select loading={fetching}>
                    
                  </Select>
                </Form.Item>
              </Col>
            </Row>
            <div style={{textAlign: 'center'}}>
              <Form.Item>
                <Button type="primary">Submit</Button>
              </Form.Item>
            </div>
          </Form>
        </div>
      </div>
    );
  }

  displayUploadFormForPO = () => {
    return (
      <div>
        {this.renderUploadFormControls()}
        {this.renderDrawerForCompanyAddress()}
      </div>
    );
  }

  render() {
    return (
      <div id='mainDivForUploadPurchaseOrder' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <PageHeader
          style={{ height: '54px' }}
          title='Purchase Order'
        />
        <div style={{ height: 'calc(100% - 54px)'}}>
          <div style={{ height: '100%', marginTop: '10px', paddingLeft: '20px', paddingRight: '20px'}}>
            {this.renderContentForUploadPO()}
          </div>
        </div>
      </div>
    );
  }
}

const addressForm = Form.create({ name: 'address_form' })(Grid);
export default addressForm;



