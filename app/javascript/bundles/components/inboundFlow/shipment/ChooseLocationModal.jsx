import React, { Component } from 'react'
import { Modal, PageHeader, Spin, Button, Tooltip, Select } from 'antd';

const { Option } = Select;
class ChooseLocationModal extends Component {
  state = {
    locationId: ''
  }

  handleAttachLocation = () => {
    const { selectedInboundShipmentId, attachLocation, getShipments } = this.props;
    const { locationId } = this.state;

    attachLocation({
      id: selectedInboundShipmentId,
      locationId
    })
      .then(() => {
        this.handleClose();
        getShipments();
      });
  }

  setLocationId = (id) => {
    this.setState({ locationId: id });
  }

  handleClose = () => {
    const { onClose } = this.props;

    this.setState({ locationId: '' });
    onClose();
  }

  render() {
    const { isChooseLocationModalOpen, onClose, shipmentLocataions } = this.props;
    const { fetching, locations = [] } = shipmentLocataions || {};
    const { locationId } = this.state;

    const locationOption = locations.map(({ id, location_number}) => <Option key={id}>{location_number}</Option>);
    return (
      <Modal
        visible={isChooseLocationModalOpen}
        title='Choose a Location'
        onCancel={this.handleClose}
        onOk={this.handleAttachLocation}
        okButtonProps={{
          disabled: !locationId
        }}
        destroyOnClose={true}>
        <div>
          <Spin tip='Loading...' spinning={fetching}>
            <Select
              allowClear
              showSearch
              notFoundContent='All shipment locations have been occupied'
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
