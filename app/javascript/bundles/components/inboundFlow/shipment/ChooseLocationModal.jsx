import React, { Component } from 'react'
import { Modal, Spin, Button, Select, Input, Tag } from 'antd';

const { Option } = Select;
const { Group } = Input;
class ChooseLocationModal extends Component {
  state = {
    locationId: ''
  }

  handleAttachLocation = () => {
    const { selectedRow, attachLocation, getShipments } = this.props;
    const { locationId } = this.state;
    const { id } = selectedRow || {};

    attachLocation({ id, locationId })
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
    const { isChooseLocationModalOpen, shipmentLocataions, AddNewShipmentLocation, showLocations, selectedRow } = this.props;
    const { fetching, locations = [] } = shipmentLocataions || {};
    const { locationId } = this.state;

    const { shipment_id, shipment_name, locations: attachedLocation } = selectedRow || {};

    const locationOption = locations.map(({ id, location_number }) => <Option key={id}>{location_number}</Option>);
    return (
      <Modal
        visible={isChooseLocationModalOpen}
        title={
          <div>
            <span>Choose a Location</span>
            <span style={{ fontSize: '13px', color: 'gray', marginLeft: '7px', fontWeight: 'normal' }}>
              {shipment_id} | {shipment_name}
            </span>
          </div>
        }
        onCancel={this.handleClose}
        onOk={this.handleAttachLocation}
        okButtonProps={{
          disabled: !locationId
        }}
        destroyOnClose={true}>
        <div>
          {(attachedLocation && attachedLocation.length > 0) && <Tag color='red' style={{ marginBottom: '10px' }}>Location already attached</Tag>}
          <Spin tip='Loading...' spinning={fetching}>
            <Group compact>
              <Select
                allowClear
                showSearch
                notFoundContent='All shipment locations have been occupied'
                getPopupContainer={trigger => trigger.parentNode}
                placeholder='Select location'
                onChange={this.setLocationId}
                style={{ width: 'calc(100% - 32px)' }}>
                {locationOption}
              </Select>
              <Button
                type='primary'
                icon='plus'
                onClick={() => AddNewShipmentLocation().then(() => showLocations({ availableLocationsOnly: true }))}
              />
            </Group>
          </Spin>
        </div>
      </Modal>
    );
  }
}

export default ChooseLocationModal;
