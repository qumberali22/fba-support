import React from "react";
import { Spin, PageHeader, Icon, Radio, Button, Alert, notification, Upload, Card, Modal, Select } from 'antd';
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
    scanMode: 'file'
  }

  componentDidMount() {
    this.codeReader = new BrowserMultiFormatReader();
    this.codeReader.reset();

    const { scanMode } = this.state;
    if (scanMode === 'live') {
      this.getReadyToStream();
      setTimeout(
        function() {
          this.startStream();
        }
        .bind(this),
        3000
      );
    }
  }
    
  getReadyToStream = () => {
    let selectedDeviceId;
    if(!this.codeReader) {
      this.codeReader = new BrowserMultiFormatReader();
    }
    this.codeReader.reset();
    
    console.log('ZXing code reader initialized');
    
    navigator.mediaDevices.getUserMedia({video: true}).then(() => {
      this.codeReader.listVideoInputDevices()
        .then((videoInputDevices) => {
          selectedDeviceId = videoInputDevices[0].deviceId;
          // if (videoInputDevices.length > 1) selectedDeviceId = videoInputDevices[1].deviceId;
          if (videoInputDevices.length >= 1) {
            const cameraOptions = videoInputDevices.map((element) => 
              <Option key={element.deviceId} value={element.deviceId}>{element.label}</Option>
            );
            this.setState({ cameraOptions, selectedDeviceId });
          }

          this.codeReader.reset();
          this.codeReader.reset();

          // setTimeout(
          //   function() {
          this.codeReader.decodeFromVideoDevice(undefined, 'video', (result, err) => {
            if (result) {
              console.log(result);
              this.setState({ decodedData: result.text });
            }
            if (err && !(err instanceof NotFoundException)) {
              console.error(err);
            }
          });
          //   }
          //   .bind(this),
          //   5000
          // );

          console.log(`Started continous decode from camera with id ${selectedDeviceId}`)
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
    console.log('In startStream');
    this.codeReader.reset();
    this.codeReader.reset();
    this.codeReader.reset();
    this.codeReader.reset();
    this.codeReader.reset();
    this.codeReader.reset();
    
    this.codeReader.decodeFromVideoDevice(selectedDeviceId, 'video', (result, err) => {
      if (result) {
        console.log(result);
        this.setState({ decodedData: result.text });
        const { decodedData } = this.state;
        const shipmentId = decodedData.replace(/,((FNSKU:(\w{10}),QTY:\d+,*))+/, '').split(':')[1];
        const fnskus = decodedData.replace(/AMZN,PO:(\w{12}),/, '').split(/,QTY:\d,*/).map((fnsku) => fnsku.split(':')[1]).filter((fnsku) => fnsku);
        window.open(`/react/belt_removal/${shipmentId}/${fnskus}`);
      }
      if (err && !(err instanceof NotFoundException)) {
        console.error(err);
      }
    });
    console.log(`Started continous decode from camera with id ${selectedDeviceId}`);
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
      console.log(result)
      this.setState({ decodedData: result.text });
      const { decodedData } = this.state;
      const shipmentId = decodedData.replace(/,((FNSKU:(\w{10}),QTY:\d+,*))+/, '').split(':')[1];
      const fnskus = decodedData.replace(/AMZN,PO:(\w{12}),/, '').split(/,QTY:\d,*/).map((fnsku) => fnsku.split(':')[1]).filter((fnsku) => fnsku);
      window.open(`/react/belt_removal/${shipmentId}/${fnskus}`);
    }).catch((err) => {
      console.error(err)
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

  handleScanModeChange = (e) => {
    const scanMode = e.target.value;
    this.setState({ scanMode });

    if (scanMode === 'live') {
      this.getReadyToStream();
      setTimeout(
        function() {
          this.startStream();
        }
        .bind(this),
        3000
      );
    } else {
      this.codeReader.reset();
      this.setState({ decodedData: null });
    }
  }

  render() {
    const { fileList, scanMode } = this.state;
    const { fetching } = this.props;
    const isFileScanMode = (scanMode === 'file');

    return (
      <div className="scanParent" style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
        <Spin tip='Searching...' spinning={fetching} style={{ height: '100%' }}>
          <PageHeader
            style={{ backgroundColor: '#07070833', marginTop: '-2px', height:'56px' }}
            title="Scan PDF417 Labels:"
            subTitle={<Radio.Group onChange={this.handleScanModeChange} defaultValue={scanMode}>
                <Radio value={"live"}>Live Scan</Radio>
                <Radio value={"file"}>Image</Radio>
              </Radio.Group>
            }
          />

          <div style={{ height: "calc(100% - 56px)"}}>
            {
              isFileScanMode
              ? (<div style={{ height: '32px' }}>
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
                    onChange={(val) => this.startStream(val) }
                    style={{ width: '170px' }}
                  >
                    {this.state.cameraOptions}
                  </Select>
                  {/* <Button onClick={this.startStream(this.state.selectedDeviceId)}>Start</Button> */}
                  <Button onClick={() => {this.codeReader.reset(); this.setState({ decodedData: null })}}>Reset</Button>
                  <h4>{this.state.decodedData}</h4>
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







            {/* <div id="interactive" className={isFileScanMode ? 'viewport fileScanDiv' : 'viewport liveScanDiv' } ref={el => (this.container = el)} style={{ height: isFileScanMode ? 'calc(100% - 32px)' : '100%' }} >
            </div> */}

          // const constraints = window.constraints = {
          //   audio: false,
          //   video: { facingMode: { exact: 'environment' } }
          // }

          // const constraints = window.constraints = {
          //   audio: false,
          //   video: {
          //     facingMode: { exact: 'environment' },
          //     width: { 
          //       max: 1080
          //     },
          //     height: {
          //       max: 720
          //     }
          //   }
          // };

          // {
          //   video: {
          //     // aspectRatio,
          //     facingMode: 'environment',
          //     focusMode: 'continuous',
          //     frameRate: { ideal: 10, max: 15 },
          //     width: { min: 640, ideal: 800, max: 1080 },
          //   },
          //   audio: false,
          // }


          // notification.error({
          //   placement: 'bottomRight',
          //   message: 'Real Time Scan',
          //   description: err,
          //   top: 100
          // });
