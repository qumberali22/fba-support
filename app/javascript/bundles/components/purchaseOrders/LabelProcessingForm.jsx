import React from "react";
import { Modal, Button, Divider, List, DatePicker } from 'antd';
class LabelModal extends React.Component {
  state = {
    visible: false,
    initLoading: false,
    selectedDate: moment(new Date()).format("YYYY/MM/DD").toString(),
    dimensions: {}
  }

  componentDidMount() {
  }

  componentDidUpdate(prevProps, prevState) {
    const { fetchShippingRates, activeFulfillment, fetchDimension } = this.props;
    if (this.props.isLabelModalVisible !== prevProps.isLabelModalVisible && this.props.isLabelModalVisible) {
      const { sku } = activeFulfillment;
      fetchDimension(sku).then(({payload: dimensions}) => {
        this.setState({dimensions});
        fetchShippingRates({ ...activeFulfillment, ...dimensions });
      });
    }
  }

  handleOk = () => {
    const { shippingRates, activeFulfillment, generateLabel, closeLabelModal } = this.props;
    const { selectedDate, dimensions } = this.state;
    const { selectedRate } = shippingRates;
    generateLabel({ ...activeFulfillment, ...selectedRate, ...dimensions, selectedDate });
    closeLabelModal();
  }

  handleCancel = () => {
    const { closeLabelModal } = this.props;
    closeLabelModal();
  }

  getRates = () => {
    const { ratesLoading, shippingRates } = this.props;
    const { selectedRate, rateList } = shippingRates;
    return (
      <div style={{ textAlign: 'start' }}>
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
                  title={`${name}(${item[name].serviceType})`}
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
                title={`${selectedRate.carrier}(${selectedRate.serviceType})`}
              />
              <div>${selectedRate.rate}</div>
            </List.Item>
          }
        </List>
        <Divider style={{margin: '15px 0'}}/>
          <h4>Ship Date</h4>
          <DatePicker defaultValue={moment()} format='YYYY/MM/DD' disabled={ratesLoading} onChange={(selectedDate) => {this.setState({selectedDate: moment(selectedDate).format("YYYY/MM/DD")})}} />
        <Divider style={{margin: '15px 0'}}/>
        <Button icon='save' size='large' htmlType='submit' onClick={this.handleOk} disabled={ratesLoading} type='primary'>Generate</Button>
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
          style={{ width: '25%' }}
          bodyStyle={{ backgroundColor: 'rgb(240, 242, 245)' }}
          width='25%'
          maskClosable={false}
          footer={null}
          destroyOnClose={true}
          onCancel={this.handleCancel}
        >
          {
            this.getRates()
          }
        </Modal>
      </div>
    );
  }
}

export default LabelModal;