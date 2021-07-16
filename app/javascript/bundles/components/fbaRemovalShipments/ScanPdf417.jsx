import React from "react";
import { Divider, Spin, PageHeader, Icon, Radio, Button, Alert, notification, Upload, Card, Modal, Select } from 'antd';
import { BrowserPDF417Reader, BrowserMultiFormatReader, NotFoundException } from '@zxing/library';
import Compressor from 'compressorjs';
import adapter from 'webrtc-adapter';

const { Option } = Select;

class ScanPDF417 extends React.Component {

  constructor(props) {
    super(props);
    this.codeReader = null;
  }
  state = {
    fileList: [],
    result: '',
    scanMode: 'live',
    fetching: false
  }

  componentDidMount() {
    this.codeReader = new BrowserMultiFormatReader();
    this.getReadyToStream();
  }

  getReadyToStream = () => {
    navigator.mediaDevices.getUserMedia({ video: true }).then(() => {
      this.codeReader.listVideoInputDevices()
        .then((videoInputDevices) => {
          if (videoInputDevices.length) {
            let selectedDeviceId = videoInputDevices[0].deviceId;
            const cameraOptions = videoInputDevices.map((element) => {
              return (<Option key={element.deviceId} value={element.deviceId}>{element.label}</Option>);
            });
            this.setState({ cameraOptions });
            this.startStream(selectedDeviceId);
          }
        })
        .catch((err) => {
          console.error(err);
        });
    })
      .catch((err) => {
        console.error(err);
      });
  }
  startStream = (selectedDeviceId) => {
    this.codeReader.reset();
    this.setState({ selectedDeviceId });
    console.log(`Started continous decode from camera with id ${selectedDeviceId}`)
    this.codeReader.decodeFromVideoDevice(selectedDeviceId, 'video', (result, err) => {
      if (result) {
        console.log(result);
        this.setState({ decodedData: result.text, fetching: true });
        const { decodedData } = this.state;
        const shipmentId = decodedData.replace(/,((FNSKU:(\w{10}),QTY:\d+,*))+/, '').split(':')[1];
        const fnskus = decodedData.replace(/AMZN,PO:(\w{12}),/, '').split(/,QTY:\d,*/).map((fnsku) => fnsku.split(':')[1]).filter((fnsku) => fnsku);

        if (shipmentId && fnskus.length > 0) {
          notification.success({
            top: 90,
            message: '2D SCAN',
            description: 'Scanned successfully !!!',
          });

          window.open(`/react/belt_removal/${shipmentId}/${fnskus}`, '_self');
        } else {
          notification.error({
            top: 90,
            message: '2D SCAN',
            description: 'Unable to scan. Try again.',
          });

          this.setState({ fetching: false });
        }
      }
      if (err && !(err instanceof NotFoundException)) {
        console.error(err);
      }
    });
  }

  handleScanModeChange = (e) => {
    const scanMode = e.target.value;
    this.codeReader.reset();
    this.setState({ scanMode, decodedData: null });
    const { selectedDeviceId } = this.state;
    if (scanMode === 'live') {
      this.startStream(selectedDeviceId);
    }
  }

  compressionFileSuccess = (result) => {
    const img = document.createElement('img');
    let reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target.result;
    }
    reader.readAsDataURL(result);
    const codeReader = new BrowserPDF417Reader();
    codeReader.decodeFromImage(img).then((result) => {

      this.setState({ decodedData: result.text, fetching: true });

      const { decodedData } = this.state;
      const shipmentId = decodedData.replace(/,((FNSKU:(\w{10}),QTY:\d+,*))+/, '').split(':')[1];
      const fnskus = decodedData.replace(/AMZN,PO:(\w{12}),/, '').split(/,QTY:\d,*/).map((fnsku) => fnsku.split(':')[1]).filter((fnsku) => fnsku);

      if (shipmentId && fnskus.length > 0) {
        notification.success({
          top: 90,
          message: '2D SCAN',
          description: 'Scanned successfully !!!',
        });

        window.open(`/react/belt_removal/${shipmentId}/${fnskus}`, '_self');
      } else {
        notification.error({
          top: 90,
          message: '2D SCAN',
          description: 'Unable to scan. Try again.',
        });

        this.setState({ fetching: false });
      }

    }).catch((err) => {
      notification.error({
        top: 90,
        message: 'SCAN',
        description: 'Unable to Parse SCAN. Please try again.',
      });
    })
  };

  fileCompressionFailure = (err) => {
    window.alert(err.message);
  };

  handleFileChange = ({ fileList }) => {
    const file = fileList[0];
    const options = {
      strict: true,
      checkOrientation: true,
      maxWidth: undefined,
      maxHeight: undefined,
      minWidth: 0,
      minHeight: 0,
      width: 1000,
      height: 750,
      quality: 0.8,
      mimeType: '',
      convertSize: 5000000,
      success: this.compressionFileSuccess,
      error: this.fileCompressionFailure
    };

    new Compressor(file.originFileObj, options);
  }

  render() {
    const { fileList, scanMode, selectedDeviceId, fetching } = this.state;
    const isFileScanMode = (scanMode === 'file');

    return (
      <div className="scanParent" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <Spin tip='Searching...' spinning={fetching} style={{ height: '100%' }}>
          <PageHeader
            style={{ backgroundColor: '#07070833', height: '100px', marginTop: '-10px' }}
            title="SCAN 2D:"
            subTitle={
              <span>
                <Radio.Group onChange={this.handleScanModeChange} defaultValue={scanMode}>
                  <Radio value={"live"}>Live Scan</Radio>
                  <Radio value={"file"}>Image</Radio>
                </Radio.Group>
                <a href="/react/fba_removal_shipments/search" key='1'> <Icon type="caret-right" /> Removal SCAN</a>
              </span>
            }
          />
          <Divider />
          <div style={{ height: "calc(100% - 120px)" }}>
            {
              isFileScanMode
                ? (<div style={{ textAlign: 'center', height: '32px' }}>
                  <Upload
                    listType='picture'
                    className="upload-list-inline"
                    fileList={fileList}
                    onChange={this.handleFileChange}
                    beforeUpload={() => (false)}
                    showUploadList={false}
                  >
                    <Button block>
                      <Icon type="upload" /> Upload Image
                    </Button>
                  </Upload>
                </div>)
                : <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div>
                    <video id='video' width="300" height="200" style={{ border: '1px solid gray' }}></video>
                  </div>
                  <Card>
                    <Select
                      onChange={(val) => { this.startStream(val) }}
                      getPopupContainer={trigger => trigger.parentNode}
                      style={{ width: '170px' }}
                      value={selectedDeviceId}
                    >
                      {this.state.cameraOptions}
                    </Select>
                    <b>{this.state.decodedData}</b>
                  </Card>
                </div>
            }
          </div>
        </Spin>
      </div>
    );
  }
}

export default ScanPDF417;
