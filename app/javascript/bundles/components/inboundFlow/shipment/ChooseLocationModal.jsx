import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, Tooltip, Select } from 'antd';

const { Option } = Select;
class ChooseLocationModal extends Component {
  state = {
    locationId: ''
  }

  handleAttachLocation = () => {
    const { selectedInboundShipmentId, attachLocation } = this.props;
    const { locationId } = this.state;

    attachLocation({
      id: selectedInboundShipmentId,
      locationId
    });
  }

  setLocationId = (id) => {
    this.setState({ locationId: id });
  }

  render() {
    const { isChooseLocationModalOpen, onClose, shipmentLocataions } = this.props;
    const { fetching, locations = [] } = shipmentLocataions || {};

    const locationOption = locations.map(({ id, location_number}) => <Option key={id}>{location_number}</Option>);
    return (
      <Modal
        visible={isChooseLocationModalOpen}
        title='Choose Locations'
        onCancel={onClose}
        onOk={this.handleAttachLocation}
        destroyOnClose={true}>
        <div>
          <Spin tip='Loading...' spinning={fetching}>
            <Select
              allowClear
              showSearch
              placeholder='Select location'
              onChange={this.setLocationId}
              style={{ width: '100%' }}>
              {locationOption}
            </Select>
          </Spin>
        </div>
      </Modal>
    );
  }
}

export default ChooseLocationModal;
