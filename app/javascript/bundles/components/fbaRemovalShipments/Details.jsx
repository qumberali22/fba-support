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
    getSkusForTrackingID('1Z445FW3YN42209433').then(({payload}) => {
      const { removal_shipments } = payload;
      const { rs_images } = removal_shipments[0];
      if (removal_shipments && removal_shipments.length){
        let images = [];
        if (rs_images && rs_images.length){
          images = rs_images.map(({ name,url }) => {
            return {
              image: url,
              file_name: name,
              isUploadedOnS3: true
            }
          });
        }
        this.setState({selectedSKU: removal_shipments[0], quantityValue: removal_shipments[0].received_quantity, productStatusValue: removal_shipments[0].user_recorded_condition,base64Images: images, dontAnimate: true});
      }
    });
  }
  state = {
    base64Images: [],
    selectedSKU: {},
    quantityValue: '',
    productStatusValue: '',
    uploading: false,
    dontAnimate: false
  }

  validateQuantity = (event) => {
    const { value } = event.target;
    if (value && (parseInt(value) == value) && (parseInt(value) > 0)){
      this.setState({quantityValue:parseInt(value)});
    } else {
      this.setState({quantityValue:''});
    }
  }

  changeSKU = (shipment) => {
    const { selectedSKU } = this.state;
    if (selectedSKU.seller_sku_id !== shipment.seller_sku_id) {
      const { rs_images } = shipment;
      let images = [];
      if (rs_images && rs_images.length){
        images = rs_images.map(({ name,url }) => {
          return {
            image: url,
            file_name: name,
            isUploadedOnS3: true
          }
        });
      }
      this.setState({selectedSKU:shipment, quantityValue:shipment.received_quantity, productStatusValue:shipment.user_recorded_condition, base64Images: images, dontAnimate: true});
    } 
  }

  saveShipmentForRemoval = () => {
    const { base64Images, quantityValue, productStatusValue, selectedSKU } = this.state;

    const { uploadImagesToS3, saveShipmentForRemoval, getSkusForTrackingID } = this.props;
    const { id } = selectedSKU;

    const imagesToBeUploaded = (base64Images && base64Images.length) && base64Images.filter((image) => {
      if (!image.isUploadedOnS3){
        return image
      }
    });
    if (imagesToBeUploaded && imagesToBeUploaded.length){
      uploadImagesToS3(imagesToBeUploaded).then(({uploadedImages}) => {
        saveShipmentForRemoval({id, quantityValue, productStatusValue, uploadedImages}).then(() => {
          getSkusForTrackingID('1Z445FW3YN42209433').then(({payload}) => {
            const { removal_shipments } = payload;

            if (removal_shipments && removal_shipments.length){
              const shipment = removal_shipments.find(({seller_sku_id}) => seller_sku_id === selectedSKU.seller_sku_id);
              this.setState({selectedSKU: shipment, quantityValue: shipment.received_quantity, productStatusValue: shipment.user_recorded_condition});
            }
          });
        });
      });
    } else {
      saveShipmentForRemoval({id, quantityValue, productStatusValue, uploadedImages: base64Images}).then(() => {
        getSkusForTrackingID('1Z445FW3YN42209433').then(({payload}) => {
          const { removal_shipments } = payload;

          if (removal_shipments && removal_shipments.length){
            const shipment = removal_shipments.find(({seller_sku_id}) => seller_sku_id === selectedSKU.seller_sku_id);
            this.setState({selectedSKU: shipment, quantityValue: shipment.received_quantity, productStatusValue: shipment.user_recorded_condition});
          }
        });
      });
    }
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
      const { base64Images, selectedSKU } = this.state;
      let imageCount = 1;

      if (base64Images && base64Images.length){
        const fileNameWithOutExtension = base64Images[base64Images.length - 1].file_name.split('.');
        const imageCountValue = fileNameWithOutExtension[0].split('_');
        imageCount = Number(imageCountValue[2]) + 1;
      }
      base64Images.push({image: base64Image,file_name:`${selectedSKU.order_id}_${selectedSKU.seller_sku_id}_${imageCount}`, isUploadedOnS3: false});
      this.setState({ base64Images, uploading: false, dontAnimate: false });
    });
  };

  handleChange = (uploadedFile) => {
    const { fileList, file } = uploadedFile;
    this.setState({ fileList, uploading:true });
    this.getImageAsBase64(file);
  };

  render() {
    const { base64Images, fileList, selectedSKU, quantityValue, productStatusValue, uploading, dontAnimate } = this.state;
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
                    return <Button key={shipment.id} type={selectedSKU.seller_sku_id === shipment.seller_sku_id ? 'primary' : 'default'} onClick={() => this.changeSKU(shipment)} style={{marginRight:5}}>{shipment.seller_sku_id}</Button>
                  }))
                }
              </div>
              <Divider style={{ marginTop: '5px', marginBottom: '5px'}} ></Divider>
              <div id='skutContentDiv' style={{height:'calc(100% - 25px - 32px - 120px - 40px)', overflowY:'auto'}}>
                <div style={{ textAlign: 'center', marginTop: '5px', marginBottom: '-20px' }}>
                  <Descriptions size="small" column={2}>
                    <Descriptions.Item label="Shipped quantity">{selectedSKU.shipped_quantity}</Descriptions.Item>
                    <Descriptions.Item label="Disposition">{selectedSKU.disposition}</Descriptions.Item>
                  </Descriptions>
                </div>
                <Spin tip='Loading...' spinning={((!uploading) && fetching) ? fetching : uploading} style={{ height: '100%' }}>
                  <div style={{textAlign:'center',marginTop:10}}>
                    <Carousel ref={node => (this.carousel = node)}>
                      {(base64Images && base64Images.length) ? base64Images.map(({image, file_name}) => {
                          return <img key={file_name} src={image}></img>
                      }) : <h3>No Image Uploaded</h3>}
                    </Carousel>
                  </div>
                </Spin>
                {(!dontAnimate) && <div style={{display:'none'}}>
                  {(base64Images && base64Images.length) && this.carousel.goTo(base64Images.length - 1, false)}
                </div>}
                <div style={{textAlign:'center',marginTop:5}}>
                  <Upload
                    showUploadList={false}
                    action='https://www.mocky.io/v2/5cc8019d300000980a055e76'
                    fileList={fileList}
                    beforeUpload={() => {return false}}
                    onChange={this.handleChange}>
                    <Button>
                        <Icon type='upload'/> Upload
                    </Button>
                  </Upload>
                </div>
                <div style={{textAlign:'center',marginTop:10}}>
                  <Input addonBefore='Received quantity' size='small' style={{width:'70%',marginTop:5}} value={quantityValue} onChange={this.validateQuantity}></Input>
                  <Input addonBefore='Condition' size='small' style={{width:'70%',marginTop:5}} value={productStatusValue} onChange={(event) => this.setState({productStatusValue:event.target.value})}></Input>
                </div>
                <div style={{textAlign:'center',marginTop:25}}>
                  <Button onClick={this.saveShipmentForRemoval} disabled={(quantityValue && productStatusValue) ? false : true} type='primary'>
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
