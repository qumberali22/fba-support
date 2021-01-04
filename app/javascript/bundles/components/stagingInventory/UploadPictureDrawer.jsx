import React, { Component } from 'react'
import { Drawer, Upload, Icon, Avatar, Divider, Carousel, Button } from 'antd';
import axios from 'axios';

const { Dragger } = Upload;
export default class AddToNewShipmentDrawer extends Component {
  state = {
    urls: [{
      url: '',
      name: ''
    }],
    fileList: []
  }

  handleUploadImages = ({ file, onError, onProgress, onSuccess }) => {
    const { name, type } = file;
    console.log('name is and type is : ', name, type);

    Promise.all([
      this.getPresignedURL({ name, type }),
      this.handleFileObjectToBuffer({ file })
    ])
      .then(([{ presignedUrl }, buffer]) => {
        const { url } = presignedUrl || {};
        console.log('this is the buffer: ', buffer);

        this.uploadToS3({
          url,
          buffer,
          type,
          onProgress,
          onError,
          onSuccess,
          name
        });
      })
      .catch((error) => onError(error));
  }

  handleFileObjectToBuffer = ({ file }) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  }

  uploadToS3 = ({ url, buffer, type, onProgress, onSuccess, onError, name }) => {
    return axios({
      method: 'PUT',
      url,
      data: buffer,
      headers: { 'Content-Type': type },
      onUploadProgress: ({ loaded, total }) => onProgress({ percent: (loaded / total) * 100 })
    })
      .then(() => onSuccess({
        url: url.split(/[?#]/)[0],
        name
      }))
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

  handleOnChange = ({ fileList = [] }) => {
    const { urls } = this.state;
    const newUrls = [];
    debugger
    fileList.forEach(({ response }) => {
      if (response && !urls.some(({ id, name }) => !id && name == response.name)) newUrls.push({ ...response });
    });

    this.setState({
      urls: [...urls, ...newUrls],
      fileList
    });
  }

  handleOnSubmit = () => {
    const { submitGatedPitcure, selectedWorkOrder, getStagingInventory } = this.props;
    const { id } = selectedWorkOrder || {};
    let { fileList } = this.state;

    const urls = [];
    fileList.forEach(({ response }) => {
      if (response) urls.push({ ...response });
    });

    submitGatedPitcure({
      imageUrls: urls,
      id
    })
      .then(() => getStagingInventory());
  }

  render() {
    const { isUploadPuctureDrawerOpen, gatedActions, onClose } = this.props;
    const { fetching } = gatedActions || {};
    const { urls, fileList } = this.state;

    return (
      <Drawer
        width='50%'
        height='100%'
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
        closable={true}
        onClose={() => {
          onClose();
          this.setState({ fileList: [], urls: [{ url: '' }] });
        }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 160px)'
        }}>
          <div
            style={{ height: '40%' }}
            id="wrapper_dragger">
            <Dragger
              multiple={true}
              accept='image/*'
              beforeUpload={(e, f) => console.log('Before Uploading', e, f)}
              onChange={this.handleOnChange}
              customRequest={this.handleUploadImages}
              fileList={fileList}>
              <div className="ant-upload-drag-icon">
                <Icon type="inbox" /> Click or drag file to this area to upload
              </div>
            </Dragger>
          </div>
          <div style={{ height: '50%' }}>
            <Carousel>
              {
                urls.map((image, i) => {
                  const { url } = image || {};
                  return <Avatar key={i} shape="square" icon="file-jpg" src={url} size={200} />
                })
              }
            </Carousel>
            {(!urls || !urls.length) && <Avatar shape="square" icon="file-jpg" style={{ width: '100%' }} size={200} />}
          </div>
          <div style={{ height: '10%' }}>
            <Button
              type='primary'
              loading={fetching}
              disabled={!fileList || !fileList.length || !fileList.some(({ response }) => response)}
              onClick={this.handleOnSubmit}
              style={{ marginTop: '20px' }}>
              Submit
            </Button>
          </div>
        </div>
      </Drawer>
    );
  }
}
