import React, { useState, useEffect } from 'react';
import { Row, Col, Switch, Input, Card, Button, Form, PageHeader, Spin, notification, InputNumber } from 'antd';

function Grid(props) {
  const [amazonToggled, setAmazonToggled] = useState(false);
  const [walmartToggled, setWalmartToggled] = useState(false);

  const [informedMarketPlaceId, setInformedMarketPlaceId] = useState({ value: '', updated: false });
  const [informedMarketPlaceKey, setInformedMarketPlaceKey] = useState({ value: '', updated: false });
  const [informedMarketPlaceStatus, setInformedMarketPlaceStatus] = useState(true);

  const [amazonListerVacationMode, setAmazonListerVacationMode] = useState({ original_value: true, current_value: true });
  const [amazonListerManualRefresher, setAmazonListerManualRefresher] = useState({ original_value: true, current_value: true });
  const [amazonListerTwoStep, setAmazonListerTwoStep] = useState({ original_value: true, current_value: true });
  const [walmartPlus, setWalmartPlus] = useState({ original_value: true, current_value: true });
  const [fulfilmentByWalmart, setFulfilmentByWalmart] = useState({ original_value: true, current_value: true });
  const [amazonShippingHandlingDays, setAmazonShippingHandlingDays] = useState({ original_value: 0, current_value: 0 });
  const [amazonStock, setAmazonStock] = useState({ original_value: 0, current_value: 0 });


  const [walmartListerVacationMode, setWalmartListerVacationMode] = useState({ original_value: true, current_value: true });
  const [walmartListerManualRefresher, setWalmartListerManualRefresher] = useState({ original_value: true, current_value: true });
  const [walmartListerTwoStep, setWalmartListerTwoStep] = useState({ original_value: true, current_value: true });

  const {
    currentUser,
    fetchingMarketPlacesSettingDetails,
    updatingAmazonSettingDetails,
    updatingWalmartSettingDetails,
    updateMarketPlaceStatus,
    updatingMarketPlaceStatus,
    form,
    fetchingAmazonSupplierStatusFromAO,
    fetchingWalmartSupplierStatusFromAO,
    updatingAmazonSupplierStatusOnAO,
    updatingWalmartSupplierStatusOnAO,
    updateAmazonSupplierOnAO,
    updateWalmartSupplierOnAO,
    updateUserAuthToken,
    updatingUserAuthToken
  } = props || {};
  const { walmart_consumer_key, walmart_secret_key, id: sale_support_user_id, email, refresh_token, authToken } = currentUser || {};
  const { getFieldDecorator, validateFieldsAndScroll } = form || {};
  const marketplace_status_hash = { user: { sale_support_user_id, email } };

  useEffect(() => {
    const { fetchMarketPlacesSettingDetails, fetchWalmartSupplierStatusFromAO, fetchAmazonSupplierStatusFromAO } = props || {};
    fetchMarketPlacesSettingDetails(sale_support_user_id).then(({ payload } = {}) => {
      
      const { marketPlacesData, success } = payload || {};
      if (success) {
        const { amazon_settings, walmart_settings } = marketPlacesData || {};
        const { enable_marketplace: amazon_enable_marketplace, vacation_mode: amazon_vacation_mode, manual_refresher: amazon_manual_refresher, two_level: amazon_two_level, walmart_plus, shipping_handling_days = 0, stock = 0, fulfillment_by_walmart } = amazon_settings || {};
        const { enable_marketplace: walmart_enable_marketplace, vacation_mode: walmart_vacation_mode, manual_refresher: walmart_manual_refresher, two_level: walmart_two_level, marketplace_id, marketplace_key, informed_status } = walmart_settings || {};
  
        setAmazonListerVacationMode({ current_value: amazon_vacation_mode, original_value: amazon_vacation_mode });
        setAmazonListerManualRefresher({ current_value: amazon_manual_refresher, original_value: amazon_manual_refresher });
        setAmazonListerTwoStep({ current_value: amazon_two_level, original_value: amazon_two_level });
        setWalmartPlus({ current_value: walmart_plus, original_value: walmart_plus });
        setFulfilmentByWalmart({ current_value: fulfillment_by_walmart, original_value: fulfillment_by_walmart });
        setAmazonShippingHandlingDays({ current_value: shipping_handling_days, original_value: shipping_handling_days });
        setAmazonStock({ current_value: stock, original_value: stock });
  
        setWalmartListerVacationMode({ current_value: walmart_vacation_mode, original_value: walmart_vacation_mode });
        setWalmartListerManualRefresher({ current_value: walmart_manual_refresher, original_value: walmart_manual_refresher });
        setWalmartListerTwoStep({ current_value: walmart_two_level, original_value: walmart_two_level });
        setInformedMarketPlaceId({ value: marketplace_id, updated: false });
        setInformedMarketPlaceKey({ value: marketplace_key, updated: false });
        setInformedMarketPlaceStatus(informed_status);
  
        if (authToken && refresh_token && amazon_enable_marketplace) {
          fetchAmazonSupplierStatusFromAO(refresh_token, authToken).then(({ payload } = {}) => {
            if (payload?.success) {
              setAmazonToggled(true);
            }
            else {
              setAmazonToggled(false);
            }
          })
        }
        else {
          if (amazon_enable_marketplace) {
            marketplace_status_hash.enable_marketplace = false;
            marketplace_status_hash.marketplace = 'Amazon';
            updateMarketPlaceStatus(marketplace_status_hash).then(({ payload } = {}) => payload && setAmazonToggled(false));
            notification.warning({
              message: 'Warning',
              description: "Amazon FBM not enabled yet, Kindly reauthorize.",
              top: 65
            });
          }
        }
  
        if (authToken && walmart_consumer_key && walmart_enable_marketplace) {
          fetchWalmartSupplierStatusFromAO(authToken).then(({ payload } = {}) => {
            if (payload) {
              setWalmartToggled(true);
            } else {
              setWalmartToggled(false);
            }
          })
        } else {
          if (walmart_enable_marketplace) {
            marketplace_status_hash.enable_marketplace = false;
            marketplace_status_hash.marketplace = 'Walmart';
            updateMarketPlaceStatus(marketplace_status_hash).then(({ payload } = {}) => payload && setWalmartToggled(false));
            notification.warning({
              message: 'Warning',
              description: "You haven't provided any credentials for Walmart.",
              top: 65
            })
          }
        }
      }

    });
  }, [])

  const handleAmazonMarketPlaceDetails = () => {
    const { updateAmazonSettingDetails } = props || {};
    if (refresh_token) {
      if (amazonShippingHandlingDays.current_value > 0 && amazonStock.current_value > 0) {
        const amazon_data_hash = {
          user: { client_id: null, sale_support_user_id },
          marketplace: 'Amazon',
          vacation_mode: { vacation_mode_status: amazonListerVacationMode.current_value, vacation_mode_reason: `Manual ${amazonListerVacationMode.current_value ? 'Enabled' : 'Disabled'}` },
          manual_refresher: amazonListerManualRefresher.current_value,
          two_level: amazonListerTwoStep.current_value,
          walmart_plus: walmartPlus.current_value,
          refresh_token,
          shipping_handling_days: amazonShippingHandlingDays.current_value,
          stock: amazonStock.current_value,
          fulfillment_by_walmart: fulfilmentByWalmart.current_value
        };
        updateAmazonSettingDetails(amazon_data_hash).then(({ payload } = {}) => {
          if (payload) {
            setAmazonListerVacationMode({ ...amazonListerVacationMode, original_value: amazonListerVacationMode.current_value });
            setAmazonListerManualRefresher({ ...amazonListerManualRefresher, original_value: amazonListerManualRefresher.current_value });
            setAmazonListerTwoStep({ ...amazonListerTwoStep, original_value: amazonListerTwoStep.current_value });
            setWalmartPlus({ ...walmartPlus, original_value: walmartPlus.current_value });
            setAmazonShippingHandlingDays({ ...amazonShippingHandlingDays, original_value: amazonShippingHandlingDays.current_value});
            setAmazonStock({ ...amazonStock, original_value: amazonStock.current_value});
            setFulfilmentByWalmart({ ...fulfilmentByWalmart, original_value: fulfilmentByWalmart.current_value});
          }
        })
      } else {
        notification.error({
          message: 'Shipping Handling Days and stock should be more than 0',
          top: 65
        })
      }
    } else {
      marketplace_status_hash.enable_marketplace = false;
      marketplace_status_hash.marketplace = 'Amazon';
      updateMarketPlaceStatus(marketplace_status_hash).then(({ payload } = {}) => payload && setAmazonToggled(false));
    }
  };

  const handleWalmartMarketPlaceDetails = () => {
    const { updateWalmartSettingDetails } = props || {};

    validateFieldsAndScroll((err, values) => {
      if (!informedMarketPlaceStatus || (!err && informedMarketPlaceStatus)) {
        const { informed_marketplace_id, informed_marketplace_key } = values;
        const walmart_data_hash = {
          user: { client_id: walmart_consumer_key, sale_support_user_id },
          marketplace: 'Walmart',
          vacation_mode: { vacation_mode_status: walmartListerVacationMode.current_value, vacation_mode_reason: `Manual ${walmartListerVacationMode.current_value ? 'Enabled' : 'Disabled'}` },
          manual_refresher: walmartListerManualRefresher.current_value,
          two_level: walmartListerTwoStep.current_value,
          marketplace_id: informed_marketplace_id || '',
          marketplace_key: informed_marketplace_key || '',
          informed_status: informedMarketPlaceStatus
        };
        updateWalmartSettingDetails(walmart_data_hash).then(({ payload } = {}) => {
          if (payload) {
            setWalmartListerVacationMode({ ...walmartListerVacationMode, original_value: walmartListerVacationMode.current_value });
            setWalmartListerManualRefresher({ ...walmartListerManualRefresher, original_value: walmartListerManualRefresher.current_value });
            setWalmartListerTwoStep({ ...walmartListerTwoStep, original_value: walmartListerTwoStep.current_value });
            informedMarketPlaceStatus && setInformedMarketPlaceId({ value: informed_marketplace_id, updated: false });
            informedMarketPlaceStatus && setInformedMarketPlaceKey({ value: informed_marketplace_key, updated: false });
          }
        })
      }
    })
  };

  const commonDivStyle = {
    border: '1px solid lightgray', display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '10px 0px', padding: 10, boxShadow: '1px 1px 3px 1px lightgray'
  };

  const enabledText = {
    backgroundColor: 'white',
    color: 'black',
    boxShadow: '1px 1px 3px 1px lightgray',
    border: '1px solid lightgray', padding: '0px 8px', margin: 0, borderRadius: 3
  }

  const disabledText = {
    backgroundColor: 'lightgray',
    color: 'gray',
    boxShadow: 'none',
    border: '1px solid lightgray', padding: '0px 8px', margin: 0, borderRadius: 3
  }

  return (
    <div id='marketplaceSettingsMainDiv'>
      <PageHeader
        style={{ height: '54px', width: '103%', marginLeft: '-20px', backgroundColor: '#d5dbe3', marginBottom: 20 }}
        title={<div style={{ paddingLeft: 10 }}>Market Place Settings</div>}
      />

      <Spin tip={(updatingMarketPlaceStatus || updatingUserAuthToken) ? 'Updating...' : 'Loading...'} spinning={fetchingMarketPlacesSettingDetails || updatingMarketPlaceStatus || updatingUserAuthToken}>
        <Row gutter={16}>
          <Col span={12}>
            <Spin tip={(updatingAmazonSettingDetails || updatingAmazonSupplierStatusOnAO) ? 'Updating...' : 'Loading...'} spinning={updatingAmazonSettingDetails || fetchingAmazonSupplierStatusFromAO || updatingAmazonSupplierStatusOnAO}>
              <Card
                size='small'
                style={{ height: 550 }}
                title={<h4 style={{ padding: 8, margin: 'auto' }}>Amazon FBM</h4>}
                extra={
                  <div>
                    {!refresh_token && <a href={`${window.location.origin}/profile`}>Enter Amazon Credentials</a>}
                    <Switch style={{ marginLeft: 15 }} checked={amazonToggled} onClick={(value) => {
                      if (refresh_token) {
                        marketplace_status_hash.enable_marketplace = !amazonToggled;
                        marketplace_status_hash.marketplace = 'Amazon';
                        marketplace_status_hash.refresh_token = refresh_token;
                        updateMarketPlaceStatus(marketplace_status_hash).then(({ payload } = {}) => {
                          if (value) {
                            payload && updateAmazonSupplierOnAO(refresh_token, email).then(({ payload: { success, authToken } = {} } = {}) => {
                              success && setAmazonToggled(!amazonToggled);
                              authToken && updateUserAuthToken(authToken, sale_support_user_id);
                            })
                          } else {
                            payload && setAmazonToggled(!amazonToggled);
                          }
                        });
                      }
                      else {
                        notification.info({
                          message: 'Please Enter Amazon Credentials',
                          top: 65
                        });
                      }
                    }} />
                  </div>
                }>
                <div style={{ padding: '10px 30px' }}>
                  <div onClick={() => amazonToggled && setAmazonListerVacationMode({ ...amazonListerVacationMode, current_value: !amazonListerVacationMode.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle }}>
                    Vacation Mode
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={amazonListerVacationMode.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!amazonListerVacationMode.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>
                  <div onClick={() => amazonToggled && setAmazonListerManualRefresher({ ...amazonListerManualRefresher, current_value: !amazonListerManualRefresher.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle }}>
                    Manual Refresher
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={amazonListerManualRefresher.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!amazonListerManualRefresher.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>
                  <div onClick={() => amazonToggled && setAmazonListerTwoStep({ ...amazonListerTwoStep, current_value: !amazonListerTwoStep.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle }}>
                    2-Step DropShipping
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={amazonListerTwoStep.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!amazonListerTwoStep.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>
                  <div onClick={() => amazonToggled && setWalmartPlus({ ...walmartPlus, current_value: !walmartPlus.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle }}>
                    Walmart Plus
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={walmartPlus.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!walmartPlus.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>
                  <div onClick={() => amazonToggled && setFulfilmentByWalmart({ ...fulfilmentByWalmart, current_value: !fulfilmentByWalmart.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle }}>
                    Ships from Walmart.com and WFS only
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={fulfilmentByWalmart.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!fulfilmentByWalmart.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>
                  <div style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle }}>
                    Shipping Handling Days
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <InputNumber
                          disabled={!amazonToggled}
                          value={amazonShippingHandlingDays.current_value}
                          onChange={value => amazonToggled && setAmazonShippingHandlingDays({ ...amazonShippingHandlingDays, current_value: value })}
                        />
                      </p>
                    }
                  </div>
                  <div style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle }}>
                    Default Listing Stock Quantity
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <InputNumber
                          disabled={!amazonToggled}
                          value={amazonStock.current_value}
                          onChange={value => amazonToggled && setAmazonStock({ ...amazonStock, current_value: value })}
                        />
                      </p>
                    }
                  </div>
                  <Button style={{ position: 'absolute', bottom: 20, right: 20 }}
                    disabled={!amazonToggled ||
                      (amazonListerVacationMode.original_value === amazonListerVacationMode.current_value &&
                        amazonListerManualRefresher.original_value === amazonListerManualRefresher.current_value &&
                        amazonListerTwoStep.original_value === amazonListerTwoStep.current_value &&
                        walmartPlus.original_value === walmartPlus.current_value &&
                        amazonShippingHandlingDays.original_value === amazonShippingHandlingDays.current_value && 
                        amazonStock.original_value === amazonStock.current_value &&
                        fulfilmentByWalmart.original_value === fulfilmentByWalmart.current_value)}
                    onClick={handleAmazonMarketPlaceDetails}>Update</Button>
                </div>
              </Card>
            </Spin>
          </Col>

          <Col span={12}>
            <Spin tip={(updatingWalmartSettingDetails || updatingWalmartSupplierStatusOnAO) ? 'Updating...' : 'Loading...'} spinning={updatingWalmartSettingDetails || fetchingWalmartSupplierStatusFromAO || updatingWalmartSupplierStatusOnAO}>
              <Card
                size='small'
                style={{ height: 550 }}
                title={<h4 style={{ padding: 8, margin: 'auto' }}>Walmart FBM</h4>}
                extra={
                  <div>
                    {!((walmart_consumer_key && walmart_secret_key) && authToken) && <a href={`${window.location.origin}/profile`}>Enter Walmart Credentials</a>}
                    <Switch style={{ marginLeft: 15 }} checked={walmartToggled} onClick={(value) => {
                      if (walmart_consumer_key && walmart_secret_key) {
                        marketplace_status_hash.enable_marketplace = !walmartToggled;
                        marketplace_status_hash.marketplace = 'Walmart';
                        updateMarketPlaceStatus(marketplace_status_hash).then(({ payload } = {}) => {
                          if (value) {
                            payload && updateWalmartSupplierOnAO(walmart_consumer_key, walmart_secret_key, email).then(({ payload: { success, authToken } = {} } = {}) => {
                              success && setWalmartToggled(!walmartToggled);
                              authToken && updateUserAuthToken(authToken, sale_support_user_id);
                            })
                          } else {
                            payload && setWalmartToggled(!walmartToggled);
                          }
                        });
                      }
                      else {
                        notification.info({
                          message: 'Please Enter Walmart Credentials',
                          top: 65
                        });
                      }
                    }} />
                  </div>
                }>
                <div style={{ padding: '10px 30px' }}>
                  <div onClick={() => walmartToggled && setWalmartListerVacationMode({ ...walmartListerVacationMode, current_value: !walmartListerVacationMode.current_value })} style={{ cursor: walmartToggled && 'pointer', ...commonDivStyle }}>
                    Vacation Mode
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={walmartListerVacationMode.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!walmartListerVacationMode.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>
                  <div onClick={() => walmartToggled && setWalmartListerManualRefresher({ ...walmartListerManualRefresher, current_value: !walmartListerManualRefresher.current_value })} style={{ cursor: walmartToggled && 'pointer', ...commonDivStyle }}>
                    Manual Refresher
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={walmartListerManualRefresher.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!walmartListerManualRefresher.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>
                  <div onClick={() => walmartToggled && setWalmartListerTwoStep({ ...walmartListerTwoStep, current_value: !walmartListerTwoStep.current_value })} style={{ cursor: walmartToggled && 'pointer', ...commonDivStyle }}>
                    2-Step DropShipping
                    {
                      <p style={{ display: 'flex', justifyContent: 'center', padding: 0, margin: 0, marginRight: 12 }}>
                        <p style={walmartListerTwoStep.current_value ? enabledText : disabledText}>Enabled</p>
                        <p style={!walmartListerTwoStep.current_value ? enabledText : disabledText}>Disabled</p>
                      </p>
                    }
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', margin: '40px 0px 15px' }}>
                    <h5>INFORMED CREDENTIALS</h5>
                    <Switch style={{ marginLeft: 15 }} checked={informedMarketPlaceStatus} onClick={() => setInformedMarketPlaceStatus(!informedMarketPlaceStatus)} />
                  </div>
                  <Form>
                    <Form.Item style={{ width: '100%', marginBottom: 18 }}>
                      {getFieldDecorator('informed_marketplace_id', {
                        rules: [{ required: informedMarketPlaceStatus, message: 'Enter Informed Marketplace Id' }],
                        initialValue: informedMarketPlaceId.value
                      })(
                        <Input
                          style={{ width: '100%' }}
                          disabled={!walmartToggled || !informedMarketPlaceStatus}
                          placeholder='Please Enter Informed Marketplace Id'
                          addonBefore={<div style={{ width: 165 }}>Informed Marketplace Id:</div>}
                          onChange={({ target }) => target.value != (informedMarketPlaceId.value || '') ? setInformedMarketPlaceId({ ...informedMarketPlaceId, updated: true }) : setInformedMarketPlaceId({ ...informedMarketPlaceId, updated: false })}
                        />
                      )}
                    </Form.Item>
                    <Form.Item style={{ width: '100%', marginBottom: 18 }}>
                      {getFieldDecorator('informed_marketplace_key', {
                        rules: [{ required: informedMarketPlaceStatus, message: 'Enter Informed Marketplace Key' }],
                        initialValue: informedMarketPlaceKey.value
                      })(
                        <Input
                          style={{ width: '100%' }}
                          disabled={!walmartToggled || !informedMarketPlaceStatus}
                          placeholder='Please Enter Informed Marketplace Key'
                          addonBefore={<div style={{ width: 165 }}>Informed Marketplace Key:</div>}
                          onChange={({ target }) => target.value != (informedMarketPlaceKey.value || '') ? setInformedMarketPlaceKey({ ...informedMarketPlaceKey, updated: true }) : setInformedMarketPlaceKey({ ...informedMarketPlaceKey, updated: false })}
                        />
                      )}
                    </Form.Item>
                  </Form>
                  <Button style={{ position: 'absolute', bottom: 20, right: 20 }}
                    disabled={!walmartToggled ||
                      (!informedMarketPlaceId.updated && !informedMarketPlaceKey.updated &&
                        walmartListerVacationMode.original_value === walmartListerVacationMode.current_value &&
                        walmartListerManualRefresher.original_value === walmartListerManualRefresher.current_value &&
                        walmartListerTwoStep.original_value === walmartListerTwoStep.current_value)}
                    onClick={handleWalmartMarketPlaceDetails}>Update</Button>
                </div>
              </Card>
            </Spin>
          </Col>
        </Row>
      </Spin>
    </div >
  );
}

const InformedMarketPlaceForm = Form.create({ name: 'informed_marketplace_form' })(Grid);
export default InformedMarketPlaceForm;
