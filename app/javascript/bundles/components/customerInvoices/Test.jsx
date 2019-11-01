import React from "react";
import { Row, Col, PageHeader, Divider, Icon, Input, InputNumber, Checkbox, Button, Modal, notification, Upload } from 'antd';
import javascriptBarcodeReader from 'javascript-barcode-reader';

const getBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

class Test extends React.Component {
  state = {
    showChargeModal: false,
    fileList: []
  }

  componentDidMount() {
  }

  toBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });

  verifyFile = async (file) => {
    const ref = this;
    const base64 = await this.toBase64(file);

    const img = new Image();
    img.src = base64;

    img.onload = () => {
      javascriptBarcodeReader(
        img, { barcode: 'code-128' }
      )
      .then(code => {
        console.log('Result: ', code);

        ref.setState({ result: code });

        this.checked = false;
      })
      .catch(err => {
        console.log(err)

        ref.setState({ result: err.message });

        this.checked = false;
      })
    }
  }


  handleChange = ({ fileList }) => {
    this.setState({ fileList });

    if (fileList[0] && fileList[0].originFileObj && !this.checked) {
      this.checked = true;
      this.verifyFile(fileList[0].originFileObj);
    }
  }

  render() {
    const { fileList, result } = this.state;

    const uploadButton = (
      <div>
        <Icon type="plus" />
        <div className="ant-upload-text">Upload</div>
      </div>
    );

    return (
      <div style={{ height: '100%' }}>
        <br/>
        <br/>
        <br/>
        <br/>
        <br/>

        <Upload
          listType="picture-card"
          fileList={fileList}
          onChange={this.handleChange}
          beforeUpload={() => (false)}
        >
           { uploadButton }
        </Upload>

        Result: { result }
      </div>
    );
  }
}

export default Test;
