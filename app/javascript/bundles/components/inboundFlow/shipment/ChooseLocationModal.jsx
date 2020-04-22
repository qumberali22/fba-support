import React, { Component } from 'react'
import { Modal, Spin, Button, Select, Input } from 'antd';

const { Option } = Select;
const { Group } = Input;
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
    const { isChooseLocationModalOpen, shipmentLocataions, AddNewShipmentLocation, showLocations } = this.props;
    const { fetching, locations = [] } = shipmentLocataions || {};
    const { locationId } = this.state;

    const locationOption = locations.map(({ id, location_number }) => <Option key={id}>{location_number}</Option>);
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
            <Group compact>
              <Select
                allowClear
                showSearch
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
