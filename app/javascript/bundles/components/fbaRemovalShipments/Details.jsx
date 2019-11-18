import React from "react";
import {
  Upload,
  Icon,
  PageHeader,
  Input,
  Divider,
  Descriptions,
  Spin,
  Carousel,
  Button,
  List,
  Avatar,
  notification
} from "antd";

class FbaRemovalShipmentDetails extends React.Component {
  constructor(props) {
    super(props);
    this.carousel = React.createRef();
  }
  
  componentDidMount(){
    const { pathname } = location;
    const pathName = pathname.split('/');
    const tracking_id = pathName[3];

    const { getSkusForTrackingID } = this.props;
    getSkusForTrackingID(tracking_id).then(({payload}) => {
      const { removal_shipments } = payload;

      if (removal_shipments && removal_shipments.length){
        const selectedSKU = removal_shipments[0];
        this.setState({
          selectedSKU,
          dontAnimate: true,
          tracking_id
        });
      } else {
        const searchUrl = `/react/fba_removal_shipments/search`;
        window.open(searchUrl, '_self');
      }
    });
  }

  state = {
    selectedSKU: {},
    tracking_id: '',
    uploading: false,
    dontAnimate: false
  }

  validateQuantity = ({target}) => {
    const { value } = target;
    const { selectedSKU } = this.state;
    if (value && (parseInt(value) == value) && (parseInt(value) > 0)){
      selectedSKU.received_quantity = parseInt(value);
      this.setState({
        selectedSKU
      });
    } else {
      selectedSKU.received_quantity = '';
      this.setState({
        selectedSKU
      });
    }
  }

  onChangeCondition = ({target}) => {
    const { value } = target;
    const { selectedSKU } = this.state;
    selectedSKU.user_recorded_condition = value

    this.setState({
      selectedSKU
    });
  }

  changeSKU = (shipment) => {
    const { selectedSKU } = this.state;
    if (selectedSKU.seller_sku_id !== shipment.seller_sku_id) {
      const selectedSKU = shipment;

      this.setState({
        selectedSKU,
        dontAnimate: true
      });
    } 
  }

  convertListStructure = (imageList) => {
    if (imageList && imageList.length){
      return imageList.map(({name,url,isUploadedOnS3}) => {
        return {
          file_name: name,
          image: url,
          isUploadedOnS3
        }
      });
    } else {
      return [];
    }
  }

  saveShipmentForRemoval = () => {
    const { selectedSKU, tracking_id } = this.state;
    const { received_quantity, user_recorded_condition, id, rs_images } = selectedSKU;
    const { uploadImagesToS3, saveShipmentForRemoval, getSkusForTrackingID } = this.props;

    const imagesToBeUploaded = (rs_images && rs_images.length) && rs_images.filter((image) => image.hasOwnProperty('isUploadedOnS3') && (!(image.isUploadedOnS3)));
    const formatedImagesList = this.convertListStructure(imagesToBeUploaded);

    if (formatedImagesList && formatedImagesList.length){
      uploadImagesToS3(formatedImagesList).then(({uploadedImages}) => {
        saveShipmentForRemoval({id, received_quantity, user_recorded_condition, uploadedImages}).then(() => {
          getSkusForTrackingID(tracking_id).then(({payload}) => {
            const { removal_shipments } = payload;

            if (removal_shipments && removal_shipments.length){
              const shipment = removal_shipments.find(({seller_sku_id}) => seller_sku_id === selectedSKU.seller_sku_id);
              this.setState({
                selectedSKU: shipment
              });
            }
          });
        });
      });
    } else {
      saveShipmentForRemoval({id, received_quantity, user_recorded_condition, uploadedImages: rs_images}).then(() => {
        getSkusForTrackingID(tracking_id).then(({payload}) => {
          const { removal_shipments } = payload;

          if (removal_shipments && removal_shipments.length){
            const shipment = removal_shipments.find(({seller_sku_id}) => seller_sku_id === selectedSKU.seller_sku_id);
            this.setState({
              selectedSKU: shipment
            });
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
      const { selectedSKU } = this.state;
      const { rs_images, tracking_number,  seller_sku_id } = selectedSKU;
      let imageCount = 1;

      if (rs_images && rs_images.length){
        const fileNameWithOutExtension = rs_images[rs_images.length - 1].name.split('.');
        const imageCountValue = fileNameWithOutExtension[0].split('_');
        imageCount = Number(imageCountValue[2]) + 1;
      }
      rs_images.push({url: base64Image,name:`${tracking_number}_${seller_sku_id}_${imageCount}`, isUploadedOnS3: false});
      selectedSKU.rs_images = rs_images;
      this.setState({ selectedSKU, uploading: false, dontAnimate: false });
    });
  };

  handleChange = (uploadedFile) => {
    const { fileList, file } = uploadedFile;
    this.setState({ fileList, uploading:true });
    this.getImageAsBase64(file);
  };

  handleEnter = (e) => {
    event.preventDefault();
    event.target.blur()
  }

  render() {
    const { fileList, selectedSKU, uploading, dontAnimate, tracking_id } = this.state;
    const {  seller_sku, order_id, carrier, tracking_number, seller_sku_id, shipped_quantity, disposition, received_quantity, user_recorded_condition, rs_images } = selectedSKU;
    const { removal_shipments, fetching } = this.props;

    const imageUrl = ((seller_sku && seller_sku.small_image) ? seller_sku.small_image : '/assets/no-image.png');
    return (
        <div id='mainDivForFbaRemovalDetails' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px', overflowY: 'auto' }}>
            <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
              <PageHeader
                title="FBA Removal /"
                subTitle={tracking_number ? tracking_number : 'N/A'}
                style={{ height: '70px', marginTop: '-3px', backgroundColor: '#07070833' }}>
                <div style={{ marginTop: '-12px', marginBottom: '-20px' }}>
                  <Descriptions size="small" column={2}>
                    <Descriptions.Item label="Order ID">{order_id ? order_id : 'N/A'}</Descriptions.Item>
                    <Descriptions.Item label="Carrier">{carrier ? carrier : 'N/A'}</Descriptions.Item>
                  </Descriptions>
                </div>
              </PageHeader>

              <Divider style={{ marginTop: '5px', marginBottom: '5px'}}>FNSKU's</Divider>
              <div style={{textAlign:'center',whiteSpace:'nowrap',overflowX:'auto'}}>
                {
                  (removal_shipments && removal_shipments.length) && (removal_shipments.map((shipment) => {
                    return <Button
                      key={shipment.id}
                      type={seller_sku_id === shipment.seller_sku_id ? 'primary' : 'default'}
                      onClick={() => this.changeSKU(shipment)}
                      style={{marginRight:5}}>
                      {shipment.seller_sku.fnsku || shipment.seller_sku.asin}
                    </Button>
                  }))
                }
              </div>
              <Divider style={{ marginTop: '5px', marginBottom: '5px'}} ></Divider>
              <div id='skutContentDiv' style={{height:'calc(100% - 25px - 32px - 70px - 40px)'}}>
                <List.Item>
                  <List.Item.Meta
                    style={{ width: '100%' }}
                    avatar={<Avatar style={{borderRadius: '0px'}} src={imageUrl} />}
                    title={<div style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', width: 'calc(100% - 10px)' }}>
                      {seller_sku ? seller_sku.item_name : 'N/A'}
                    </div>}
                    description={
                      <div style={{ marginBottom: '-20px', marginTop: '-5px', }}>
                      <Descriptions size="small" column={2}>
                        <Descriptions.Item label="Shipped quantity">{shipped_quantity ? shipped_quantity : 'N/A'}</Descriptions.Item>
                        <Descriptions.Item label="Disposition">{disposition ? disposition : 'N/A'}</Descriptions.Item>
                      </Descriptions>
                  </div>
                  }
                  />
                </List.Item>
                <Spin tip='Loading...' spinning={uploading} style={{ height: '100%' }}>
                  <div style={{textAlign:'center',marginTop:10}}>
                    <Carousel ref={node => (this.carousel = node)}>
                      {(rs_images && rs_images.length) ? rs_images.map(({url, name}) => {
                          return (
                            <div key={name}>
                              <img style={{ maxHeight: '160px', display: 'inline-block' }} src={url}></img>
                            </div>
                          )
                      }) : <h3>No Image Uploaded</h3>}
                    </Carousel>
                  </div>
                </Spin>
                {(!dontAnimate) && <div style={{display:'none'}}>
                  {(rs_images && rs_images.length) && this.carousel.goTo(rs_images.length - 1, false)}
                </div>}
                <div style={{textAlign:'center',marginTop:5}}>
                  <Upload
                    showUploadList={false}
                    accept={'.jpg,.jpeg,.png'}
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
                  <Input onPressEnter={this.handleEnter} addonBefore='Received quantity' size='small' style={{width:'70%',marginTop:5}} value={received_quantity} onChange={this.validateQuantity}></Input>
                  <Input onPressEnter={this.handleEnter} addonBefore='Condition' size='small' style={{width:'70%',marginTop:5}} value={user_recorded_condition} onChange={this.onChangeCondition}></Input>
                </div>
                <div style={{ textAlign: 'center', marginTop: '10px', marginBottom: '25px' }}>
                  <Button onClick={this.saveShipmentForRemoval} disabled={(received_quantity && user_recorded_condition) ? false : true} type='primary'>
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
