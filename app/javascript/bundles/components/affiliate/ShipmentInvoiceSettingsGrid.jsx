import React, { useState, useEffect } from 'react';
import { Card, Input, Form, Button, Spin, Tooltip, Upload, Icon } from "antd";
import axios from 'axios';
import SuperSelect from '../customComponents/SuperSelect.jsx';
import { countries } from '../../constants/Countries';

function ShipmentInvoiceSettingsGrid(props) {
  console.log({ PROPS: props });

  const [fileList, setFileList] = useState([]);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [currentLogo, setCurrentLogo] = useState('');

  const [name, setName] = useState({ value: '', updated: false });
  const [addressLine1, setAddressLine1] = useState({ value: '', updated: false });
  const [addressLine2, setAddressLine2] = useState({ value: '', updated: false });
  const [cityName, setCityName] = useState({ value: '', updated: false });
  const [stateOrProvince, setStateOrProvince] = useState({ value: '', updated: false });
  const [zipCode, setZipCode] = useState({ value: '', updated: false });
  const [countryName, setCountryName] = useState({ value: '', updated: false });

  const { form, updateShipmentInvoiceSettingDetails, getShipmentInvoiceSettingDetails,
    fetchingShipmentInvoiceSettingDetails, updatingShipmentInvoiceSettingDetails, currentUser
  } = props || {};
  const { getFieldDecorator, validateFieldsAndScroll } = form || {};
  const { pdf_image_url } = currentUser || {};

  useEffect(() => {
    getShipmentInvoiceSettingDetails().then(({ affiliate_address }) => {
      const { title, address_line_1, address_line_2, city, state_or_province, zipcode, country } = affiliate_address || {};
      setName({ ...name, value: title });
      setAddressLine1({ ...addressLine1, value: address_line_1 });
      setAddressLine2({ ...addressLine2, value: address_line_2 });
      setCityName({ ...cityName, value: city });
      setStateOrProvince({ ...stateOrProvince, value: state_or_province });
      setZipCode({ ...zipCode, value: zipcode });
      setCountryName({ ...countryName, value: country });
    });
    setCurrentLogo(pdf_image_url);
  }, [])

  const handleUpdateShipmentInvoiceSettings = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        updateShipmentInvoiceSettingDetails({ ...values }).then(({ payload }) => {
          const { title, address_line_1, address_line_2, city, state_or_province, zipcode, country } = values || {};
          setName({ value: title, updated: false });
          setAddressLine1({ value: address_line_1, updated: false });
          setAddressLine2({ value: address_line_2, updated: false });
          setCityName({ value: city, updated: false });
          setStateOrProvince({ value: state_or_province, updated: false });
          setZipCode({ value: zipcode, updated: false });
          setCountryName({ value: country, updated: false });
        });
      }
    });
  }

  const uploadToS3 = ({ url, buffer, type }) => {
    return axios({
      method: 'PUT',
      url,
      data: buffer,
      headers: { 'Content-Type': type }
    }).catch((error) => console.log(error));
  };

  const uploadLogoLink = ({ url }) => {
    const onlyImageName = url.split('?');
    return axios({
      method: 'PUT',
      url: `/api/v2/users/${props?.currentUser?._id}`,
      data: {
        user: { pdf_image_url: onlyImageName?.[0] }
      }
    }).then(() => setCurrentLogo(onlyImageName[0])).catch((error) => console.log(error));
  };

  const getPresignedURL = ({ name, content_type }) => {
    return axios({
      method: 'GET',
      url: '/api/v2/affiliates/presiged_url',
      params: {
        file_name: name,
        content_type
      }
    }).then(({ data }) => {
      const { url } = data || {};

      if (!url || !url.length) {
        throw new Error('Presigned URL not found');
      }
      return { presignedUrl: url };
    }).catch((error) => console.log(error));
  };

  const handleFileObjectToBuffer = ({ file }) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    })
  }

  const handleUploadLogo = ({ file }) => {
    const { name, type } = file || {};
    setUploadingLogo(true);

    Promise.all([
      getPresignedURL({ name, content_type: type }),
      handleFileObjectToBuffer({ file })
    ]).then(([{ presignedUrl }, buffer]) => {
      uploadToS3({ url: presignedUrl, buffer, type }).then(() => uploadLogoLink({ url: presignedUrl })).then(() => setUploadingLogo(false))
    }).catch((error) => {
      setUploadingLogo(false);
      notification.error({
        top: 65,
        message: 'UPLOAD LOGO FOR PDF',
        description: 'Something went wrong!'
      });
      console.log(error)
    });
  }

  const countryList = countries?.map(({ name, code }, index) => {
    let label = name;
    return (
      <Option key={code} value={code} label={label}>
        <div>{name}</div>
      </Option>
    );
  });

  return (
    <div>
      <div style={{ padding: '2px 20px', margin: '0px 0px 15px' }}>
        <h4>Shipment Invoice Settings</h4>
        <Card name="Shipment Invoice Settings" style={{ margin: '15px 8px 8px', padding: '0px 8px' }}>
          <Spin tip={uploadingLogo ? 'Uploading...' : updatingShipmentInvoiceSettingDetails ? 'Updating...' : 'Loading...'} spinning={uploadingLogo || fetchingShipmentInvoiceSettingDetails || updatingShipmentInvoiceSettingDetails}>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-evenly', flexDirection: 'column', width: '80%' }}>
                <Form.Item style={{ width: '75%', marginBottom: 18, marginRight: 10 }}>
                  {getFieldDecorator('title', {
                    rules: [{ required: true, message: 'Please Enter Title' }],
                    initialValue: name.value
                  }
                  )(
                    <Input
                      placeholder="Please Enter Title"
                      addonBefore={<b>Title</b>}
                      onChange={(e) => e.target.value != (name.value || '') ? setName({ ...name, updated: true }) : setName({ ...name, updated: false })}
                    />
                  )}
                </Form.Item>
                <Form.Item style={{ width: '75%', marginBottom: 18, marginRight: 10 }}>
                  {getFieldDecorator('address_line_1', {
                    rules: [{ required: true, message: 'Please Enter Address Line 1' }],
                    initialValue: addressLine1.value
                  }
                  )(
                    <Input
                      placeholder="Please Enter Address Line 1"
                      addonBefore={<b>Address Line 1</b>}
                      onChange={(e) => e.target.value != (addressLine1.value || '') ? setAddressLine1({ ...addressLine1, updated: true }) : setAddressLine1({ ...addressLine1, updated: false })}
                    />
                  )}
                </Form.Item>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-evenly', flexDirection: 'column', width: '20%' }}>
                {currentLogo && <img src={currentLogo} width={120} height={80} style={{ marginBottom: 5 }} />}
                <Form.Item>
                  <Upload
                    listType='picture'
                    accept='image/*'
                    className="upload-list-inline"
                    fileList={fileList}
                    onChange={handleUploadLogo}
                    beforeUpload={() => (false)}
                    showUploadList={false}
                    maxCount={1}
                    multiple={false}
                  >
                    <Tooltip key='3' name='Upload Logo for PDF'>
                      <Button style={{ marginRight: 5 }}>
                        <Icon type="upload" /> {currentLogo ? 'Replace' : 'Upload'} Logo
                      </Button>
                    </Tooltip>
                  </Upload>
                </Form.Item>
              </div>
            </div>


            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Form.Item style={{ width: '65%', marginBottom: 18, marginRight: 10 }}>
                {getFieldDecorator('address_line_2', {
                  rules: [{ message: 'Please Enter Address Line 2' }],
                  initialValue: addressLine2.value
                }
                )(
                  <Input
                    placeholder="Please Enter Address Line 2"
                    addonBefore={<b>Address Line 2</b>}
                    onChange={(e) => e.target.value != (addressLine2.value || '') ? setAddressLine2({ ...addressLine2, updated: true }) : setAddressLine2({ ...addressLine2, updated: false })}
                  />
                )}
              </Form.Item>
              <Form.Item style={{ width: '65%', marginBottom: 18, marginRight: 10 }}>
                {getFieldDecorator('city', {
                  rules: [{ required: true, message: 'Please Enter City' }],
                  initialValue: cityName.value
                }
                )(
                  <Input
                    placeholder="Please Enter City"
                    addonBefore={<b>City</b>}
                    onChange={(e) => e.target.value != (cityName.value || '') ? setCityName({ ...cityName, updated: true }) : setCityName({ ...cityName, updated: false })}
                  />
                )}
              </Form.Item>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Form.Item style={{ width: '60%', marginBottom: 18, marginRight: 10 }}>
                {getFieldDecorator('state_or_province', {
                  rules: [{ required: true, message: 'Please Enter State or Province' }],
                  initialValue: stateOrProvince.value
                }
                )(
                  <Input
                    placeholder="Please Enter State or Province"
                    addonBefore={<b>State or Province</b>}
                    onChange={(e) => e.target.value != (stateOrProvince.value || '') ? setStateOrProvince({ ...stateOrProvince, updated: true }) : setStateOrProvince({ ...stateOrProvince, updated: false })}
                  />
                )}
              </Form.Item>
              <Form.Item style={{ width: '45%', marginBottom: 18, marginRight: 10 }}>
                {getFieldDecorator('zipcode', {
                  rules: [{ required: true, message: 'Please Enter Zip Code' }],
                  initialValue: zipCode.value
                }
                )(
                  <Input
                    placeholder="Please Enter Zip Code"
                    addonBefore={<b>Zip Code</b>}
                    onChange={(e) => e.target.value != (zipCode.value || '') ? setZipCode({ ...zipCode, updated: true }) : setZipCode({ ...zipCode, updated: false })}
                  />
                )}
              </Form.Item>
              <Form.Item style={{ width: '45%', marginBottom: 18, marginRight: 10 }}>
                {getFieldDecorator('country', {
                  rules: [{ required: true, message: "Please Enter Country" }],
                  initialValue: countryName.value || "US"
                }
                )(
                  <SuperSelect
                    key="super select"
                    showSearch
                    optionFilterProp='children'
                    maxTagCount={1}
                    maxTagTextLength={6}
                    allowClear
                    optionFilterProp='label'
                    placeholder="Select a Country"
                    onChange={(val) => val != (countryName.value || '') ? setCountryName({ ...countryName, updated: true }) : setCountryName({ ...countryName, updated: false })}
                    notFoundContent={
                      <div style={{ textAlign: 'center' }}>
                        Not Found
                      </div>
                    }
                  >
                    {countryList}
                  </SuperSelect>
                )}
              </Form.Item>
            </div>

          </Spin>
        </Card>
        <Button
          style={{ float: "right", margin: "0px 10px 0px 0px" }}
          onClick={handleUpdateShipmentInvoiceSettings}
          disabled={!name.updated && !addressLine1.updated && !addressLine2.updated && !cityName.updated &&
            !stateOrProvince.updated && !zipCode.updated && !countryName.updated}
        >
          Update
        </Button>
      </div>
    </div>
  );
}

export default Form.create({ name: "shipment_invoice_settings_form" })(ShipmentInvoiceSettingsGrid);
