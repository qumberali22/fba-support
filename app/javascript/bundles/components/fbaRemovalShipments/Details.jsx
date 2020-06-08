import React from "react";
import {
  Row,
  Col,
  Upload,
  Icon,
  PageHeader,
  Input,
  Select,
  Divider,
  Descriptions,
  Spin,
  Carousel,
  Button,
  List,
  Avatar,
  Modal,
  DatePicker,
  notification
} from "antd";
import moment from 'moment';
import { CONDITION_TYPE } from '../../constants/products';
import printFnskuLabels from '../../../utils/utils';
import InternalStorageModal from '../inboundFlow/receiving/InternalStorageModal';

const { Option } = Select;

class FbaRemovalShipmentDetails extends React.Component {
  constructor(props) {
    super(props);
    this.carousel = React.createRef();
  }

  componentDidMount() {
    const { pathname } = location;
    const pathName = pathname.split('/');
    const tracking_id = pathName[3];

    const { getSkusForTrackingID } = this.props;
    getSkusForTrackingID(tracking_id).then(({ payload }) => {
      const { removal_shipments } = payload;

      if (removal_shipments && removal_shipments.length) {
        const selectedSKU = removal_shipments[0];
        const { received_quantity } = selectedSKU;

        this.setState({
          selectedSKU,
          dontAnimate: true,
          tracking_id,
          numberOfLabels: selectedSKU.sellable_quantity,
          isReceivedQuantityEntered: (!received_quantity) ? true : false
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
    dontAnimate: false,
    isLabelsModalOpen: false,
    selectedExpiryDate: '',
    numberOfLabels: -1,
    isReceivedQuantityEntered: false,
    isModalForStorageOpen: false,
    rowNumberForStorage: '',
    palletNumberForStorage: '',
    newRowNumberForStorage: '',
    newPalletNumberForStorage: '',
    isNewLocationNodeVisible: false
  }

  updateReceivedData = (e, column) => {
    const { value } = e.target;
    const { selectedSKU } = this.state;

    if (column === 'user_note') {
      selectedSKU[column] = value;
      this.setState({ selectedSKU, isReceivedQuantityEntered: true });
    } else {
      if (value && (parseInt(value) == value) && (parseInt(value) >= 0)) {
        selectedSKU[column] = parseInt(value);
        this.setState({ selectedSKU, isReceivedQuantityEntered: true });
      } else {
        selectedSKU[column] = null;
        this.setState({ selectedSKU, isReceivedQuantityEntered: true });
      }
    }
  }

  changeSKU = (shipment) => {
    const { selectedSKU } = this.state;

    if (selectedSKU.seller_sku_id !== shipment.seller_sku_id) {
      const selectedSKU = shipment;
      const { received_quantity } = shipment;
      this.setState({
        selectedSKU,
        dontAnimate: true,
        numberOfLabels: selectedSKU.sellable_quantity,
        isReceivedQuantityEntered: (!received_quantity) ? true : false
      });
    }
  }

  convertListStructure = (imageList) => {
    if (imageList && imageList.length) {
      return imageList.map(({ name, url, isUploadedOnS3 }) => {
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
    const { shipped_quantity, received_quantity, sellable_quantity, unsellable_quantity, user_note, id, rs_images } = selectedSKU;

    const totalQuantity = (sellable_quantity + unsellable_quantity);

    if (totalQuantity > shipped_quantity) {
      notification.warning({
        message: 'Save Details',
        description: 'Sum of sellable and unsellable received quantity must be less or equal to Shipped Quantity.',
        top: 65
      });

      return;
    }

    const { uploadImagesToS3, saveShipmentForRemoval, getSkusForTrackingID } = this.props;

    const imagesToBeUploaded = (rs_images && rs_images.length) && rs_images.filter((image) => image.hasOwnProperty('isUploadedOnS3') && (!(image.isUploadedOnS3)));
    const formatedImagesList = this.convertListStructure(imagesToBeUploaded);

    if (formatedImagesList && formatedImagesList.length) {
      uploadImagesToS3(formatedImagesList).then(({ uploadedImages }) => {
        saveShipmentForRemoval({
          id,
          received_quantity: totalQuantity,
          sellable_quantity,
          unsellable_quantity,
          user_note,
          uploadedImages
        }).then(() => {
          getSkusForTrackingID(tracking_id).then(({ payload }) => {
            const { removal_shipments } = payload;

            if (removal_shipments && removal_shipments.length) {
              const shipment = removal_shipments.find(({ seller_sku_id }) => seller_sku_id === selectedSKU.seller_sku_id);
              this.setState({
                selectedSKU: shipment,
                numberOfLabels: selectedSKU.sellable_quantity,
                isReceivedQuantityEntered: (!shipment.received_quantity) ? true : false
              });
            }
          });
        });
      });
    } else {
      saveShipmentForRemoval({
        id,
        received_quantity: totalQuantity,
        sellable_quantity,
        unsellable_quantity,
        user_note,
        uploadedImages: rs_images
      }).then(() => {
        getSkusForTrackingID(tracking_id).then(({ payload }) => {
          const { removal_shipments } = payload;

          if (removal_shipments && removal_shipments.length) {
            const shipment = removal_shipments.find(({ seller_sku_id }) => seller_sku_id === selectedSKU.seller_sku_id);
            this.setState({
              selectedSKU: shipment,
              numberOfLabels: selectedSKU.sellable_quantity,
              isReceivedQuantityEntered: (!shipment.received_quantity) ? true : false
            });
          }
        });
      });
    }
  }

  clearStateValue = () => {
    const { selectedSKU } = this.state
    this.setState({
      isLabelsModalOpen: false,
      selectedExpiryDate: '',
      numberOfLabels: selectedSKU.sellable_quantity
    });
  }

  printLabels = () => {
    const { selectedSKU, selectedExpiryDate, numberOfLabels } = this.state;
    const { label_data } = selectedSKU;
    const { fnsku, item_condition, packagequantity, item_name } = label_data;
    if (fnsku) {
      const condition = Object.values(CONDITION_TYPE)
        .find(conditionType => conditionType.value === Number(item_condition));
      printFnskuLabels({
        fnsku,
        title: item_name ? item_name : 'N/A',
        condition: (condition && condition.label) ? condition.label : 'N/A',
        packageQuantity: packagequantity ? packagequantity : 'N/A',
        expiryDate: selectedExpiryDate ? moment(selectedExpiryDate).format('YYYY-MM-DD') : 'N/A',
        numberOfLabels
      });
    } else {
      notification.warning({
        message: 'Print Label',
        description: 'Fnsku does not exist',
        top: 65
      });
    }
    this.clearStateValue();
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
      const { rs_images, tracking_number, seller_sku_id } = selectedSKU;
      let imageCount = 1;

      if (rs_images && rs_images.length) {
        const fileNameWithOutExtension = rs_images[rs_images.length - 1].name.split('.');
        const imageCountValue = fileNameWithOutExtension[0].split('_');
        imageCount = Number(imageCountValue[2]) + 1;
      }
      rs_images.push({ url: base64Image, name: `${tracking_number}_${seller_sku_id}_${imageCount}`, isUploadedOnS3: false });
      selectedSKU.rs_images = rs_images;
      this.setState({ selectedSKU, uploading: false, dontAnimate: false, isReceivedQuantityEntered: true });
    });
  };

  handleChange = (uploadedFile) => {
    const { fileList, file } = uploadedFile;
    this.setState({ fileList, uploading: true });
    this.getImageAsBase64(file);
  };

  handleEnter = (e) => {
    event.preventDefault();
    event.target.blur()
  }

  validateEnteredQuantity = (quantity) => {
    const { selectedSKU } = this.state;
    quantity = quantity || 0;
    const numberOfLabels = parseInt(quantity);
    if (numberOfLabels && numberOfLabels >= 0) {
      this.setState({ numberOfLabels })
    } else {
      this.setState({ numberOfLabels: '' })
    }
  }

  disabledDate = (currentDate) => {
    return currentDate <= moment();
  }

  renderLabelsModal = () => {
    const { isLabelsModalOpen, selectedSKU, numberOfLabels } = this.state;
    const { label_data, sellable_quantity } = selectedSKU || {};
    const { fnsku } = label_data || {};
    return (
      <Modal
        title={`Print Labels -> ${fnsku}`}
        visible={isLabelsModalOpen}
        closable={false}
        destroyOnClose={true}
        maskClosable={false}
        onOk={this.printLabels}
        okText='Print Label'
        onCancel={this.clearStateValue}
        cancelText='Close'>
        <div style={{ textAlign: 'center' }}>
          <DatePicker
            style={{ width: '70%' }}
            placeholder='Select expiry date'
            allowClear={false}
            disabledDate={this.disabledDate}
            onChange={(date) => this.setState({ selectedExpiryDate: date })}
          />
          <br></br>
          <Input
            value={numberOfLabels}
            style={{ marginTop: 5, width: '70%' }}
            addonBefore='No. of Labels'
            onChange={({ target }) => this.validateEnteredQuantity(target.value)}>
          </Input>
        </div>
      </Modal>
    );
  }

  renderActionButtons = () => {
    const { selectedSKU, isReceivedQuantityEntered } = this.state;
    const { getLocationsForUser } = this.props;
    const { inventory_action, inventory_action_completed, user_id } = selectedSKU;
    let { sellable_quantity, unsellable_quantity } = selectedSKU;

    sellable_quantity = (!sellable_quantity && sellable_quantity !== 0) ? '' : sellable_quantity;
    unsellable_quantity = (!unsellable_quantity && unsellable_quantity !== 0) ? '' : unsellable_quantity;
    const isDisable = (sellable_quantity === '') || (unsellable_quantity === '');

    if (inventory_action === 'SHIP_BACK') {
      return (
        <div style={{ textAlign: 'center', marginTop: '10px', marginBottom: '25px', whiteSpace: 'nowrap', overflowX: 'auto' }}>
          {(isDisable) ? (
            <Button style={{ marginRight: 5 }} disabled type='primary'>
              Submit
            </Button>
          ) : (
              <Button onClick={this.saveShipmentForRemoval} style={{ marginRight: 5 }} type='primary'>
                Submit
              </Button>
            )}
          {isReceivedQuantityEntered ? (
            <Button disabled icon="printer" type='primary'>
              Label
            </Button>
          ) : (
              <Button icon="printer" type='primary' onClick={() => this.setState({ isLabelsModalOpen: true })}>
                Label
              </Button>
            )}
        </div>
      );
    } else if (!inventory_action || inventory_action === 'PUT_TO_STORAGE') {
      return (
        <div style={{ textAlign: 'center', marginTop: '10px', marginBottom: '25px', whiteSpace: 'nowrap', overflowX: 'auto' }}>
          {isDisable ? (
            <Button style={{ marginRight: 5 }} disabled type='primary'>
              Submit
            </Button>
          ) : (
              <Button onClick={this.saveShipmentForRemoval} style={{ marginRight: 5 }} type='primary'>
                Submit
              </Button>
            )}
          {isReceivedQuantityEntered ? (
            <Button
              disabled
              type='primary'
              style={{ marginRight: 5 }}>
              PUT TO STORAGE
            </Button>
          ) : (
              <Button
                onClick={() => {
                  getLocationsForUser(user_id).then(() => {
                    this.setState({
                      isModalForStorageOpen: true
                    });
                  });
                }}
                type='primary'
                style={{ marginRight: 5 }}>
                PUT TO STORAGE
              </Button>
            )}
          {isReceivedQuantityEntered ? (
            <Button
              disabled
              icon="printer"
              type='primary'>
              Label
            </Button>
          ) : (
              <Button
                icon="printer"
                type='primary'
                onClick={() => this.setState({ isLabelsModalOpen: true })}>
                Label
              </Button>
            )}
        </div>
      );
    } else {
      return (
        <div style={{ textAlign: 'center', marginTop: '10px', marginBottom: '25px', whiteSpace: 'nowrap', overflowX: 'auto' }}>
          {isDisable ? (
            <Button style={{ marginRight: 5 }} disabled type='primary'>
              Submit
            </Button>
          ) : (
              <Button onClick={this.saveShipmentForRemoval} style={{ marginRight: 5 }} type='primary'>
                Submit
              </Button>
            )}
        </div>
      );
    }
  }

  showListOfProducts = (removal_shipments, seller_sku_id) => {
    if (removal_shipments && removal_shipments.length) {
      return removal_shipments.map((shipment) => {
        const { seller_sku } = shipment;

        let title = 'N/A';
        if (seller_sku && seller_sku.item_name) {
          if (seller_sku.item_name.length > 15) {
            title = `${seller_sku.item_name.substring(0, 15)} ...`
          } else {
            title = seller_sku.item_name;
          }
        }

        const imageUrl = ((seller_sku && seller_sku.small_image) ? seller_sku.small_image : '/assets/no-image.png');

        return (
          <Button
            key={shipment.id}
            type={seller_sku_id === shipment.seller_sku_id ? 'primary' : 'default'}
            onClick={() => this.changeSKU(shipment)}
            style={{ marginRight: 5, height: '60px' }}>
            <List.Item>
              <List.Item.Meta
                avatar={<Avatar style={{ borderRadius: '0px' }} src={imageUrl} />}
                title={<div>{title}</div>}
                description={<div style={{ marginTop: '-5px' }}> {seller_sku ? `SKU: ${seller_sku.sku}` : 'N/A'} </div>}
              />
            </List.Item>
          </Button>
        )
      });
    }

    return null;
  }

  putItemsForStorage = () => {
    const { rowNumberForStorage, palletNumberForStorage, selectedSKU } = this.state;
    const { user_id, vendoritem, sellable_quantity, unsellable_quantity } = selectedSKU;
    const { id } = vendoritem || {};
    const { saveItemForStorage } = this.props;
    saveItemForStorage({ rowNumberForStorage, palletNumberForStorage, unSellableQuantity: unsellable_quantity, sellableQuantity: sellable_quantity, userID: user_id, vendorItemId: id }).then(({ success }) => {
      if (success) {
        notification.success({
          top: 80,
          message: 'Items added successfully!'
        });
      }
      this.closeModalForStorage();
    });
  }

  closeModalForStorage = () => {
    const { clearUserLocations } = this.props;
    const { selectedSKU } = this.state;
    const { sellable_quantity } = selectedSKU;
    this.setState({
      rowNumberForStorage: '',
      palletNumberForStorage: '',
      newRowNumberForStorage: '',
      palletNumberForStorage: '',
      isModalForStorageOpen: false,
      isNewLocationNodeVisible: false
    });
    clearUserLocations();
  }

  selectLocation = (selectedLocationId) => {
    const { userLocations } = this.props;
    const { pallet, row } = userLocations.find(({ id }) => id === Number(selectedLocationId));
    this.setState({
      rowNumberForStorage: row,
      palletNumberForStorage: pallet
    })
  }

  saveNewLocation = () => {
    const { newPalletNumberForStorage, newRowNumberForStorage, selectedSKU } = this.state;
    const { user_id } = selectedSKU;
    const { saveItemForStorage, getLocationsForUser } = this.props;
    saveItemForStorage({ rowNumberForStorage: newRowNumberForStorage, palletNumberForStorage: newPalletNumberForStorage, sellableQuantity: null, unSellableQuantity: null, userID: user_id, vendorItemId: null }).then(({ success }) => {
      if (success) {
        notification.success({
          top: 80,
          message: 'Location added successfully!'
        });
      }
      getLocationsForUser(user_id).then(() => {
        this.setState({
          newRowNumberForStorage: '',
          newPalletNumberForStorage: '',
          isNewLocationNodeVisible: false
        });
      });

    });
  }

  renderStorageModal = () => {
    const { isModalForStorageOpen, selectedSKU, rowNumberForStorage, palletNumberForStorage, isNewLocationNodeVisible, newRowNumberForStorage, newPalletNumberForStorage } = this.state;
    const { label_data } = selectedSKU || {};
    const { sellable_quantity, unsellable_quantity } = selectedSKU;
    const { fnsku } = label_data || {};
    const { fetching, userLocations } = this.props;

    const full_name = selectedSKU && selectedSKU.user && selectedSKU.user.full_name;
    const user_email = selectedSKU && selectedSKU.user && selectedSKU.user.email;

    const original_sku = selectedSKU && selectedSKU.seller_sku && selectedSKU.seller_sku.sku;
    const relisted_sku = selectedSKU && selectedSKU.relist_sku;
    const show_sku = relisted_sku || original_sku;

    let locationOptions = [];
    if (userLocations && userLocations.length) {
      locationOptions = userLocations.map(({ id, pallet, row }) => {
        return <Option key={id}>{`Row: ${row}, Pallet: ${pallet}`}</Option>;
      });
    }

    return (
      <div>
        <Modal
          title={`Put To Storage -> ${show_sku || 'N/A'}`}
          //visible={isModalForStorageOpen}
          closable={false}
          destroyOnClose={true}
          maskClosable={false}
          onOk={this.putItemsForStorage}
          okText={fetching ? 'Saving' : 'Put to storage'}
          okButtonProps={(rowNumberForStorage && palletNumberForStorage) ? { disabled: false, loading: fetching } : { disabled: true }}
          onCancel={this.closeModalForStorage}
          cancelText='Close'>
          <div style={{ textAlign: 'center' }}>
            Choose a location from existing locations of <strong> {full_name || user_email} </strong> account or create a new one.
            <Row>
              <Col span={24}>
                <Select
                  showSearch
                  optionFilterProp='children'
                  size='small'
                  addonBefore='Sellable: '
                  placeholder='Select location'
                  onChange={this.selectLocation}
                  style={{ width: '100%' }}>
                  {locationOptions}
                </Select>
              </Col>
            </Row>
            <Row style={{ marginTop: 5 }}>
              <Col span={11}>
                <Input
                  size='small'
                  disabled
                  addonBefore='Sellable: '
                  value={sellable_quantity} />
              </Col>
              <Col span={2}></Col>
              <Col span={11}>
                <Input
                  size='small'
                  disabled
                  addonBefore='Unsellable: '
                  value={unsellable_quantity} />
              </Col>
            </Row>
            <Divider style={{ marginTop: '10px', marginBottom: '10px' }} />
            <Row>
              <Col span={12} offset={6}>
                <Button
                  size='small'
                  icon="plus-circle"
                  onClick={() => this.setState({ isNewLocationNodeVisible: true })}
                  type='primary'>
                  New Location
                </Button>
              </Col>
            </Row>
            {isNewLocationNodeVisible &&
              <div style={{ marginTop: '10px' }}>
                <Row>
                  <Col span={11}>
                    <Input
                      size='small'
                      addonBefore='Row No.:'
                      value={newRowNumberForStorage}
                      onChange={({ target }) => this.setState({ newRowNumberForStorage: target.value.trim().toUpperCase() })} />
                  </Col>
                  <Col span={2}></Col>
                  <Col span={11}>
                    <Input
                      size='small'
                      addonBefore='Pallet No.:'
                      value={newPalletNumberForStorage}
                      onChange={({ target }) => this.setState({ newPalletNumberForStorage: target.value.trim().toUpperCase() })} />
                  </Col>
                </Row>
                <Row style={{ marginTop: 5 }}>
                  <Col span={24}>
                    <Button type='primary' disabled={!(newRowNumberForStorage && newPalletNumberForStorage)} loading={fetching} onClick={this.saveNewLocation} size='small'>{fetching ? 'Saving' : 'Save Location'}</Button>
                  </Col>
                  {/* <Col span={12}>
                    <Button size='small'>
                      <Icon type="close-circle" theme="filled" />
                    </Button>
                  </Col> */}
                </Row>
              </div>
            }
          </div>
        </Modal>
      </div>
    );
  }

  render() {
    const { fileList, selectedSKU, uploading, dontAnimate, isModalForStorageOpen } = this.state;
    const {
      seller_sku,
      inventory_action,
      user,
      carrier,
      tracking_number,
      relist_sku,
      relist_asin,
      seller_sku_id,
      shipped_quantity,
      disposition,
      rs_images,
      user_note,
      vendoritem
    } = selectedSKU;

    const { vendor_obj, asin, id: vendorItemId } = vendoritem || {};
    const { name: vendorName } = vendor_obj || {};
    const { full_name, id: userId } = user || {};

    let { sellable_quantity, unsellable_quantity } = selectedSKU;
    const { removal_shipments, fetching, userLocations, saveItemForStorage, getLocationsForUser } = this.props;
    sellable_quantity = (!sellable_quantity && sellable_quantity !== 0) ? '' : sellable_quantity;
    unsellable_quantity = (!unsellable_quantity && unsellable_quantity !== 0) ? '' : unsellable_quantity;

    const imageUrl = ((seller_sku && seller_sku.small_image) ? seller_sku.small_image : '/assets/no-image.png');
    return (
      <div id='mainDivForFbaRemovalDetails' style={{ height: '100%', marginLeft: '-20px', marginRight: '-20px', overflowY: 'auto' }}>
        <Spin tip='Loading...' spinning={fetching} style={{ height: '100%' }}>
          <PageHeader
            title="FBA Removal /"
            subTitle={tracking_number ? tracking_number : 'N/A'}
            style={{ height: '90px', marginTop: '-10px', backgroundColor: '#07070833' }}>
            <div style={{ marginTop: '-12px', marginBottom: '-20px' }}>
              <Row type='flex' justify='center'>
                <Col span={18}><b>Customer:</b>{user ? user.full_name : 'N/A'}</Col>
                <Col span={6}><b>Carrier:</b>{carrier ? carrier : 'N/A'}</Col>
                <Col style={{ textAlign: 'center' }} span={24}><b>Email: </b>{user ? user.email : 'N/A'}</Col>
              </Row>
            </div>
          </PageHeader>

          <Divider style={{ marginTop: '5px', marginBottom: '5px' }}>Select Product</Divider>
          <div style={{ textAlign: 'center', whiteSpace: 'nowrap', overflowX: 'auto' }}>
            {this.showListOfProducts(removal_shipments, seller_sku_id)}
          </div>
          <Divider style={{ marginTop: '5px', marginBottom: '5px' }} ></Divider>
          <div id='skutContentDiv' style={{ height: 'calc(100% - 25px - 32px - 90px - 40px)' }}>
            <List.Item>
              <List.Item.Meta
                style={{ width: '100%', marginLeft: '5px' }}
                avatar={<Avatar style={{ borderRadius: '0px' }} src={imageUrl} />}
                title={<div style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', width: 'calc(100% - 20px)' }}>
                  {seller_sku ? seller_sku.item_name : 'N/A'}
                </div>}
                description={
                  <div style={{ marginBottom: '-20px', marginTop: '-5px', marginLeft: '-3px' }}>
                    <Descriptions size="small" column={2}>
                      <Descriptions.Item label="Shipped quantity">{shipped_quantity ? shipped_quantity : 'N/A'}</Descriptions.Item>
                      <Descriptions.Item label="Disposition">{disposition ? disposition : 'N/A'}</Descriptions.Item>
                    </Descriptions>
                  </div>
                }
              />
            </List.Item>
            <Divider style={{ marginTop: '5px', marginBottom: '5px' }}>Relabeled AS</Divider>
            <div>
              <Row style={{ textAlign: 'center' }} type='flex' justify='center'>
                <Col span={12}><b>ASIN: </b>{relist_asin ? relist_asin : 'N/A'}</Col>
                <Col span={12}><b>SKU: </b>{relist_sku ? relist_sku : 'N/A'}</Col>
                <Col span={24}><b>Customer Specified Action: </b>{inventory_action ? inventory_action : 'PUT_TO_STORAGE'}</Col>
              </Row>
            </div>
            <Spin tip='Loading...' spinning={uploading} style={{ height: '100%' }}>
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <Carousel ref={node => (this.carousel = node)}>
                  {(rs_images && rs_images.length) ? rs_images.map(({ url, name }) => {
                    return (
                      <div key={name}>
                        <img style={{ maxHeight: '160px', display: 'inline-block' }} src={url}></img>
                      </div>
                    )
                  }) : <h3>No Image Uploaded</h3>}
                </Carousel>
              </div>
            </Spin>
            {(!dontAnimate) && <div style={{ display: 'none' }}>
              {(rs_images && rs_images.length) && this.carousel.goTo(rs_images.length - 1, false)}
            </div>}
            <div style={{ textAlign: 'center', marginTop: 5 }}>
              <Upload
                showUploadList={false}
                accept={'.jpg,.jpeg,.png'}
                action='https://www.mocky.io/v2/5cc8019d300000980a055e76'
                fileList={fileList}
                beforeUpload={() => { return false }}
                onChange={this.handleChange}>
                <Button>
                  <Icon type='upload' /> Upload
                    </Button>
              </Upload>
            </div>
            <div style={{ textAlign: 'center', marginTop: 10 }}>
            </div>

            <Row gutter={16}>
              <Col span={2}></Col>
              <Col span={9}>
                <Input
                  key='sellable'
                  addonBefore="Sellable: "
                  value={sellable_quantity}
                  onPressEnter={this.handleEnter}
                  onChange={(e) => this.updateReceivedData(e, 'sellable_quantity')}
                />
              </Col>

              <Col span={11}>
                <Input
                  key='unsellable'
                  addonBefore="Unsellable: "
                  value={unsellable_quantity}
                  onPressEnter={this.handleEnter}
                  onChange={(e) => this.updateReceivedData(e, 'unsellable_quantity')}
                />
              </Col>
            </Row>
            <Row gutter={16} style={{ marginTop: '5px' }}>
              <Col span={4}></Col>
              <Col span={16}>
                <Input
                  key='note'
                  addonBefore="Note: "
                  value={user_note}
                  onPressEnter={this.handleEnter}
                  onChange={(e) => this.updateReceivedData(e, 'user_note')}
                />
              </Col>
            </Row>
            {this.renderActionButtons()}
            {this.renderLabelsModal()}
            {this.renderStorageModal()}

            <InternalStorageModal
              isVisible={isModalForStorageOpen}
              onClose={() => this.setState({ isModalForStorageOpen: false })}
              initialValues={{
                sellable: sellable_quantity,
                unsellable: unsellable_quantity,
                user: full_name,
                vendor: vendorName,
                identity: asin
              }}
              identityProps={{ disabled: true }}
              vendorProps={{
                disabled: true,
                hidden: true
              }}
              userProps={{ disabled: true }}
              sellableProps={{ disabled: true }}
              unsellableProps={{ disabled: true }}
              locations={userLocations}
              loadingNewLocation={fetching}
              onSubmitNewLocation={({ setIsLocationPanelOpen, row, pallet }) => {
                saveItemForStorage({
                  rowNumberForStorage: row,
                  palletNumberForStorage: pallet,
                  userID: userId
                })
                  .then(({ success }) => {
                    if (!success) return;
                    getLocationsForUser(userId);
                    setIsLocationPanelOpen(false);
                  });
              }}
              loadingNewStorage={fetching}
              onSubmitNewStorage={({ resetFields, location, sellable, unsellable }) => {
                const { row, pallet } = userLocations.find(({ id }) => id == location);
                saveItemForStorage({
                  rowNumberForStorage: row,
                  palletNumberForStorage: pallet,
                  unSellableQuantity: unsellable,
                  sellableQuantity: sellable,
                  userID: userId,
                  vendorItemId: vendorItemId
                })
                  .then(({ success }) => {
                    if (!success) return;
                    resetFields();
                    this.setState({ isModalForStorageOpen: false });
                  });
              }}
            />
          </div>
        </Spin>
      </div>
    );
  }
}

export default FbaRemovalShipmentDetails;
