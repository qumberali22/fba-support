import React from 'react'
import { Tabs } from 'antd';
const { TabPane } = Tabs;

import SalesAnalysisGrid from './SalesAnalysis';
import MiscellaneousExpensesGrid from './MiscellaneousExpenses';

function Grid(props) {
  return (
    <div style={{ height: '100%' }}>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Sales Analysis" key="1">
          <SalesAnalysisGrid {...props} />
        </TabPane>
        <TabPane tab="Miscellaneous Expenses" key="2">
          <MiscellaneousExpensesGrid {...props} />
        </TabPane>
      </Tabs>
    </div>
  )
}

export default Grid;
