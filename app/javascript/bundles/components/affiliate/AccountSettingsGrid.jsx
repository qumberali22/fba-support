import React, { useState, useEffect } from 'react';
import { Card, Input, Form, Button, Spin } from "antd";

function AccountSettingsGrid(props) {
  const { updateAccountSettingDetails, getAccountSettingDetails, form, affiliateAccountSettings } = props || {};
  const { updatingAccountSettingDetails, fetchingAccountSettingDetails } = affiliateAccountSettings || {};
  const { validateFieldsAndScroll, getFieldDecorator } = form || {};

  const [currentClientSecret, setCurrentClientSecret] = useState('');
  const [currentClientId, setCurrentClientId] = useState('');
  const [currentRealmId, setCurrentRealmId] = useState('');
  const [authURL, setAuthURL] = useState('');

  const [isClientSecretUpdated, setIsClientSecretUpdated] = useState(false);
  const [isClientIdUpdated, setIsClientIdUpdated] = useState(false);
  const [isRealmIdUpdated, setIsRealmIdUpdated] = useState(false);

  const handleUpdateAccountSettings = () => {
    validateFieldsAndScroll((err, values) => {
      if (!err) {
        updateAccountSettingDetails(values).then(({ payload }) => {
          const { auth_url } = payload || {};
          setAuthURL(auth_url);
          setIsClientSecretUpdated(false);
          setIsClientIdUpdated(false);
          setIsRealmIdUpdated(false);
        });
      }
    });
  }

  useEffect(() => {
    getAccountSettingDetails().then(({ payload }) => {
      const { client_secret, client_id, realm_id } = payload || {};
      setCurrentClientSecret(client_secret);
      setCurrentClientId(client_id);
      setCurrentRealmId(realm_id);
    })
  }, [])

  return (
    <div id='mainDivForAffiliate'>
      <Spin tip={updatingAccountSettingDetails ? 'Updating...' : 'Loading...'} spinning={updatingAccountSettingDetails || fetchingAccountSettingDetails}>
        <Form className="login-form">
          <Form.Item>
            <Card>
              <h4>Account Settings</h4>
              <Card name="Account Settings" style={{ margin: '35px 8px 8px', padding: '25px 10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Form.Item style={{ width: '70%', marginBottom: 20 }}>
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
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Form.Item style={{ width: '70%', marginBottom: 20 }}>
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
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Form.Item style={{ width: '70%', marginBottom: 0 }}>
                    {getFieldDecorator('realm_id', {
                      rules: [{ required: true, message: 'Please Enter Realm ID' }],
                      initialValue: currentRealmId
                    }
                    )(
                      <Input
                        placeholder="Please Enter Realm ID"
                        addonBefore={<b>Realm ID</b>}
                        onChange={(e) => e.target.value != (currentRealmId || '') ? setIsRealmIdUpdated(true) : setIsRealmIdUpdated(false)}
                      />
                    )}
                  </Form.Item>
                </div>
              </Card>
              <Button
                style={{ float: "right", margin: "0px 10px 0px 0px" }}
                onClick={handleUpdateAccountSettings}
                disabled={!(isClientSecretUpdated || isClientIdUpdated || isRealmIdUpdated)}
              >
                Update
              </Button>

              {authURL &&
                <Card style={{ margin: '70px 8px 15px', padding: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Form.Item style={{ width: '70%', marginBottom: 0 }}>
                      <Input
                        value={authURL}
                        disabled={true}
                        addonBefore={<b>Connection Link</b>}
                      />
                    </Form.Item>
                    <Button
                      style={{ margin: "3px 15px 0px 0px" }}
                      href={authURL}
                      target='_blank'
                      type='primary'
                    >
                      Open Link
                    </Button>
                  </div>
                </Card>
              }
            </Card>
          </Form.Item>
        </Form>
      </Spin>
    </div>
  );
}

export default Form.create({ name: "account_settings_grid_form" })(AccountSettingsGrid);
