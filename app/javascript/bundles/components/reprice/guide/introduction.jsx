import React, { useImperativeHandle, forwardRef } from "react";
import BuyNow from "../../../../../assets/images/guide/buybox.svg";
import PriceChange from "../../../../../assets/images/guide/pricechange.svg";
import Filtering from "../../../../../assets/images/guide/filtering.svg";
import MinMax from "../../../../../assets/images/guide/minmax.svg";
import History from "../../../../../assets/images/guide/history.svg";
import Status from "../../../../../assets/images/guide/status.svg";
const Intro = [
  {
    img: BuyNow,
    title: "BuyBox",
    content: 'Acheive Buybox with maximum profit margins at best price.',
  },
  {
    img: PriceChange,
    title: 'Real Time',
    content: "Real time price change whenever competitor change its product's price",
  },
  {
    img: Filtering,
    title: "Strategies",
    content: 'Create your own customized rule based strategies or use Machine Learning (AI Based) strategies to compete against your competitors in an optimized way.',
  },
  {
    img: MinMax,
    title: "Min and Max",
    content: 'Manage your minimum and maximum prices algorithmically based on Profit Margin, ROI or Fixed profit and option to set manually as well',
  },
  {
    img: History,
    title: "Price Log",
    content: 'Track all the price changes with the descriptions to know how we came up to product current price as well provide you with competition insight.',
  },
  {
    img: Status,
    title: "Analytics",
    content: "Comprehensive analytics dashboard which includes Sales, Profit Margin, Buy Box Win percentage to analyze the your repricer's performance at any time",
  },
];
const Introduction = () => {
  return (
    <div className="intro-box">
      <div className="text-center">
        <h4 className="intro-h4">
          A full suite of tools to beat your Amazon competitors
        </h4>
        {/* <p className="intro-p">
          See current pricing data across all your listings and all your
          marketplaces.
        </p> */}
      </div>
      <div className="text-center" style={{ marginBottom: "20px" }}>
        <div className="row" style={{ margin: 0 }}>
          {Intro.map((values, i) => (
            <div className="col-md-4" style={{ padding: 0 }} key={i}>
              <div className="grid-box">
                <img src={values.img} />
                <h3 className="grid-h3"> {values.title}</h3>
                <p>{values.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Introduction;
