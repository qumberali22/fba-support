import React, { Component } from 'react'
import { Drawer, Upload, Icon, Progress, Divider, Carousel } from 'antd';

const { Dragger } = Upload;
export default class AddToNewShipmentDrawer extends Component {

  render() {
    const { isUploadPuctureDrawerOpen, selectedWorkOrder, uploadGatedImages } = this.props;

    return (
      <Drawer
        width='50%'
        title={
          <div>
            <span>Upload Images</span>
            <span style={{
              fontSize: '13px',
              color: 'gray',
              marginLeft: '7px',
              fontWeight: 'normal'
            }}>
            </span>
          </div>
        }
        style={{ marginTop: '54px' }}
        visible={isUploadPuctureDrawerOpen}
        destroyOnClose={true}
        closable={false}
        onCancel={this.handleClose}>
        <div>
          <Dragger
            multiple={true}
            action='/api/v2/outbound_shipments/presigned_urls'
            beforeUpload={(e, f) => console.log('Before Uploading', e, f)}
            onChange={(e) => console.log('on change', e)}
            customRequest={uploadGatedImages}>
            <>
              <p className="ant-upload-drag-icon">
                <Icon type="inbox" />
              </p>
              <p className="ant-upload-text">Click or drag file to this area to upload</p>
              <p className="ant-upload-hint">Support for a single or bulk upload. Strictly prohibit from uploading company data or other band files</p>
            </>
          </Dragger>
          <Progress />
          <Divider />
          <Carousel>
            {
              [
                'https://picsum.photos/700/400',
                'https://picsum.photos/700/400',
                'https://picsum.photos/700/400',
                'https://picsum.photos/700/400',
                'https://picsum.photos/700/400',
                'https://picsum.photos/700/400'
              ]
                .map((image, i) => (
                  <img
                    key={i}
                    src={image}
                    style={{ height: '200px'}}
                  />
                ))
            }
          </Carousel>
        </div>
      </Drawer>
    );
  }
}
