import React, { Component } from 'react';
import { Spin, Input, Button, Modal } from 'antd';

class RelabelModal extends Component {
  state = {
    asin: '',
    sku: '',
    isAsinVefired: false
  }

  lookupListing = (e, id) => {
    const { lookupExistingListing } = this.props;
    const asin = e.target.value;
    console.log('this is the asin: ', asin, id);

    if (asin && asin.length === 10) {
      lookupExistingListing(asin , id).then(() => {
        this.setState({ isAsinVefired: true });
        this.setState({ asin });
      });
    } else {
      this.setState({ isAsinVefired: false });
      this.setState({ asin: '' });
    }
  }

  saveForRelisting = () => {
    const { saveReListing, relist_sku, selectedRow } = this.props;
    const { asin, sku } = this.state;
    const { id } = selectedRow || {};
    if ((!sku) && relist_sku && relist_sku.length) {
      saveReListing(id, asin, relist_sku)
        .then(this.onCloseHandler)
        .catch(this.onCloseHandler);
    } else {
      saveReListing(id, asin, sku)
        .then(this.onCloseHandler)
        .catch(this.onCloseHandler);
    }
  }

  modelContent = () => {
    const { isAsinVefired } = this.state;
    const { relist_sku, fetching, selectedRow } = this.props;

    const { stored_item, user } = selectedRow || {};
    const { vendorasin } = stored_item || {};
    const showSKUField = () => {
      if (isAsinVefired) {
        if (relist_sku) {
          return (<Input key='existingSKU' disabled value={relist_sku} addonBefore='Existing SKU'></Input>)
        }

        return (<Input key='newSKU' addonBefore='New SKU' onChange={({ target: { value }}) => this.setState({ sku: value })}></Input>)
      }

      return (<div> Please enter valid ASIN !</div>);
    }

    const oldValue = (vendorasin && vendorasin.asin) || (vendorasin && vendorasin.upc) || 'N/A';

    return (
      <div>
        <Spin tip='Loading...' spinning={fetching}>
          <p>
            Use this form if you want to relabel the <b>{oldValue}</b> with a different ASIN.
          </p>
          <Input addonBefore='New ASIN' style={{ marginBottom: 10 }} onChange={(e) => this.lookupListing(e,user.id)}></Input>
          <div style={{ textAlign: 'center' }}>
            {showSKUField()}
          </div>
        </Spin>
      </div>
    );
  }

  onCloseHandler = () => {
    const { onClose } = this.props;
    this.setState({ isAsinVefired: false});
    onClose();
  }

  render() {
    const { isAsinVefired } = this.state;
    const { fetching, isModalForReListVisible, selectedRow } = this.props;
    return (
      <div>
        <Modal
          title='SHIPBACK -> RELABEL PRODUCT'
          visible={isModalForReListVisible}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          footer={[
            <Button key='cancel' onClick={this.onCloseHandler} style={{ marginRight: '5px' }}>
              CANCEL
            </Button>,
            isAsinVefired ?
              <Button key='quantity' style={{ marginRight: '5px' }} loading={fetching} onClick={() => this.saveForRelisting()}>
                {fetching ? 'RELABELING' : 'RELABEL'}
              </Button>
              :
              <Button key='disabled' style={{ marginRight: '5px' }} disabled>
                RELABEL
              </Button>
          ]}
        >
          {this.modelContent()}
        </Modal>
      </div>
    );
  }
}

export default RelabelModal;