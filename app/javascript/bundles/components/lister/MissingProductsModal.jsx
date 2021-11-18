import React, { Component } from 'react';
import { Modal, Input, Tooltip, Icon, Button, Spin } from 'antd'

class MissingProductsModal extends Component {

  state = {
    keyword: ''
  }

  setKeyword = ({ target: { value } }) => {
    this.setState({ keyword: value })
  }

  searchSkuItemIdHandler = () => {
    const { searchSkuItemId } = this.props
    searchSkuItemId(this.state.keyword)
  }

  render() {

    const { openMissingProductsModal, closeMissingProductsModal, source_item_identifier_obj, fetchingSourceItemIdentifier } = this.props
    const { platform, source_item_identifier, source_url } = source_item_identifier_obj || {}

    return (
      <Modal
        visible={openMissingProductsModal}
        destroyOnClose
        width='40%'
        title='Get Missing Products Details'
        destroyOnClose={true}
        closable={true}
        okText={'Update'}
        cancelText='Cancel'
        onCancel={closeMissingProductsModal}
        footer={null}
        bodyStyle={{ height: '18rem' }}
      >
        <Spin tip="Loading ..." spinning={fetchingSourceItemIdentifier}>

          <Input
            style={{ width: '100%' }}
            suffix={
              <Tooltip title="Sku/Item id">
                <Icon type="question-circle" />
              </Tooltip>
            }
            placeholder="Search Keyword"
            onChange={(e) => {
              e.persist();
              this.setKeyword(e)
            }}
          />

          <div
            style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}
          >
            <Button
              type="primary"
              onClick={this.searchSkuItemIdHandler}
            >
              Get Product
          </Button>
          </div>



          {source_item_identifier ?
            <div style={{ marginTop: '2rem' }}>
              Product : <a href={source_url} target='_blank' >{source_item_identifier}</a>
              <div style={{ display: 'flex' }}>
                Platform:<span style={{ fontWeight: 'bold', paddingTop: '0.3rem', paddingLeft: '0.3rem' }}><h5>{` ${platform}`}</h5></span>
              </div>
            </div>
            : null}
        </Spin>
      </Modal>
    )
  }
}


export default MissingProductsModal