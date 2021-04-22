import React, { useState } from 'react';
import { Tooltip, Button, Tag, Table, Spin, Modal, notification } from 'antd';

import PoItemsDrawer from './poItemsDrawer.jsx';

const { confirm } = Modal;

const handleFeedRefresh = (props) => {
  const { getPurchaseOrderDetails, getFeedJobs, vendorId } = props;
  getFeedJobs(vendorId).then(({ payload }) => {
    const { vendor_feed: vendorFeed } = payload;
    if (vendorFeed && vendorFeed.status === 'errored') {
      getPurchaseOrderDetails(false);
    }
  });
};

const handleViewPoItems = (poItems, setPoItemsDrawerVisible, setPoItems) => {
  setPoItemsDrawerVisible(true);
  setPoItems(poItems);
};

const confirmFeedDeletion = (props, vendorFeedId, jobName) => {
  confirm({
    title: 'Are you sure you want to discard this feed job?',
    content: jobName,
    okText: 'Yes',
    okType: 'danger',
    cancelText: 'No',
    onOk() {
      handleFeedDelete(props, vendorFeedId);
    }
  });
}

const handleFeedDelete = (props, vendorFeedId) => {
  const { deleteFeedJob, getFeedJobs, getPurchaseOrderDetails, vendorId } = props;
  deleteFeedJob(vendorFeedId).then(() => {
    getFeedJobs(vendorId);
    getPurchaseOrderDetails();
  });
};

const handleConfirmPo = (props, vendorFeedId) => {
  const { getFeedJobProcessedItems, setDrawerVisibleForConfirmation } = props;
  getFeedJobProcessedItems(vendorFeedId).then(() => {
    setDrawerVisibleForConfirmation(true);
  });
};

const getDataAndColumnsForFeedTable = (vendorFeed, props, setPoItemsDrawerVisible, setPoItems) => {
  const { name, status, pos, id: vendorFeedId, error_message } = vendorFeed || {};
  const dataSource = [{
    name,
    status,
    poItems: pos,
    vendorFeedId,
    error_message,
    key: vendorFeedId || 1
  }];

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      width: 400,
      render: (feedName) => feedName || 'N/A'
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 160,
      render: (status) => {
        if (status) {
          return <Tag color={status === 'processed' ? '#23C220' : (status === 'processing' ? '#1486FF' : '#FF4848')}>
            {status === 'processed' ? 'PROCESSED, PLEASE CLICK READY' : status.toUpperCase()}
          </Tag>
        }
        return 'N/A';
      }
    },
    {
      title: 'Error Message',
      dataIndex: 'error_message',
      key: 'error_message',
      width: 170,
      render: (errorMessage) => {
        if (errorMessage) {
          const shortErrorMessage = errorMessage.length > 27 ? `${errorMessage.substring(0, 27)}...` : errorMessage;
          return (
            <div>
              <Tooltip placement='topLeft' title={errorMessage}>
                <Tag color='#FF4848'>
                  {shortErrorMessage}
                </Tag>
              </Tooltip>
            </div>
          );
        }
        return <div>N/A</div>;
      }
    },
    {
      title: 'Total PO Items',
      dataIndex: 'poItems',
      key: 'poItems',
      width: 150,
      render: (poItems) => poItems && poItems.length ? poItems.length : 'N/A'
    },
    {
      title: 'Actions',
      dataIndex: 'actions',
      key: 'actions',
      width: 210,
      render: (data, record) => {
        const { vendorFeedId, name: jobName, poItems, status } = record;
        return (
          <div style={{ textAlign: 'center' }}>
            {
              vendorFeedId ?
                <div>
                  <Tooltip title='Refresh'>
                    <Button style={{ marginRight: 3 }} onClick={() => handleFeedRefresh(props)} size='small' icon='reload' type='primary' />
                  </Tooltip>
                  <Tooltip title='View PO Items'>
                    <Button style={{ marginRight: 3 }} onClick={() => handleViewPoItems(poItems, setPoItemsDrawerVisible, setPoItems)} size='small' icon='exclamation-circle' type='primary' />
                  </Tooltip>
                  <Tooltip placement='topLeft' title={status === 'processed' ? 'Ready' : (status === 'processing' ? 'PO is under confirmation process' : 'Cannot confirm an errored PO')}>
                    <Button disabled={status !== 'processed' || false} style={{ marginRight: 3, backgroundColor: 'teal', color: 'white' }} onClick={() => handleConfirmPo(props, vendorFeedId)} size='small' icon='login' type='primary'>
                      READY
                    </Button>
                  </Tooltip>
                  <Tooltip title='Discard'>
                    <Button onClick={() => confirmFeedDeletion(props, vendorFeedId, jobName)} size='small' icon='delete' type='danger' />
                  </Tooltip>
                </div>
                : 'N/A'
            }
          </div>
        );
      }
    }
  ];

  return {
    columns,
    dataSource
  };
}

const ScheduledFeedJob = (props) => {
  const [isPoItemsDrawerVisible, setPoItemsDrawerVisible] = useState(false);
  const [selectedPoItems, setPoItems] = useState([]);

  const { fetchingFeedJobs, vendorFeed } = props;
  const { columns, dataSource } = getDataAndColumnsForFeedTable(vendorFeed, props, setPoItemsDrawerVisible, setPoItems);
  return (
    <div style={{ height: '100%' }}>
      <h4 style={{ fontWeight: 'bold' }}>
        Current Uploads in Progress
      </h4>
      <Spin tip='Loading...' spinning={fetchingFeedJobs}>
        <Table
          style={{ border: '1px solid' }}
          pagination={false}
          bordered
          size='small'
          dataSource={dataSource}
          columns={columns}
        />
      </Spin>
      <PoItemsDrawer
        isPoItemsDrawerVisible={isPoItemsDrawerVisible}
        setPoItemsDrawerVisible={setPoItemsDrawerVisible}
        selectedPoItems={selectedPoItems}
        setPoItems={setPoItems}
      />
    </div>
  );
}

export default ScheduledFeedJob;