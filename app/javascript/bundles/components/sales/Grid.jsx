import React, { Fragment } from 'react'
import { Tabs } from 'antd';
const { TabPane } = Tabs;

import SalesAnalysisGrid from './SalesAnalysis';
import MiscellaneousExpensesGrid from './MiscellaneousExpenses';

function OuterGrid(props) {
  return (
    // <Fragment>
      <div style={{height: '100%'}}>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Sales Analysis" key="1">
          <SalesAnalysisGrid {...props}/>
        </TabPane>
        <TabPane tab="Miscellaneous Expenses" key="2">
          <MiscellaneousExpensesGrid {...props}/>
        </TabPane>
      </Tabs>
        </div>
    // </Fragment>
  )
}

export default OuterGrid;
