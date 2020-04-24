import React, { Component } from 'react'
import { Drawer, Upload, Icon, Progress, Divider, Carousel } from 'antd';
import axios from 'axios';

const { Dragger } = Upload;
export default class AddToNewShipmentDrawer extends Component {

  handleUploadImages = ({ file, onError, onProgress, onSuccess }) => {
    const { name, type } = file;
  
    Promise.all([
      this.getPresignedURL({ name, type }),
      this.handleFileObjectToBuffer({ file })
    ])
      .then(([{ presignedUrl }, buffer ]) => {
        const { url } = presignedUrl || {};

        this.uploadToS3({
          url,
          buffer,
          type,
          onProgress,
          onError,
          onSuccess
        });
      })
      .catch((error) => onError(error));
  }

  handleFileObjectToBuffer = ({ file }) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = () => resolve (reader.result);
      reader.onerror = (error) => reject(error);
    });
  }

  uploadToS3 = ({ url, buffer, type, onProgress, onSuccess, onError }) => {
    return axios({
      method: 'PUT',
      url,
      data: buffer,
      headers: { 'Content-Type': type },
      onUploadProgress: ({ loaded, total }) => onProgress({ percent: (loaded / total) * 100 })
    })
      .then(() => onSuccess(url.split(/[?#]/)[0]))
      .catch((error) => onError(error));
  };

  getPresignedURL = ({ name, type }) => {
    return axios({
      method: 'POST',
      url: `/api/v2/outbound_shipments/presigned_urls`,
      data: {
        file_list: JSON.stringify([
          {
            file_name: name,
            content_type: type
          }
        ])
      }
    })
      .then(({ data }) => {
        const { urls } = data || {};
  
        if (!urls || !urls.length) {
          throw new Error('Presigned URL not found');
        }
        return { presignedUrl: urls[0] };
      });
  };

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
            accept='image/*'
            beforeUpload={(e, f) => console.log('Before Uploading', e, f)}
            onChange={(e) => console.log('on change', e)}
            customRequest={this.handleUploadImages}>
            <>
              <p className="ant-upload-drag-icon">
                <Icon type="inbox" />
              </p>
              <p className="ant-upload-text">Click or drag file to this area to upload</p>
              <p className="ant-upload-hint">Support for a single or bulk upload. Strictly prohibit from uploading company data or other band files</p>
            </>
          </Dragger>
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
