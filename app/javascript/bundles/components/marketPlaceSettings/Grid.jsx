import React, { useState, useEffect } from 'react';
import { Row, Col, Switch, Input, Card, Button, Form, PageHeader, Checkbox } from 'antd';

function Grid(props) {
  console.log({ props });
  const [amazonToggled, setAmazonToggled] = useState(false);
  const [walmartToggled, setWalmartToggled] = useState(true);

  const [informedMarketPlaceId, setInformedMarketPlaceId] = useState({ value: '', updated: false });
  const [informedMarketPlaceKey, setInformedMarketPlaceKey] = useState({ value: '', updated: false });

  const [amazonListerVacationMode, setAmazonListerVacationMode] = useState({ original_value: true, current_value: true });
  const [amazonListerManualRefresher, setAmazonListerManualRefresher] = useState({ original_value: true, current_value: true });
  const [amazonListerTwoStep, setAmazonListerTwoStep] = useState({ original_value: true, current_value: true });

  const [walmartListerVacationMode, setWalmartListerVacationMode] = useState({ original_value: true, current_value: true });
  const [walmartListerManualRefresher, setWalmartListerManualRefresher] = useState({ original_value: true, current_value: true });
  const [walmartListerTwoStep, setWalmartListerTwoStep] = useState({ original_value: true, current_value: true });
  const [walmartPlus, setWalmartPlus] = useState({ original_value: true, current_value: true });

  useEffect(() => {
    const { currentUser, getVacationStatus, fetchAndUpdateAccountManualRefreshingStatus, getWalmartInformedMarketDetails } = props || {};
    const { cunsumer_key, walmart_consumer_key: client_id, id } = currentUser || {};
    getVacationStatus(cunsumer_key)
    fetchAndUpdateAccountManualRefreshingStatus({ client_id, is_updated: false });
    getWalmartInformedMarketDetails(id);
  }, [])

  const getVacationMode = (vacationModeValue) => {
    const { currentUser, updateVacationMode } = props
    const { cunsumer_key } = currentUser || {};
    updateVacationMode(cunsumer_key, vacationModeValue, "Enabled By User");
  }

  const {
    account_manual_refreshing_status,
    fetching_account_manual_refreshing_status,
    vacation_mode,
    fetching_vacation_mode,
    fetchAndUpdateAccountManualRefreshingStatus,
    currentUser,
    form
  } = props || {};
  const { walmart_consumer_key: client_id, id } = currentUser || {};
  const { getFieldDecorator } = form || {};

  const handleInformedMarketPlaceDetails = () => {
    const { form, updateWalmartInformedMarketDetails } = props || {};
    const { validateFieldsAndScroll } = form || {};
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        updateWalmartInformedMarketDetails({ id, informed_api_key_flag: true, ...values }).then(() => {
          const { informed_marketplace_id, informed_marketplace_key } = values || {};
          setInformedMarketPlaceId({ value: informed_marketplace_id, updated: false });
          setInformedMarketPlaceKey({ value: informed_marketplace_key, updated: false });
        })
      }
    })
  };

  const commonDivStyle = {
    border: '1px solid lightgray', display: 'flex', justifyContent: 'space-between', margin: '10px 0px', padding: 10, boxShadow: '1px 1px 3px 1px lightgray'
  };

  return (
    <div id='marketplaceSettingsMainDiv'>
      <PageHeader
        style={{ height: '54px', width: '103%', marginLeft: '-20px', backgroundColor: '#d5dbe3', marginBottom: 20 }}
        title={<div style={{ paddingLeft: 10 }}>Market Place Settings</div>}
      />

      <Row gutter={16}>
        <Col span={12}>
          <Card
            size='small'
            style={{ height: 480 }}
            title={<h4 style={{ padding: 8, margin: 'auto' }}>Amazon Lister</h4>}
            extra={<Switch checked={amazonToggled} onClick={() => setAmazonToggled(!amazonToggled)} />}
          >
            <div style={{ padding: '10px 30px' }}>
              {/* <div>
                <Switch
                  checkedChildren="Vacation Mode Enabled"
                  unCheckedChildren="Vacation Mode Disabled"
                  checked={vacation_mode}
                  loading={fetching_vacation_mode}
                  onChange={(val) => getVacationMode(val)}
                />
                <Switch
                  checkedChildren="Enabled Manual Refresher"
                  unCheckedChildren="Disabled Manual Refresher"
                  checked={account_manual_refreshing_status}
                  loading={fetching_account_manual_refreshing_status}
                  disabled={!walmartToggled}
                  onClick={(val) => fetchAndUpdateAccountManualRefreshingStatus({ enable_manual_refresher: val, client_id, is_updated: true })}
                />
                <Switch
                  checkedChildren="2-Step Enabled"
                  unCheckedChildren="2-Step Disabled"
                  // checked={vacation_mode}
                  // loading={fetching_vacation_mode}
                // onChange={(val) => getVacationMode(val)}
                />
              </div> */}

              <div onClick={() => amazonToggled && setAmazonListerVacationMode({ ...amazonListerVacationMode, current_value: !amazonListerVacationMode.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle, /*backgroundColor: amazonListerVacationMode.current_value ? '#1890ff' : 'white'*/ }}>
                Vacation Mode
                <Checkbox value='vacation_mode' checked={amazonListerVacationMode.current_value} disabled={!amazonToggled} onClick={() => setAmazonListerVacationMode({ ...amazonListerVacationMode, current_value: !amazonListerVacationMode.current_value })} />
              </div>
              <div onClick={() => amazonToggled && setAmazonListerManualRefresher({ ...amazonListerManualRefresher, current_value: !amazonListerManualRefresher.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle, /*backgroundColor: amazonListerManualRefresher.current_value ? '#1890ff' : 'white'*/ }}>
                Manual Refresher
                <Checkbox value='manual_refresher' checked={amazonListerManualRefresher.current_value} disabled={!amazonToggled} onClick={() => setAmazonListerManualRefresher({ ...amazonListerManualRefresher, current_value: !amazonListerManualRefresher.current_value })} />
              </div>
              <div onClick={() => amazonToggled && setAmazonListerTwoStep({ ...amazonListerTwoStep, current_value: !amazonListerTwoStep.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle, /*backgroundColor: amazonListerTwoStep.current_value ? '#1890ff' : 'white'*/ }}>
                2-Step DropShipping
                <Checkbox value='two_step' checked={amazonListerTwoStep.current_value} disabled={!amazonToggled} onClick={() => setAmazonListerTwoStep({ ...amazonListerTwoStep, current_value: !amazonListerTwoStep.current_value })} />
              </div>
              <div onClick={() => amazonToggled && setWalmartPlus({ ...walmartPlus, current_value: !walmartPlus.current_value })} style={{ cursor: amazonToggled && 'pointer', ...commonDivStyle, /*backgroundColor: walmartPlus.current_value ? '#1890ff' : 'white'*/ }}>
                Walmart Plus
                <Checkbox value='walmart_plus' checked={walmartPlus.current_value} disabled={!amazonToggled} onClick={() => setWalmartPlus({ ...walmartPlus, current_value: !walmartPlus.current_value })} />
              </div>
              <Button style={{ position: 'absolute', bottom: 20, right: 20 }}
                disabled={!amazonToggled ||
                  (amazonListerVacationMode.original_value === amazonListerVacationMode.current_value &&
                    amazonListerManualRefresher.original_value === amazonListerManualRefresher.current_value &&
                    amazonListerTwoStep.original_value === amazonListerTwoStep.current_value &&
                    walmartPlus.original_value === walmartPlus.current_value)}
                onClick={handleInformedMarketPlaceDetails}>Update</Button>
            </div>
          </Card>
        </Col>

        <Col span={12}>
          <Card
            size='small'
            style={{ height: 480 }}
            title={<h4 style={{ padding: 8, margin: 'auto' }}>Walmart Lister</h4>}
            extra={<Switch checked={walmartToggled} onClick={() => setWalmartToggled(!walmartToggled)} />}
          >
            <div style={{ padding: '10px 30px' }}>
              <div onClick={() => walmartToggled && setWalmartListerVacationMode({ ...walmartListerVacationMode, current_value: !walmartListerVacationMode.current_value })} style={{ cursor: walmartToggled && 'pointer', ...commonDivStyle, /*backgroundColor: walmartListerVacationMode.current_value ? '#1890ff' : 'white'*/ }}>
                Vacation Mode
                <Checkbox value='vacation_mode' checked={walmartListerVacationMode.current_value} disabled={!walmartToggled} onClick={() => setWalmartListerVacationMode({ ...walmartListerVacationMode, current_value: !walmartListerVacationMode.current_value })} />
              </div>
              <div onClick={() => walmartToggled && setWalmartListerManualRefresher({ ...walmartListerManualRefresher, current_value: !walmartListerManualRefresher.current_value })} style={{ cursor: walmartToggled && 'pointer', ...commonDivStyle, /*backgroundColor: walmartListerManualRefresher.current_value ? '#1890ff' : 'white'*/ }}>
                Manual Refresher
                <Checkbox value='manual_refresher' checked={walmartListerManualRefresher.current_value} disabled={!walmartToggled} onClick={() => setWalmartListerManualRefresher({ ...walmartListerManualRefresher, current_value: !walmartListerManualRefresher.current_value })} />
              </div>
              <div onClick={() => walmartToggled && setWalmartListerTwoStep({ ...walmartListerTwoStep, current_value: !walmartListerTwoStep.current_value })} style={{ cursor: walmartToggled && 'pointer', ...commonDivStyle, /*backgroundColor: walmartListerTwoStep.current_value ? '#1890ff' : 'white'*/ }}>
                2-Step DropShipping
                <Checkbox value='two_step' checked={walmartListerTwoStep.current_value} disabled={!walmartToggled} onClick={() => setWalmartListerTwoStep({ ...walmartListerTwoStep, current_value: !walmartListerTwoStep.current_value })} />
              </div>

              <h5 style={{ margin: '40px 0px 15px' }}>INFORMED CREDENTIALS</h5>
              <Form>
                <Form.Item style={{ width: '100%', marginBottom: 18 }}>
                  {getFieldDecorator('informed_marketplace_id', {
                    rules: [{ required: true, message: 'Enter Informed Marketplace Id' }],
                    initialValue: informedMarketPlaceId.value
                  })(
                    <Input
                      style={{ width: '100%' }}
                      disabled={!walmartToggled}
                      placeholder='Please Enter Informed Marketplace Id'
                      addonBefore={<div style={{ width: 165 }}>Informed Marketplace Id:</div>}
                      onChange={({ target }) => target.value != (informedMarketPlaceId.value || '') ? setInformedMarketPlaceId({ ...informedMarketPlaceId, updated: true }) : setInformedMarketPlaceId({ ...informedMarketPlaceId, updated: false })}
                    />
                  )}
                </Form.Item>
                <Form.Item style={{ width: '100%', marginBottom: 18 }}>
                  {getFieldDecorator('informed_marketplace_key', {
                    rules: [{ required: true, message: 'Enter Informed Marketplace Key' }],
                    initialValue: informedMarketPlaceKey.value
                  })(
                    <Input
                      style={{ width: '100%' }}
                      disabled={!walmartToggled}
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
                onClick={handleInformedMarketPlaceDetails}>Update</Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div >
  );
}

const InformedMarketPlaceForm = Form.create({ name: 'informed_marketplace_form' })(Grid);
export default InformedMarketPlaceForm;
