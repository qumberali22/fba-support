import React, { Component, Fragment } from 'react';
import { Modal, Form, Input, Divider, Button, Select, Tooltip } from 'antd';
import HistoryLowerGrid from './HistoryGrid';



class HistoryModal extends Component {

  state = {
    addLocations: false,
    locationPallet: '',
    locationRow: '',
    locationSelected: ''
  }

  locationAddHandler = ({ target: { value } }, locationCat) => {

    if (locationCat === 'locationPallet') {
      this.setState({ locationPallet: value });
    } else {
      this.setState({ locationRow: value });
    }
  }


  validateQuantities = (rule, value, callback) => {
    if (value && !(value > 0)) {
      callback('Please Enter a valid Value')
    } else {
      callback()
    }
  }


  addItem = (userId, selectedPendingPoId) => {


    const { form, savePendingPos, getSavedHistory } = this.props;
    const { locationSelected } = this.state;

    const { validateFieldsAndScroll, resetFields } = form;

    validateFieldsAndScroll((err, values) => {
      if (err) return;

      const { sellableQuantity, un_sellableQuantity } = values || {};

      if (locationSelected) {
        savePendingPos(selectedPendingPoId, locationSelected, sellableQuantity, un_sellableQuantity).then(({ success }) => {
          getSavedHistory(selectedPendingPoId).then(() => {
            this.setState({ locationPallet: '', locationRow: '', locationSelected: '' });
            resetFields();
          })
        })
      }
    })
  }


  locationChangeHandler = (value) => {
    if (value) {
      this.setState({ locationSelected: value });
    } else {
      this.setState({ locationSelected: '' });
    }
  }


  saveNewLocation = (userId) => {
    const { saveNewLocations } = this.props;
    const { locationPallet, locationRow } = this.state
    saveNewLocations(locationPallet, locationRow, userId);
    this.setState({ locationPallet: '', locationRow: '' })
  }

  editGridData = (data) => {

  }


  render() {
    const { closeHistoryModal, seeHistoryButton, form, addToInternalStorageGridData, saveNewLocations, locations, selectedPendingPoId } = this.props;
    const { addLocations, locationPallet, locationRow, locationSelected } = this.state;
    const { vendor } = addToInternalStorageGridData || {}
    const { user } = vendor || {};
    const { id: userId } = user || {}
    const { getFieldDecorator } = form;

    const locat = locations && locations.map(({ pallet, row, id, warehouse_id }, index) => {
      return <Option key={index} value={`${id}`}>{pallet}{row}</Option>
    })

    const formValuesHash = form.getFieldsValue();
    const { sellableQuantity } = formValuesHash;

    return (
      <Modal
        width="70%"
        title="Receive History"
        destroyOnClose={true}
        visible={seeHistoryButton}
        okText="Add To History"
        onCancel={closeHistoryModal}
        footer={null}
      >
        <div>
          <Form>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div style={{ width: '40%', marginLeft: '0.5rem' }}>
                <Form.Item>
                  {
                    getFieldDecorator('sellableQuantity', {
                      rules: [
                        { required: true, message: 'Please Enter the Sellable Quantity' },
                        { validator: this.validateQuantities }
                      ]
                    })(
                      <Input
                        addonBefore="Sellable Quantity"
                        width="90%"
                      />
                    )
                  }
                </Form.Item>
              </div>
              <div style={{ width: '40%', marginLeft: '0.5rem' }}>
                <Form.Item>
                  {
                    getFieldDecorator('un_sellableQuantity', {
                      rules: [
                        { required: false, message: 'Please Enter the UnSellable Quantity' },
                        { validator: this.validateQuantities }
                      ]
                    })(
                      <Input
                        addonBefore="Un-Sellable Quantity"
                        width="90%"
                      />
                    )
                  }
                </Form.Item>
              </div>

              <div style={{ width: '40%', marginLeft: '0.5rem', paddingTop: '0.4rem' }}>
                <Select
                  style={{ width: '100%', marginRight: 5 }}
                  placeholder='Pick A Location'
                  onChange={(value) => this.locationChangeHandler(value)}
                  value={this.state.locationSelected ? this.state.locationSelected : 'Pick A Location'}
                  allowClear
                >
                  {locat}
                </Select>
              </div>
              <div style={{ width: '10%', marginLeft: '0.5rem', paddingTop: '0.4rem' }}>
                <Tooltip title="Add Locations">
                  <Button
                    icon="plus"
                    type="primary"
                    width="10%"
                    onClick={() => this.setState({ addLocations: true })}
                  />
                </Tooltip>
              </div>
            </div>
          </Form>
          <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            <Button
              type="primary"
              disabled={(locationSelected !== '' && (sellableQuantity && sellableQuantity !== undefined)) ? false : true}
              onClick={() => this.addItem(userId, selectedPendingPoId)}
            >Receive Item</Button>

          </div>
        </div>
        {
          addLocations ?
            <Fragment>
              <Divider />
              <h4>Add Locations</h4>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div style={{ width: '50%', marginLeft: '0.5rem' }}>
                  <Input
                    addonBefore="Pallet"
                    value={locationPallet}
                    width="100%"
                    onChange={(e) => this.locationAddHandler(e, 'locationPallet')}
                  />
                </div>
                <div style={{ width: '50%', marginLeft: '0.5rem' }}>
                  <Input
                    addonBefore="Row"
                    width="100%"
                    value={locationRow}
                    onChange={(e) => this.locationAddHandler(e, 'locationRow')}
                  />
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>

                <Button
                  type="primary"
                  loading={false}
                  disabled={(locationPallet.trim() == '' || locationRow.trim() == '') ? true : false}
                  onClick={() => this.saveNewLocation(userId)}
                >
                  Add Location
                </Button>

              </div>
            </Fragment>
            : null
        }
        <Divider />
        <HistoryLowerGrid
          {...this.state}
          {...this.props}
          editFields={(data) => this.editGridData(data)}
          selectedPendingPoId={selectedPendingPoId}
          locat={locat}
        />
      </Modal>
    )
  }
}

export default Form.create({ name: 'see_history-form' })(HistoryModal);