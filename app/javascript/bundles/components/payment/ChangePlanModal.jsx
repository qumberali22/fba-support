import React from 'react';
import { Modal } from 'antd';
import Plans from './Plans.jsx';

export default ({ subscribeToPlan, onClose, isChangePlanOpen, getSubscription , ...rest }) => {
  const { payment } = rest || {};
  const { subscription } = payment || {};
  const  { loading, planId } = subscription || {};

  const handleOnChangePlan = (planId) => {
    subscribeToPlan({ planId }).then(({ isSuccess }) => {
      if (!isSuccess) return;
      onClose();
      getSubscription();
    });
  }

  return (
    <Modal
      visible={isChangePlanOpen}
      footer={null}
      onCancel={onClose}
      width='65%'>
      <Plans
        {...rest}
        onChangePlan={handleOnChangePlan}
        selectedPlan={planId}
      />
    </Modal>
  )
}