import React from 'react'
import { Tabs } from 'antd';
import SalesAnalysisGrid from './SalesAnalysis.jsx';
import MiscellaneousExpensesGrid from './MiscellaneousExpenses.jsx';

const { TabPane } = Tabs;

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
