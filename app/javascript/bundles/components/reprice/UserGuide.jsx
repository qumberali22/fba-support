import React from "react";
import { Steps, Icon, message, Button, Spin } from "antd";
import Introduction from "./guide/introduction";
import ListGuide from "./guide/listGuide";
import EnabledRePricer from "./guide/enabledRePricer";
import StargiesImg from "../../../../assets/images/guide/Strategies.png";
import fileImg from "../../../../assets/images/guide/Products.png";
import Price from "../../../../assets/images/guide/PriceChanges.png";
import analytic from "../../../../assets/images/guide/analytics.png";
import CustomizeStrategy from "../../../../assets/images/guide/CUSTOMIZE-STRATEGY.png";
import MinMaxPricingImage from "../../../../assets/images/guide/MINMAXPRICE.png";
import SelectStrategyImage from "../../../../assets/images/guide/SELECT-STRATEGY.png";
import ProductHistoryImage from "../../../../assets/images/guide/PRICE-HISTORY-DETAILS.png";
import ProductHistoryDetailsImage from "../../../../assets/images/guide/PRODUCT DETAILS.png";

import dataSync from "./guide/dataSync";
const { Step } = Steps;
const step = [
  {
    title: "Introduction",
    icon: "profile",
    content: Introduction,
  },
  {
    title: "Strategies",
    icon: "appstore",
    content: ListGuide,
    heading: "Strategies",
    Images: [StargiesImg, CustomizeStrategy, MinMaxPricingImage, SelectStrategyImage],
    listview: [
      { title: "Compition Type", description: 'You can select different compition types to compete Seller on Amazon' },
      { title: "Customize Strategy", description: 'How repricer act on price change after changing price of its competitor.' },
      { title: "Min. Max. Pricing", description: 'Tell repricer how to calculate minimum and maximum selling price of each product.' },
      { title: "Assign to all Products", description: 'On single click, you can assign a strateegy to all products.' },
      { title: "Built in Strategies / User's Strategies", description: 'Some strategies already defined but you can create your own custom strategy.' },
    ],
  },
  {
    title: "Products",
    icon: "shopping-cart",
    content: ListGuide,
    heading: "Products",
    Images: [fileImg, ProductHistoryImage],
    listview: [
      { title: "Reprice Status", description: 'You can set Product to be active or inactive for repricer' },
      { title: "Change Strategy", description: 'Attach or change Strategy' },
      { title: "Update Min. Max", description: 'Manually update min and max price if strategy allow' },
      { title: "Price History Graph", description: 'You can see price History Graph for last 24h or last week' }
    ],
  },
  {
    title: "Price History",
    icon: "bar-chart",
    content: ListGuide,
    heading: 'Price History',
    Images: [Price, ProductHistoryDetailsImage],
    listview: [
      { title: "Price Change Log", description: 'Shows price change log whenever price change.' },
      { title: "Price Status", description: 'Shows Price submission status either price is updated on amazon or not.' },
      { title: "Price History Details", description: 'Details of every price change' }
    ],
  },
  {
    title: "Analytics",
    icon: "rise",
    content: ListGuide,
    heading: "Analytics",
    Images: [analytic],
    listview: [
      { title: "Buybox winner's Graph", description: 'Shows BuyBox winner\'s Graph categorized by time duration. Custom filters can be applied for this graph.' },
      { title: "Sale Graph", description: 'Sale Graph shows sale stats for last week including Total Sales amount, Total net profit amount and profit margin.' },
      { title: "Price Category Graph", description: 'Price category graph shows product prices at different price point.' }
    ],
  },
  {
    title: "Tutn On Re-pricer",
    icon: "poweroff",
    content: EnabledRePricer,
    heading: "Turn On Re-Pricer",
  },
  {
    title: "Data Syncing",
    icon: "sync",
    content: dataSync,
  },
];
class Settings extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      current: 0,
    };
  }

  componentDidMount() {
    const { is_repricer_data_synced, is_repricer_enabled } = this.props.currentUser;
    const moveToDataSync = !!is_repricer_enabled && !is_repricer_data_synced;

    if (moveToDataSync) {
      const current = (step.length - 1);
      this.setState({ current });
    }
    
    localStorage.setItem('fba_config', JSON.stringify({ visitRepricerGuide: true }));
  }

  next() {
    const current = this.state.current + 1;
    this.setState({ current });
  }

  prev() {
    const current = this.state.current - 1;
    this.setState({ current });
  }
  render() {
    const { current } = this.state;
    const { content: Content, ...rest } = step[current];
    const { Setting, currentUser } = this.props
    const { is_repricer_enabled } = currentUser;

    const dontGoToDataSync = !is_repricer_enabled && (rest.title == 'Tutn On Re-pricer');

    return (
      <div id="mainDivForRepriceModule">
        <h1 className="repricer-h1">Repricer Guide</h1>
        <Spin spinning={Setting.fetching} tip="Processing..." indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}>
        <div className="repricerGuideBox">
          <Steps current={current} labelPlacement="vertical" id="guide-stepper">
            {step.map((value, i) => (
              <Step
                key={i}
                title={value.title}
                icon={<Icon type={value.icon} />}
              />
            ))}
          </Steps>
          <div className="steps-content">
            <Content
              {...rest}
              {...this.props}
            />
          </div>
          <div className="steps-action">
            {current > 0 ? (
              <Button className="btn-prev" onClick={() => this.prev()}>
                Previous
              </Button>
            ) : (
              <Button className="btn-prev opc-0">Previous</Button>
            )}

            {current < step.length - 1 && (
              <Button
                className="btn-next"
                disabled={dontGoToDataSync}
                onClick={() => this.next()}>
                Next
              </Button>
            )}
          </div>
        </div>
        </Spin>
      </div>
    );
  }
}

export default Settings;
