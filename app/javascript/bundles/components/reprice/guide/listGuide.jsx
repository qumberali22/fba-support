import React from "react";
import { Collapse, Carousel } from 'antd';
import list from "../../../../../assets/images/guide/list.svg";

const { Panel } = Collapse;

class ListGuide extends React.Component {
  render() {
    return (
      <div style={{ margin: '20px 0px'}}>
        <div className="row" style={{ margin: 0 }}>
          <div className="col-md-5">
            <h2 className="guidelist-h2">{this.props.heading}</h2>
            <Collapse
              accordion={true}
              expandIcon={() => <img src={list} />}>
              {this.props.listview.map(({ title, description }, i) => {
                return (
                  <Panel header={title} key={i}>
                    <p>{description}</p>
                  </Panel>
                );
              })}
            </Collapse>
          </div>
          <div className="col-md-7">
            <Carousel autoplay={true} effect='fade'>
              {this.props.Images.map((Image) => (
                <div className="list_guide_img">
                  <img className="mx-100" src={Image} />
                </div>
              ))}
            </Carousel>
          </div>
        </div>
      </div>
    );
  }
}

export default ListGuide;
