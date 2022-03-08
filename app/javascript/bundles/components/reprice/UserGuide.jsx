import React from "react";
import { Steps, Icon, message, Button, Spin } from "antd";
import Introduction from "./guide/introduction.jsx";
import ListGuide from "./guide/listGuide.jsx";
import EnabledRePricer from "./guide/enabledRePricer.jsx";
import StargiesImg from "../../../../assets/images/guide/Strategies.png";
import fileImg from "../../../../assets/images/guide/Products.png";
import Price from "../../../../assets/images/guide/PriceChanges.png";
import analytic from "../../../../assets/images/guide/analytics.png";
import CustomizeStrategy from "../../../../assets/images/guide/CUSTOMIZE-STRATEGY.png";
import MinMaxPricingImage from "../../../../assets/images/guide/MINMAXPRICE.png";
import SelectStrategyImage from "../../../../assets/images/guide/SELECT-STRATEGY.png";
import ProductHistoryImage from "../../../../assets/images/guide/PRICE-HISTORY-DETAILS.png";
import ProductHistoryDetailsImage from "../../../../assets/images/guide/PRODUCT DETAILS.png";

import dataSync from "./guide/dataSync.jsx";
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
    Images: [
      StargiesImg,
      CustomizeStrategy,
      MinMaxPricingImage,
      SelectStrategyImage,
    ],
    listview: [
      {
        title: "Choose Competition",
        description:
          "You can select competition type as like Compete with buy box, lowest or use Machine Learning based algorithm.",
      },
      {
        title: "Customize Strategy",
        description:
          "Customize rules based on your own requirement on how repricer will act on price change from competitors.",
      },
      {
        title: "Choose Min & Max ",
        description:
          "Choose how you want to set you minimum and maximum prices.",
      },
      {
        title: "Apply to all Products",
        description:
          "On single click, you can assign a strategy to all of your products",
      },
      {
        title: "Built in Strategies",
        description:
          "You can choose from built in strategies which we have designed to fulfill best of your requirements. However, you can create your own any time.",
      },
    ],
  },
  {
    title: "Products",
    icon: "shopping-cart",
    content: ListGuide,
    heading: "Products",
    Images: [fileImg, ProductHistoryImage],
    listview: [
      {
        title: "Filtering and Details",
        description:
          "You can view, search and filter your products. Further view details like Buy Box, Quantity and margins.",
      },
      {
        title: "On/Off Repricer",
        description:
          "You can turn on or off the repricer for any gievn product.",
      },
      {
        title: "Change Strategy",
        description: "You can change strategy for any given product",
      },
      {
        title: "Manual Min. Max",
        description: "You can manually update min and max for products.",
      },
      {
        title: "Price History Graph",
        description:
          "You can view your sell, buy box, minimum, maximum and best offer price at any given time upto week back.",
      },
    ],
  },
  {
    title: "Price Log",
    icon: "bar-chart",
    content: ListGuide,
    heading: "Price History",
    Images: [Price, ProductHistoryDetailsImage],
    listview: [
      {
        title: "Price Change Log",
        description: "Show each and every price change for your products.",
      },
      {
        title: "Price Change Status",
        description:
          "Shows Price submission status(Pending, Done, Error) to know that either price is updated on amazon or not.",
      },
      {
        title: "Competition Insight",
        description:
          "View comprehensive details like competitor price, reason of price change for any price change.",
      },
    ],
  },
  {
    title: "Analytics",
    icon: "rise",
    content: ListGuide,
    heading: "Analytics",
    Images: [analytic],
    listview: [
      {
        title: "Buybox Win(%) Graph",
        description:
          "Shows BuyBox winner's Graph categorized by time duration. Custom filters can be applied for this graph.",
      },
      {
        title: "Sale($) & Margin(%) Graph",
        description:
          "Sale Graph shows sale stats for last week including Total Sales amount, Total Net Profit($) and Profit Margin(%).",
      },
      {
        title: "Account Statistics",
        description:
          "Shows account level stats for your products like How many products at Min, Max and Best Price. Further products which needed min max and etc",
      },
    ],
  },
  {
    title: "Turn On Repricer",
    icon: "poweroff",
    content: EnabledRePricer,
    heading: "Turn On Repricer",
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
    const {
      is_repricer_data_synced,
      is_repricer_enabled,
    } = this.props.currentUser;
    const moveToDataSync = !!is_repricer_enabled && !is_repricer_data_synced;

    if (moveToDataSync) {
      const current = step.length - 1;
      this.setState({ current });
    }

    localStorage.setItem(
      "fba_config",
      JSON.stringify({ visitRepricerGuide: true })
    );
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
    const { Setting, currentUser } = this.props;
    const { is_repricer_enabled } = currentUser;

    const dontGoToDataSync =
      !is_repricer_enabled && rest.title == "Turn On Repricer";

    return (
      <div id="mainDivForRepriceModule">
        <h1 className="repricer-h1">Repricer Guide</h1>
        <Spin
          spinning={Setting.fetching}
          tip="Processing..."
          indicator={<Icon type="loading" style={{ fontSize: 24 }} spin />}
        >
          <div className="repricerGuideBox">
            <Steps
              current={current}
              labelPlacement="vertical"
              id="guide-stepper"
            >
              {step.map((value, i) => (
                <Step
                  key={i}
                  title={value.title}
                  icon={<Icon type={value.icon} />}
                />
              ))}
            </Steps>
            <div className="steps-content">
              <Content {...rest} {...this.props} />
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
                  onClick={() => this.next()}
                >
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
