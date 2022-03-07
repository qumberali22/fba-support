import React from "react";
import { Modal, Button, Divider, List, DatePicker, Form, Typography, Spin, InputNumber, Select, Checkbox } from 'antd';
import { isEqual } from 'lodash'
import { CARRIERS, SERVICES } from '../../constants/aoStatus';
import { T } from "antd/lib/upload/utils";
import noImageFound from "../../../../assets/images/no-image-found.png";
import moment from "moment";

const { Option } = Select;
const { confirm } = Modal;
const { Text } = Typography;
class LabelModal extends React.Component {
  state = {
    visible: false,
    initLoading: false,
    selectedDate: moment().utc().toString(),
    localDimensions: {
      item_length: 0.0,
      length_unit: 'inches',
      item_width: 0.0,
      width_unit: 'inches',
      item_height: 0.0,
      height_unit: 'inches',
      item_weight: 0.0,
      weight_unit: 'oz'
    },
    haveDimensions: false,
    weightUnit: 'oz',
    isImageModalActive: true,
    email: "",
    areItemVerified: []
  }

  componentDidMount() {
  }

  componentDidUpdate(prevProps, prevState) {
    const { activeFulfillment, fetchDimensions } = this.props;
    if (this.props.isLabelModalVisible !== prevProps.isLabelModalVisible && this.props.isLabelModalVisible) {
      const { orderItems } = activeFulfillment;
      if (orderItems.length === 1) {
        const { sku, userId } = orderItems[0];
        fetchDimensions(sku, userId).then(({ payload }) => {
          const { success, dimensions } = payload;
          if (success) {
            this.setState({ localDimensions: dimensions, haveDimensions: true});
          } else {
            this.setState({ haveDimensions: false});
          }
        });
      }
    }
  }

  getshippingRates = (e) => {
    e.preventDefault();
    const { fetchShippingRates, activeFulfillment, dimensions, updateDimensions, updateOrderItem } = this.props;
    const { orderItems, user: { loginEmail: email } } = activeFulfillment;
    const { localDimensions, haveDimensions } = this.state;
    if (!isEqual(localDimensions, dimensions) && orderItems.length === 1 && haveDimensions) {
      const { sku, userId } = orderItems[0];
      updateDimensions({ ...localDimensions, sku, userId });
    }
    this.setState({ email });
    fetchShippingRates({ email, ...activeFulfillment, ...localDimensions });
  }

  handleOk = () => {
    const { shippingRates, activeFulfillment, generateLabel } = this.props;
    const { selectedDate, localDimensions, email } = this.state;
    const { selectedRate } = shippingRates;
    generateLabel({ email, ...activeFulfillment, ...selectedRate, ...localDimensions, selectedDate });
    this.handleCancel();
    this.setState({isImageModalActive: true})
  }

  handleCancel = () => {
    const { closeLabelModal } = this.props;
    this.setState({areItemVerified: []});
    closeLabelModal();
    this.setState({
      localDimensions: {
        item_length: 0.0,
        length_unit: 'inches',
        item_width: 0.0,
        width_unit: 'inches',
        item_height: 0.0,
        height_unit: 'inches',
        item_weight: 0.0,
        weight_unit: 'oz'
      },
      weightUnit: 'oz',
      isImageModalActive: true
    });
  }

  handleDimentionsChange = (itemKey, unitKey, itemValue, unitValue) => {
    const { localDimensions } = this.state;
    this.setState({
      localDimensions: {
        ...localDimensions,
        [itemKey]: itemValue,
        [unitKey]: unitValue
      },
    })
  }

  handleUnitChange = (value, oldUnit, newUnit) => {
    const { localDimensions } = this.state;
    if(oldUnit === 'oz' && newUnit === 'lb'){
      this.setState({
        localDimensions: {
          ...localDimensions,
          item_weight: value / 16,
          weight_unit: 'lb'
        },
        weightUnit: 'lb'
      })
    } 
    else if(oldUnit === 'lb' && newUnit === 'oz'){
      this.setState({
        localDimensions: {
          ...localDimensions,
          item_weight: value * 16,
          weight_unit: 'oz'
        },
        weightUnit: 'oz'
      })
    }

  }

  showDimensions = () => {
    const { localDimensions, haveDimensions, weightUnit } = this.state;
    const { fetching } = this.props;
    const { item_length, item_width, item_height, item_weight, weight_unit } = localDimensions;
    return (
      <Spin style={{ height: '100%' }} tip="Loading ..." spinning={fetching}>
        <div>
          { !haveDimensions ? <h4>Enter Dimensions...</h4> : <h4>Confirm Dimensions...</h4> }
          <Form name="complex-form" onSubmit={this.getshippingRates} >
            <Form.Item className="dimensions-wrapper" label="Dimensions" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', marginRight: '35px' }}>
                <Text style={{ width: '110px' }}>Length (inches):</Text>
                <Form.Item
                  name="length"
                  rules={[{ required: true }]}
                  style={{ width: '65px', marginBottom: '0px' }}
                >
                  <InputNumber value={ item_length > 0 ? item_length : '' } onChange={(value) => this.handleDimentionsChange('item_length', 'length_unit', value, 'inches')} />
                </Form.Item>
              </div>
              <div style={{ display: 'flex', marginRight: '35px' }}>
                <Text style={{ width: '110px' }}>Width (inches):</Text>
                <Form.Item
                  name="width"
                  rules={[{ required: true }]}
                  style={{ width: '65px', marginBottom: '0px' }}
                >
                  <InputNumber value={ item_width > 0 ? item_width : '' } onChange={(value) => this.handleDimentionsChange('item_width', 'width_unit', value, 'inches')} />
                </Form.Item>
              </div>
              <div style={{ display: 'flex', marginRight: '35px' }}>
                <Text style={{ width: '110px' }}>Height (inches):</Text>
                <Form.Item
                  name="height"
                  rules={[{ required: true }]}
                  style={{ width: '65px', marginBottom: '0px' }}
                >
                  <InputNumber value={ item_height > 0 ? item_height : ''} onChange={(value) => this.handleDimentionsChange('item_height', 'height_unit', value, 'inches')} />
                </Form.Item>
              </div>
            </Form.Item>
            <Form.Item label="Weight" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex' }}>
                <Form.Item
                  name="weight"
                  rules={[{ required: true }]}
                  style={{ display: 'inline-block', width: '100px' }}
                >
                  <InputNumber value={ item_weight > 0 ? item_weight : ''} onChange={(value) => this.handleDimentionsChange('item_weight', 'weight_unit', value, weightUnit)} />
                </Form.Item>
                <Text style={{ width: '35px' }}>Unit:</Text>
                <Select defaultValue="oz" value={weightUnit} style={{ width: 70, paddingTop: '2px' }} onChange={ (unit) => this.handleUnitChange(item_weight, weight_unit, unit)} >
                  <Option value="lb">Lb</Option>
                  <Option value="oz">Oz</Option>
                </Select>
              </div>
            </Form.Item>
            <Form.Item colon={false}>
              <Button type="primary" size="large" htmlType="submit" style={{ width: '115px' }}>
                Get Rates
              </Button>
            </Form.Item>
          </Form>
        </div>
      </Spin>
    )
  }

  showRates = () => {
    const { ratesLoading, shippingRates } = this.props;
    const { selectedRate, rateList } = shippingRates || {};
    return (
      <div className={rateList ? "" : "div-disabled"} style={{ textAlign: 'start' }}>
        <Divider style={{ margin: '15px 0' }} />
        <h4>Carriers List</h4>
        <List
          className='carriers-list'
          loading={ratesLoading}
          itemLayout='horizontal'
          dataSource={rateList}
          renderItem={item => {
            const name = Object.keys(item)[0];
            return (
              <List.Item key={name}>
                <List.Item.Meta
                  title={`${CARRIERS[name]} (${SERVICES[item[name].serviceType]})`}
                />
                <div>${item[name].rate}</div>
              </List.Item>
            )
          }}
        />
        <h4>Selected Carrier</h4>
        <List
          className='selected-carrier'
          loading={ratesLoading}
          itemLayout='horizontal'
        >
          { rateList && rateList.length ?
            <List.Item >
              <List.Item.Meta
                title={`${CARRIERS[selectedRate.carrier]} (${SERVICES[selectedRate.serviceType]})`}
              />
              <div>${selectedRate.rate}</div>
            </List.Item>
            : ""
          }
        </List>
        <Divider style={{ margin: '15px 0' }} />
        <h4>Ship Date</h4>
        <DatePicker defaultValue={moment().utc()} format='YYYY/MM/DD' disabled={ratesLoading} allowClear={false} disabledDate={(date) => date && date < moment().utc().startOf('day')} onChange={(selectedDate) => { this.setState({ selectedDate }) }} />
        <Divider style={{ margin: '15px 0' }} />
        <Button icon='save' size='large' htmlType='submit' onClick={() => rateList && rateList.length ? this.handleOk() : "" } disabled={ratesLoading} type='primary' style={{ width: '115px' }}>Generate</Button>
      </div>

    )
  }

  handleVerifyItem = (item) => {
    const { areItemVerified } = this.state;
    const index = areItemVerified.indexOf(item)
    if(index > -1) {
      const newItems = [...areItemVerified];
      newItems.splice(index, 1);
      this.setState({areItemVerified: newItems})
    } else {
      areItemVerified.push(item)
      this.setState({areItemVerified})
    }
  }

  showPicture = () => {
    const { activeFulfillment } = this.props;
    const { orderItems } = activeFulfillment;
    const isSame = orderItems.every(item => item.sku === orderItems[0].sku);
    const isAmazonMarketplace = orderItems[0].marketplaceSource === 'amazon' ? true : false;
    const { areItemVerified } = this.state;
    if(isSame) {
      const Quantity = isAmazonMarketplace ? orderItems[0].quantity : orderItems.length;
      return (
        <>
          <h4 style={{ fontWeight: 600}}>Please make sure that you have received all of the item with respective qunatity.</h4>
          <Divider style={{ margin: '15px 0' }} />
          <div style={{ display: 'flex', alignContent: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{width: '85%'}}>
              <Checkbox
                defaultChecked={false}
                onChange={() => this.handleVerifyItem(orderItems[0].id)}
                style={{ marginBottom: '5px', fontWeight: 'normal', display: 'flex' }}>
                <h4 >SKU: {orderItems[0].sku}</h4>
              </Checkbox>
              <h4 >Title: {orderItems[0].title}</h4>
              <h4 >Source Order Id: {orderItems[0].supplierOrder?.sourceOrderId}</h4>
              <h4 >Quantity: {Quantity}</h4>
            </div>
            <img
              style={{width: '15%', height: '90px'}}
              src={orderItems[0].imageUrl ? orderItems[0].imageUrl : noImageFound}
            />
          </div>
          <Divider style={{ margin: '15px 0' }} />
          <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between' }}>
            <Button icon='save' size='large' htmlType='submit' type='primary' style={{ width: '115px' }} disabled={areItemVerified.length !== orderItems.length} onClick={() => this.setState({isImageModalActive: false})}>Next</Button>
          </div>
        </>
      )
    } else {
      return (
        <>
        <h4 style={{ fontWeight: 600}}>Please make sure that you have received all of the item with respective qunatity.</h4>
        <Divider style={{ margin: '15px 0' }} />
        {
          orderItems.map( (item) => (
            <div style={{ display: 'flex', alignContent: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{width: '85%'}}>
                <Checkbox
                  defaultChecked={false}
                  onChange={() => this.handleVerifyItem(item.id)}
                  style={{ marginBottom: '5px', fontWeight: 'normal', display: 'flex' }}>
                  <h4 >SKU: {item.sku}</h4>
                </Checkbox>
                <h4 >Title: {item.title}</h4>
                <h4 >Source Order Id: {item.supplierOrder?.sourceOrderId}</h4>
                <h4 >Quantity: {item.quantity}</h4>
              </div>
              <img
                style={{width: '15%', height: '90px'}}
                src={item.imageUrl ? item.imageUrl : noImageFound}
              />
            </div>
          ))
        }
        <Divider style={{ margin: '15px 0' }} />
          <div style={{ display: 'flex', alignItems: 'end', justifyContent: 'space-between' }}>
            <Button icon='save' size='large' htmlType='submit' type='primary' style={{ width: '115px' }} disabled={areItemVerified.length !== orderItems.length} onClick={() => this.setState({isImageModalActive: false})}>Next</Button>
          </div>
        </>
      )
    }
  }
  render() {
    const { isLabelModalVisible } = this.props;
    const { isImageModalActive } = this.state;
    return (
      <div style={{ height: isLabelModalVisible ? '100%' : '0px'}}>
        <Modal
          title='Generate Label'
          visible={isLabelModalVisible}
          style={{ width: '50%' }}
          bodyStyle={{ backgroundColor: 'rgb(240, 242, 245)' }}
          width='50%'
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.handleCancel}
        >
          {
            (isLabelModalVisible && isImageModalActive) && this.showPicture()
          }
          {/* <Divider style={{ margin: '15px 0' }} /> */}
          {
            !isImageModalActive && this.showDimensions()
          }
          {/* <Divider style={{ margin: '15px 0' }} /> */}
          {
            !isImageModalActive && this.showRates()
          }
        </Modal>
      </div>
    );
  }
}

export default LabelModal;
