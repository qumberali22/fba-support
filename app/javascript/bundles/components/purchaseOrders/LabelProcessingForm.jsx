import React from "react";
import { Modal, Button, Divider, List, DatePicker, Form, Typography, Spin, InputNumber } from 'antd';
const { confirm } = Modal;
const { Text } = Typography;
import { isEqual } from 'lodash'
import { CARRIERS, SERVICES } from '../../constants/aoStatus';
class LabelModal extends React.Component {
  state = {
    visible: false,
    initLoading: false,
    selectedDate: moment(new Date()).format("YYYY/MM/DD").toString(),
    localDimensions: {}
  }

  componentDidMount() {
  }

  componentDidUpdate(prevProps, prevState) {
    const { activeFulfillment, fetchDimensions } = this.props;
    if (this.props.isLabelModalVisible !== prevProps.isLabelModalVisible && this.props.isLabelModalVisible) {
      const { sku } = activeFulfillment;
      fetchDimensions(sku).then(({ payload: dimensions }) => {
        this.setState({ localDimensions: dimensions });
      });
    }
  }

  getshippingRates = (e) => {
    e.preventDefault();
    const { fetchShippingRates, activeFulfillment, dimensions, updateDimensions } = this.props;
    const { sku } = activeFulfillment;
    const { localDimensions } = this.state;
    if(!isEqual(localDimensions,dimensions)){
      updateDimensions({...localDimensions, sku});
    }
    fetchShippingRates({ ...activeFulfillment, ...localDimensions }); 
  }

  handleOk = () => {
    const { shippingRates, activeFulfillment, generateLabel, closeLabelModal } = this.props;
    const { selectedDate, localDimensions } = this.state;
    const { selectedRate } = shippingRates;
    generateLabel({ ...activeFulfillment, ...selectedRate, ...localDimensions, selectedDate });
    closeLabelModal();
  }

  handleCancel = () => {
    const { closeLabelModal } = this.props;
    closeLabelModal();
    this.setState({localDimensions: {}});
  }

  handleDimentionsChange = (key, value) => {
    const { localDimensions } = this.state;
    this.setState({
      localDimensions: {
        ...localDimensions,
        [key]: value
      }
    })
  }

  showDimensions = () => {
    const { localDimensions } = this.state;
    const { fetching } = this.props;
    return (
      <Spin style={{ height: '100%' }} tip="Loading ..." spinning={fetching}>
        <div>
        <h4>Confirm Dimensions...</h4>
          <Form name="complex-form" onSubmit={this.getshippingRates} >
            <Form.Item className="dimensions-wrapper" label="Dimensions" style={{ marginBottom: 0}}>
              <div style={{display: 'flex', marginRight: '35px'}}>
                <Text style={{width: '85px'}}>Length (mm):</Text>
                <Form.Item
                  name="length"
                  rules={[{ required: true }]}
                  style={{  width: '65px', marginBottom: '0px' }}
                >
                  <InputNumber value={localDimensions.item_length} onChange={(value) => this.handleDimentionsChange('item_length', value)}/>
                </Form.Item>
              </div>
              <div style={{display: 'flex', marginRight: '35px'}}>
                <Text style={{width: '85px'}}>Width (mm):</Text>
                <Form.Item
                  name="width"
                  rules={[{ required: true }]}
                  style={{ width: '65px', marginBottom: '0px' }}
                >
                  <InputNumber value={localDimensions.item_width} onChange={(value) => this.handleDimentionsChange('item_width', value)}/>
                </Form.Item>
              </div>
              <div style={{display: 'flex', marginRight: '35px'}}>
                <Text style={{width: '85px'}}>Height (mm):</Text>
                <Form.Item
                  name="height"
                  rules={[{ required: true }]}
                  style={{  width: '65px', marginBottom: '0px' }}
                >
                  <InputNumber value={localDimensions.item_height} onChange={(value) => this.handleDimentionsChange('item_height', value)}/>
                </Form.Item>
              </div>
            </Form.Item>
            <Form.Item label="Weight (g)" style={{ marginBottom: 0 }}>
              <div style={{display: 'flex'}}>
                <Form.Item
                  name="weight"
                  rules={[{ required: true }]}
                  style={{ display: 'inline-block', width: '60px' }}
                >
                  <InputNumber value={localDimensions.item_weight} onChange={(value) => this.handleDimentionsChange('item_weight', value)}/>
                </Form.Item>
              </div>
            </Form.Item>
            <Form.Item colon={false}>
              <Button type="primary" size="large" htmlType="submit" style={{width: '115px'}}>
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
    const { selectedRate, rateList } = shippingRates;
    return (
      <div className={rateList ? "" : "div-disabled"} style={{ textAlign: 'start' }}>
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
          {selectedRate &&
            <List.Item >
              <List.Item.Meta
                title={`${CARRIERS[selectedRate.carrier]} (${SERVICES[selectedRate.serviceType]})`}
              />
              <div>${selectedRate.rate}</div>
            </List.Item>
          }
        </List>
        <Divider style={{ margin: '15px 0' }} />
        <h4>Ship Date</h4>
        <DatePicker defaultValue={moment()} format='YYYY/MM/DD' disabled={ratesLoading} onChange={(selectedDate) => { this.setState({ selectedDate: moment(selectedDate).format("YYYY/MM/DD") }) }} />
        <Divider style={{ margin: '15px 0' }} />
        <Button icon='save' size='large' htmlType='submit' onClick={this.handleOk} disabled={ratesLoading} type='primary' style={{width: '115px'}}>Generate</Button>
      </div>

    )
  }
  render() {
    const { isLabelModalVisible } = this.props;
    return (
      <div>
        <Modal
          title='Generate Label'
          visible={isLabelModalVisible}
          style={{ width: '45%' }}
          bodyStyle={{ backgroundColor: 'rgb(240, 242, 245)' }}
          width='45%'
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.handleCancel}
        >
          {
            this.showDimensions()
          }
          {
            this.showRates()
          }
        </Modal>
      </div>
    );
  }
}

export default LabelModal;