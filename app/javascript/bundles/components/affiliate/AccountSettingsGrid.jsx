import React, { useState, useEffect } from 'react';
import { Card, Input, Form, Button, Spin } from "antd";
import ShipmentInvoiceSettingsGrid from './ShipmentInvoiceSettingsGrid.jsx';

function AccountSettingsGrid(props) {
  console.log({ props });
  const { updateAccountSettingDetails, getAccountSettingDetails, form, affiliateAccountSettings } = props || {};
  const { updatingAccountSettingDetails, fetchingAccountSettingDetails } = affiliateAccountSettings || {};
  const { validateFieldsAndScroll, getFieldDecorator } = form || {};

  const [currentClientSecret, setCurrentClientSecret] = useState('');
  const [currentClientId, setCurrentClientId] = useState('');

  const [isClientSecretUpdated, setIsClientSecretUpdated] = useState(false);
  const [isClientIdUpdated, setIsClientIdUpdated] = useState(false);

  const handleUpdateAccountSettings = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        updateAccountSettingDetails(values).then(({ payload }) => {
          const { auth_url } = payload || {};
          setIsClientSecretUpdated(false);
          setIsClientIdUpdated(false);
          auth_url && window.open(auth_url, '_blank');
        });
      }
    });
  }

  useEffect(() => {
    getAccountSettingDetails().then(({ payload }) => {
      const { client_secret, client_id } = payload || {};
      setCurrentClientSecret(client_secret);
      setCurrentClientId(client_id);
    })
  }, [])

  return (
    <div id='mainDivForAffiliate'>
      <Form className="login-form">
        <Form.Item>
          <Card>
            <div style={{ padding: '0px 20px', margin: '0px 0px 30px' }}>
              <h4>Account Settings</h4>
              <div style={{ padding: '10px 25px' }}>
                <h5 style={{ fontWeight: 'bolder', display: 'inline-block', margin: 5 }}>Note:</h5>
                Please add this URI: <b>{window.location.origin}/api/v2/affiliate_quickbooks_auth</b> into your Quickbook's app by going to your app's Production Settings {'-->'} Keys & credentials {'-->'} Redirect URIs before connecting.
              </div>
              <Spin tip={updatingAccountSettingDetails ? 'Updating...' : 'Loading...'} spinning={updatingAccountSettingDetails || fetchingAccountSettingDetails}>
                <Card name="Account Settings" style={{ margin: '10px 8px 8px', padding: '0px 8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Form.Item style={{ width: '50%', marginBottom: 18, marginRight: 10 }}>
                      {getFieldDecorator('client_id', {
                        rules: [{ required: true, message: 'Please Enter Client ID' }],
                        initialValue: currentClientId
                      }
                      )(
                        <Input
                          placeholder="Please Enter Client ID"
                          addonBefore={<b>Client ID</b>}
                          onChange={(e) => e.target.value != (currentClientId || '') ? setIsClientIdUpdated(true) : setIsClientIdUpdated(false)}
                        />
                      )}
                    </Form.Item>

                    <Form.Item style={{ width: '50%', marginBottom: 18 }}>
                      {getFieldDecorator('client_secret', {
                        rules: [{ required: true, message: 'Please Enter Client Secret Key' }],
                        initialValue: currentClientSecret
                      }
                      )(
                        <Input
                          placeholder="Please Enter Client Secret"
                          addonBefore={<b>Client Secret Key</b>}
                          onChange={(e) => e.target.value != (currentClientSecret || '') ? setIsClientSecretUpdated(true) : setIsClientSecretUpdated(false)}
                        />
                      )}
                    </Form.Item>
                  </div>
                </Card>
              </Spin>
              <Button
                style={{ float: "right", margin: "0px 10px 0px 0px" }}
                onClick={handleUpdateAccountSettings}
                disabled={!(isClientSecretUpdated || isClientIdUpdated)}
              >
                Connect
              </Button>
            </div>

            <ShipmentInvoiceSettingsGrid
              currentUser={props.currentUser}
              getShipmentInvoiceSettingDetails={props.getShipmentInvoiceSettingDetails}
              updateShipmentInvoiceSettingDetails={props.updateShipmentInvoiceSettingDetails}
              fetchingShipmentInvoiceSettingDetails={props.affiliateAccountSettings.fetchingShipmentInvoiceSettingDetails}
              updatingShipmentInvoiceSettingDetails={props.affiliateAccountSettings.updatingShipmentInvoiceSettingDetails}
            />
          </Card>
        </Form.Item>
      </Form >
    </div >
  );
}

export default Form.create({ name: "account_settings_grid_form" })(AccountSettingsGrid);
