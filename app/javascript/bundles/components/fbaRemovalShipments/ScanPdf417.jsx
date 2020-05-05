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
      // this.startStream();
    }
  }
  
  
  getReadyToStream = () => {
    let selectedDeviceId;

    setTimeout(
      function() {
        if(!this.codeReader) {
          this.codeReader = new BrowserMultiFormatReader();
        }
        this.codeReader.reset();
      }
      .bind(this),
      5000
    );
    
    console.log('ZXing code reader initialized');
    
    navigator.mediaDevices.getUserMedia({video: true}).then(() => {
      this.codeReader.listVideoInputDevices()
        .then((videoInputDevices) => {
          selectedDeviceId = videoInputDevices[0].deviceId;
          if (videoInputDevices.length >= 1) {
            const cameraOptions = videoInputDevices.map((element) => 
              <Option key={element.deviceId} value={element.deviceId}>{element.label}</Option>
            );
            this.setState({ cameraOptions, selectedDeviceId });
          }

          this.codeReader.reset();
          this.codeReader.reset();
          this.codeReader.reset();
          this.codeReader.reset();

          this.codeReader.decodeFromVideoDevice(undefined, 'video', (result, err) => {
            if (result) {
              console.log(result);
              this.setState({ decodedData: result.text });
            }
            if (err && !(err instanceof NotFoundException)) {
              console.error(err);
            }
          });
          console.log(`Started continous decode from camera with id ${selectedDeviceId}`)
        })
        .catch((err) => {
          console.error(err);
          notification.error({
            placement: 'bottomRight',
            message: 'Real Time Scan',
            description: err,
            top: 100
          });
        });
    })
    .catch((err) => {
      console.error(err);
      notification.error({
        placement: 'bottomRight',
        message: 'Real Time Scan',
        description: err,
        top: 100
      });
    });
  }

  startStream = (selectedDeviceId) => {
      this.codeReader.reset();
      this.codeReader.reset();
      this.codeReader.reset();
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
    
    // console.log({ resultSize: result.size/1024 });

    const codeReader = new BrowserPDF417Reader();
    codeReader.decodeFromImage(img).then((result) => {
      console.log(result)
      this.setState({ decodedData: result.text });
    }).catch((err) => {
      console.error(err)
    })
  };

  fileCompressionFailure = (err) => {
    window.alert(err.message);
  };

  handleFileChange = ({ fileList }) => {
    const file = fileList[0];
    // console.log({ fileSize: file.size/1024 });
    // this.compressFile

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
      // this.startLiveStreamQuaga();
    } else {
      // this.clearQuaga();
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
                  <Button onClick={() => this.codeReader.reset()}>Reset</Button>
                </Card>
              </div>
            }

            <h4>{this.state.decodedData}</h4>
            <div id="interactive" className={isFileScanMode ? 'viewport fileScanDiv' : 'viewport liveScanDiv' } ref={el => (this.container = el)} style={{ height: isFileScanMode ? 'calc(100% - 32px)' : '100%' }} >
            </div>
          </div>
        </Spin>
      </div>
    );
  }
}

export default ScanPDF417;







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




  // startLiveStreamQuaga = () => {
  //   this.setState({ scanMode: 'live' });

  //   Quagga.init({
  //     inputStream: {
  //       type: 'LiveStream',
  //       constraints: {
  //         facingMode: "environment"
  //       }
  //     },
  //     locator: {
  //       patchSize: "medium",
  //       halfSample: true
  //     },
  //     numOfWorkers: 2,
  //     frequency: 10,
  //     decoder: {
  //       readers : [ "code_128_reader"]
  //     },
  //     locate: true,
  //   }, (err) =>  {
  //     if (err) {
  //       return console.log(err);
  //     }
  //     Quagga.start();

  //     this.scanning = true;
  //   });

  //   Quagga.onDetected(this.onDetectCallback);
  //   Quagga.onProcessed(this.onProcessedCallback);
  // }

  // startFileStreamQuaga = (imageUrl) => {
  //   this.setState({ scanMode: 'file' });

  //   const screenWidth = this.container.offsetWidth;
  //   const screenHeight = this.container.offsetHeight;

  //   this.scanning = true;

  //   Quagga.decodeSingle({
  //     inputStream: {
  //       constraints: {
  //         width: screenWidth,
  //         height: screenHeight
  //       }
  //     },
  //     decoder: {
  //       readers: ["code_128_reader"]
  //     },
  //     locate: true,
  //     src: imageUrl
  //   }, (result) => {
  //     this.onDetectCallback(result);
  //   });
  // }

  // clearQuaga = () => {
  //   Quagga.offDetected();
  //   Quagga.offProcessed();
  //   document.getElementById('interactive').innerHTML = '';
  //   Quagga.stop();
  // }

  // onProcessedCallback = (result, ctx, canvas) => {
  //   let drawingCtx = ctx || Quagga.canvas.ctx.overlay;
  //   let drawingCanvas = canvas || Quagga.canvas.dom.overlay;

  //   if (result) {
  //     if (result.boxes) {
  //       drawingCtx.clearRect(0, 0, parseInt(drawingCanvas.getAttribute("width")), parseInt(drawingCanvas.getAttribute("height")));
  //       result.boxes.filter(function (box) {
  //           return box !== result.box;
  //       }).forEach(function (box) {
  //         Quagga.ImageDebug.drawPath(box, {x: 0, y: 1}, drawingCtx, {color: "green", lineWidth: 2});
  //       });
  //     }

  //     if (result.box) {
  //       Quagga.ImageDebug.drawPath(result.box, {x: 0, y: 1}, drawingCtx, {color: "#00F", lineWidth: 2});
  //     }

  //     if (result.codeResult && result.codeResult.code) {
  //       Quagga.ImageDebug.drawPath(result.line, {x: 'x', y: 'y'}, drawingCtx, {color: 'red', lineWidth: 3});
  //     }
  //   }
  // }

  // onDetectCallback = (result) => {
  //   const { getRemovalShipment } = this.props;
  //   const { scanMode } = this.state;

  //   const trackingId = (result && result.codeResult && result.codeResult.code);

  //   if (!trackingId && (scanMode === 'file')) {
  //     notification['error']({
  //       placement: 'bottomRight',
  //       message: 'Scan Image',
  //       description: 'Unable to scan image !',
  //       top: 100
  //     });

  //     this.scanning = false;
  //     return;
  //   }

  //   const isValid = /^[a-zA-Z\d]+$/.test(trackingId);
  //   if ((trackingId && [10, 18, 22].includes(trackingId.length) && isValid) || (scanMode === 'file')) {
  //     this.setState({ result: trackingId });

  //     if (scanMode === 'file') {
  //       this.onProcessedCallback(result);
  //     } else {
  //       const canvas = Quagga.canvas.dom.image;
  //       this.clearQuaga();
  //       document.getElementById('interactive').innerHTML = `<embed class="imgBuffer" src=${canvas.toDataURL()}> </embed>`;
  //     }

  //     this.scanning = false;
  //     getRemovalShipment(trackingId);
  //   }
  // };

  // componentWillReceiveProps(nextProps, nextState) {
  //   if (!this.scanning) {
  //     const { fetched } = nextProps;
  //     if (fetched === 'error') {
  //       this.scanning = true;
  //       const { scanMode } = this.state;
  //       if (scanMode === 'live') {
  //         document.getElementById('interactive').innerHTML = '';
  //         this.startLiveStreamQuaga();
  //       }
  //     }
  //   }
  // }