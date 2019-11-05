import React from "react";
import { Row, Col, Spin, PageHeader, Divider, Icon, Input, InputNumber, Checkbox, Button, Alert, notification, Upload } from 'antd';

import adapter from 'webrtc-adapter';
import Quagga from 'quagga';

class Test extends React.Component {
  state = {
    showChargeModal: false,
    fileList: [],
    result: ''
  }

  componentDidMount() {
    let screenWidth = this.container.offsetWidth;
    let screenHeight = this.container.offsetHeight;

    if (screenWidth > 400) {
      screenWidth = 600;
    }

    screenHeight -= 150;

    Quagga.init({
      inputStream: {
        type : "LiveStream",
        constraints: {
          width: screenWidth,
          height: screenHeight,
          facingMode: "environment" // or user
        }
      },
      locator: {
        patchSize: "medium",
        halfSample: true
      },
      debug: {
        drawBoundingBox: true,
        showFrequency: true,
        drawScanline: true,
        showPattern: true
      },
      numOfWorkers: 2,
      frequency: 10,
      decoder: {
        readers : [ "code_128_reader"]
      },
      locate: true
    }, (err) =>  {
      if (err) {
        return console.log(err);
      }
      Quagga.start();
    });

    const { getRemovalShipment  } = this.props;
    const ref = this;

    Quagga.onDetected((result) => {
      const value = (result && result.codeResult && result.codeResult.code);
      if (value && value.length === 18) {
        ref.setState({ result: result.codeResult.code });
        Quagga.stop();
        getRemovalShipment(result.codeResult.code);
      }
    });
  }

  handleChange = ({ fileList }) => {
    this.setState({ fileList });

    if (fileList[0] && fileList[0].originFileObj && !this.checked) {
      this.checked = true;

      const file = fileList[0].originFileObj;
      const base64 = URL.createObjectURL(file);

      Quagga.decodeSingle({
        decoder: {
          readers: ["code_128_reader"]
        },
        locate: true,
        src: base64
      }, (result) => {
        if (result.codeResult) {
          this.setState({ result: result.codeResult.code })
          this.checked = false;
        } else {
          this.checked = false;
          this.setState({ result: 'Error !!!!' })
        }
      });
    }
  }

  showAlert = () => {
    let { result } = this.state;
    const { removal_shipment, fetched } = this.props;

    if (fetched === 'no') {
      return (<div/>);
    } else if (fetched === 'success') {
      return (<Alert
          message={`Tracking Number: ${result}`}
          type="success"
          description={`Removal Shipment found with Order: ${removal_shipment.order_id}`}
        />);
    }

    return (<Alert
      message={`Tracking Number: ${result}`}
      type="error"
      description="No relative shipment found !"
    />);
  }

  render() {
    const { fetching } = this.props;

    return (
      <div style={{ height: '100%' }} ref={el => (this.container = el)}>
        <div id="interactive" style={{ height: "calc(100% - 85px)" }} className="viewport"/>
        <br/>
        <div style={{ height: '85px'}}>
          {this.showAlert()}
        </div>
      </div>
    );
  }
}

export default Test;
