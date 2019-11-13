import React from "react";
import {
  Upload, 
  Icon,
  Typography,
  PageHeader,
  Input,
  Divider,
  Descriptions,
  Spin,
  Carousel,
  Button
} from "antd";

const { Text } = Typography;

class FbaRemovalShipmentDetails extends React.Component {
  constructor(props) {
    super(props);
    this.carousel = React.createRef();
  }
 

  componentDidMount(){
    const { getSkusForTrackingID } = this.props;
    getSkusForTrackingID('1Z2929AE0329906363').then(({payload}) => {
      const { removal_shipments } = payload;

      if (removal_shipments && removal_shipments.length){
        this.setState({selectedSKU: removal_shipments[0]});
      }
    });
  }
  state = {
    numberOfUploadedImages: 0,
    base64Images: [],
    selectedSKU: {},
    quantityValue: '',
    productStatusValue: '',
    uploading: false
  }

  validateQuantity = (event) => {
    const { value } = event.target;
    if (value && (parseInt(value) == value) && (parseInt(value) > 0)){
      this.setState({quantityValue:parseInt(value)});
    } else {
      this.setState({quantityValue:''});
    }
  }

  saveShipmentForRemoval = () => {
    const { base64Images, quantityValue, productStatusValue, selectedSKU } = this.state;

    const { uploadImagesToS3, saveShipmentForRemoval } = this.props;
    const { id } = selectedSKU;

    uploadImagesToS3(base64Images).then(() => {
      const { uploadedImages } = this.props;

      saveShipmentForRemoval({id, quantityValue, productStatusValue, uploadedImages}).then(() => {
        this.setState({quantityValue:'',productStatusValue:'',base64Images: []})
      });
    });
  }

  getBase64 = file => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  }

  getImageAsBase64 = (file) => {
    this.getBase64(file).then((base64Image) => {
      const { base64Images, numberOfUploadedImages } = this.state;
      let imagesCount = numberOfUploadedImages;
      imagesCount += 1;

      base64Images.push({image: base64Image,file_name:imagesCount});
      this.setState({ base64Images, numberOfUploadedImages: imagesCount, uploading: false });
    });
  };

  handleChange = (uploadedFile) => {
    const { fileList, file } = uploadedFile;
    this.setState({ fileList, uploading:true });
    this.getImageAsBase64(file);
  };

  render() {
    const { base64Images, fileList, selectedSKU, quantityValue, productStatusValue, uploading } = this.state;
    const { removal_shipments, fetching } = this.props;
    return (
        <div id='mainDivForFbaRemovalDetails' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px' }}>
            <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
              <PageHeader
                title="FBA Removal /"
                subTitle={selectedSKU.tracking_number}
                style={{ height: '70px', marginTop: '50px', backgroundColor: '#b3b3b3' }}>
                <div style={{ marginTop: '-12px', marginBottom: '-20px' }}>
                  <Descriptions size="small" column={2}>
                    <Descriptions.Item label="Order ID">{selectedSKU.order_id}</Descriptions.Item>
                    <Descriptions.Item label="Carrier">{selectedSKU.carrier}</Descriptions.Item>
                  </Descriptions>
                </div>
              </PageHeader>

              <Divider style={{ marginTop: '5px', marginBottom: '5px'}}>SKU's</Divider>
              <div style={{textAlign:'center',whiteSpace:'nowrap',overflowX:'auto'}}>
                {
                  (removal_shipments && removal_shipments.length) && (removal_shipments.map((shipment) => {
                    return <Button key={shipment.id} type={selectedSKU.seller_sku_id === shipment.seller_sku_id ? 'primary' : 'default'} onClick={() => this.setState({selectedSKU:shipment,quantityValue:'',productStatusValue:'',base64Images: []})} style={{marginRight:5}}>{shipment.seller_sku_id}</Button>
                  }))
                }
              </div>
              <Divider style={{ marginTop: '5px', marginBottom: '5px'}} ></Divider>
              <div id='skutContentDiv' style={{height:'calc(100% - 24px - 32px - 70px - 1px)'}}>
                <div style={{ textAlign: 'center', marginTop: '5px', marginBottom: '-20px' }}>
                  <Descriptions size="small" column={2}>
                    <Descriptions.Item label="Quantity">{selectedSKU.shipped_quantity}</Descriptions.Item>
                    <Descriptions.Item label="Disposition">{selectedSKU.disposition}</Descriptions.Item>
                  </Descriptions>
                </div>
                <Spin tip='Loading...' spinning={uploading} style={{ height: '100%' }}>
                  <div style={{textAlign:'center',marginTop:10}}>
                    <Carousel ref={node => (this.carousel = node)}>
                      {(base64Images && base64Images.length) ? base64Images.map(({image, file_name}) => {
                          return <img key={file_name} src={image}></img>
                      }) : <h3>No Image Uploaded</h3>}
                    </Carousel>
                  </div>
                </Spin>
                <div style={{display:'none'}}>
                  {(base64Images && base64Images.length) && this.carousel.goTo(base64Images.length - 1, false)}
                </div>
                <div style={{textAlign:'center',marginTop:5}}>
                  <Upload
                    showUploadList={false}
                    action='https://www.mocky.io/v2/5cc8019d300000980a055e76'
                    fileList={fileList}
                    beforeUpload={() => {return false}}
                    onChange={this.handleChange}>
                    {
                      <Button disabled={(fileList && fileList.length >= 6) ? true : false}>
                        <Icon type='upload'/> Upload
                      </Button>
                    }
                  </Upload>
                </div>
                <div style={{textAlign:'center',marginTop:10}}>
                  <Input addonBefore='Received quantity' size='small' style={{width:'70%',marginTop:5}} value={quantityValue} onChange={this.validateQuantity}></Input>
                  <Input addonBefore='Condition' size='small' style={{width:'70%',marginTop:5}} value={productStatusValue} onChange={(event) => this.setState({productStatusValue:event.target.value})}></Input>
                </div>
                <div style={{textAlign:'center',marginTop:25}}>
                  <Button onClick={this.saveShipmentForRemoval} disabled={(quantityValue && productStatusValue && base64Images && base64Images.length) ? false : true} type='primary'>
                    Submit
                  </Button>
                </div>
              </div>
            </Spin>
        </div>
    );
  }
}

export default FbaRemovalShipmentDetails;
